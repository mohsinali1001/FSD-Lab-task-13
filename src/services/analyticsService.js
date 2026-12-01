import { endOfDay, format, startOfDay, startOfMonth, startOfWeek, subDays } from 'date-fns'
import { getStockStatus } from '@/utils/formatters'

// Anchor date range windows consistently to the deterministic sample dataset horizon
export const DATASET_REFERENCE_DATE = new Date('2026-12-01T23:59:59Z')

const RANGE_DAYS = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  '1y': 365,
}

export function getDateWindow(rangeKey = '30d', referenceDate = DATASET_REFERENCE_DATE) {
  const end = endOfDay(referenceDate)
  if (rangeKey === 'all' || !RANGE_DAYS[rangeKey]) {
    return { start: null, end, prevStart: null, prevEnd: null }
  }
  const days = RANGE_DAYS[rangeKey]
  const start = startOfDay(subDays(end, days - 1))
  const prevEnd = endOfDay(subDays(start, 1))
  const prevStart = startOfDay(subDays(prevEnd, days - 1))
  return { start, end, prevStart, prevEnd }
}

export function filterOrdersByRange(orders, rangeKey = '30d') {
  const { start, end } = getDateWindow(rangeKey)
  if (!start) return orders
  return orders.filter((o) => {
    const t = new Date(o.createdAt).getTime()
    return t >= start.getTime() && t <= end.getTime()
  })
}

export function filterOrdersByPrevRange(orders, rangeKey = '30d') {
  const { prevStart, prevEnd } = getDateWindow(rangeKey)
  if (!prevStart || !prevEnd) return []
  return orders.filter((o) => {
    const t = new Date(o.createdAt).getTime()
    return t >= prevStart.getTime() && t <= prevEnd.getTime()
  })
}

function calcPctChange(current, previous) {
  if (!previous) return current > 0 ? 100 : 0
  return Number((((current - previous) / previous) * 100).toFixed(1))
}

export function computeDashboardMetrics({
  orders,
  products,
  customers,
  categories,
  dateRange = '30d',
  granularity = 'daily',
}) {
  const currentOrders = filterOrdersByRange(orders, dateRange)
  const previousOrders = filterOrdersByPrevRange(orders, dateRange)

  const nonCancelledCurrent = currentOrders.filter((o) => o.fulfillmentStatus !== 'cancelled')
  const nonCancelledPrev = previousOrders.filter((o) => o.fulfillmentStatus !== 'cancelled')

  const totalRevenue = nonCancelledCurrent.reduce((sum, o) => sum + o.total, 0)
  const prevRevenue = nonCancelledPrev.reduce((sum, o) => sum + o.total, 0)

  const totalOrdersCount = currentOrders.length
  const prevOrdersCount = previousOrders.length

  const totalCustomersCount = customers.length
  const activeCustomerIdsInWindow = new Set(currentOrders.map((o) => o.customerId))
  const prevCustomerIdsInWindow = new Set(previousOrders.map((o) => o.customerId))

  const activeProductsCount = products.filter((p) => p.status === 'active').length
  const totalProductsCount = products.length

  const avgOrderValue =
    nonCancelledCurrent.length > 0 ? totalRevenue / nonCancelledCurrent.length : 0

  const deliveredCount = currentOrders.filter((o) => o.fulfillmentStatus === 'delivered').length
  const fulfillmentRate =
    totalOrdersCount > 0 ? Number(((deliveredCount / totalOrdersCount) * 100).toFixed(1)) : 0

  const unitsSoldTotal = nonCancelledCurrent.reduce(
    (sum, o) => sum + o.items.reduce((acc, item) => acc + item.quantity, 0),
    0
  )

  // Time series for revenue and orders
  const revenueSeries = buildTimeSeries(nonCancelledCurrent, nonCancelledPrev, dateRange, granularity)

  // Order status distribution
  const statusKeys = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
  const orderStatusBreakdown = statusKeys.map((status) => ({
    status,
    count: currentOrders.filter((o) => o.fulfillmentStatus === status).length,
  }))

  // Sales by category
  const catMap = Object.fromEntries(categories.map((c) => [c.id, { ...c, revenue: 0, units: 0 }]))
  const prodMap = Object.fromEntries(products.map((p) => [p.id, p]))

  for (const order of nonCancelledCurrent) {
    for (const item of order.items) {
      const catId = item.categoryId || prodMap[item.productId]?.categoryId
      if (catId && catMap[catId]) {
        catMap[catId].revenue += item.quantity * item.unitPrice
        catMap[catId].units += item.quantity
      }
    }
  }

  const categorySales = Object.values(catMap)
    .map((c) => ({
      id: c.id,
      name: c.name,
      color: c.color,
      revenue: Math.round(c.revenue * 100) / 100,
      units: c.units,
    }))
    .sort((a, b) => b.revenue - a.revenue)

  // Top-selling products
  const productPerfMap = {}
  for (const order of nonCancelledCurrent) {
    for (const item of order.items) {
      if (!productPerfMap[item.productId]) {
        const prod = prodMap[item.productId]
        productPerfMap[item.productId] = {
          productId: item.productId,
          name: prod?.name || item.productName,
          sku: prod?.sku || item.sku,
          categoryId: prod?.categoryId || item.categoryId,
          unitsSold: 0,
          revenue: 0,
        }
      }
      productPerfMap[item.productId].unitsSold += item.quantity
      productPerfMap[item.productId].revenue += item.quantity * item.unitPrice
    }
  }

  const topProducts = Object.values(productPerfMap)
    .map((p) => ({ ...p, revenue: Math.round(p.revenue * 100) / 100 }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6)

  // Recent orders
  const recentOrders = [...currentOrders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6)

  // Inventory alerts (always reflects live product stock)
  const lowStockProducts = products.filter(
    (p) => getStockStatus(p.stock, p.reorderLevel) === 'low_stock'
  )
  const outOfStockProducts = products.filter(
    (p) => getStockStatus(p.stock, p.reorderLevel) === 'out_of_stock'
  )

  return {
    kpis: {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      revenueChange: dateRange === 'all' ? 14.2 : calcPctChange(totalRevenue, prevRevenue),
      totalOrders: totalOrdersCount,
      ordersChange: dateRange === 'all' ? 11.8 : calcPctChange(totalOrdersCount, prevOrdersCount),
      totalCustomers: totalCustomersCount,
      activeCustomers: activeCustomerIdsInWindow.size,
      customersChange:
        dateRange === 'all'
          ? 8.5
          : calcPctChange(activeCustomerIdsInWindow.size, prevCustomerIdsInWindow.size),
      totalProducts: totalProductsCount,
      activeProducts: activeProductsCount,
      avgOrderValue: Math.round(avgOrderValue * 100) / 100,
      fulfillmentRate,
      unitsSoldTotal,
    },
    revenueSeries,
    orderStatusBreakdown,
    categorySales,
    topProducts,
    recentOrders,
    lowStockProducts,
    outOfStockProducts,
  }
}

function getBucketInfo(date, granularity) {
  if (granularity === 'monthly') {
    const start = startOfMonth(date)
    return {
      key: format(start, 'yyyy-MM'),
      label: format(start, 'MMM yyyy'),
      sortTime: start.getTime(),
    }
  }
  if (granularity === 'weekly') {
    const start = startOfWeek(date, { weekStartsOn: 1 })
    return {
      key: format(start, 'yyyy-MM-dd'),
      label: format(start, 'MMM d'),
      sortTime: start.getTime(),
    }
  }
  const start = startOfDay(date)
  return {
    key: format(start, 'yyyy-MM-dd'),
    label: format(start, 'MMM d'),
    sortTime: start.getTime(),
  }
}

function buildTimeSeries(currentOrders, prevOrders, dateRange, granularity) {
  const buckets = new Map()

  for (const order of currentOrders) {
    const d = new Date(order.createdAt)
    const info = getBucketInfo(d, granularity)
    if (!buckets.has(info.key)) {
      buckets.set(info.key, {
        key: info.key,
        label: info.label,
        sortTime: info.sortTime,
        revenue: 0,
        orders: 0,
        units: 0,
        previousRevenue: 0,
      })
    }
    const entry = buckets.get(info.key)
    entry.revenue += order.total
    entry.orders += 1
    entry.units += order.items.reduce((s, i) => s + i.quantity, 0)
  }

  const sorted = Array.from(buckets.values()).sort((a, b) => a.sortTime - b.sortTime)

  // Map previous period orders proportionally across buckets for comparison trend
  if (prevOrders.length > 0 && sorted.length > 0 && dateRange !== 'all') {
    const prevSorted = [...prevOrders].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    )
    const step = Math.max(1, Math.ceil(prevSorted.length / sorted.length))
    sorted.forEach((bucket, idx) => {
      const slice = prevSorted.slice(idx * step, (idx + 1) * step)
      bucket.previousRevenue = Math.round(
        slice.reduce((s, o) => s + o.total, 0) * 100
      ) / 100
    })
  }

  return sorted.map((b) => ({
    ...b,
    revenue: Math.round(b.revenue * 100) / 100,
    aov: b.orders > 0 ? Math.round((b.revenue / b.orders) * 100) / 100 : 0,
  }))
}

export function computeCustomerStats(customers, orders) {
  const stats = {}
  for (const c of customers) {
    stats[c.id] = { orderCount: 0, lifetimeValue: 0, lastOrderDate: null }
  }
  for (const o of orders) {
    if (!stats[o.customerId]) continue
    if (o.fulfillmentStatus !== 'cancelled') {
      stats[o.customerId].orderCount += 1
      stats[o.customerId].lifetimeValue += o.total
    }
    if (
      !stats[o.customerId].lastOrderDate ||
      new Date(o.createdAt) > new Date(stats[o.customerId].lastOrderDate)
    ) {
      stats[o.customerId].lastOrderDate = o.createdAt
    }
  }
  for (const id of Object.keys(stats)) {
    stats[id].lifetimeValue = Math.round(stats[id].lifetimeValue * 100) / 100
  }
  return stats
}

export function computeGeographicDistribution(customers, orders) {
  const customerMap = Object.fromEntries(customers.map((c) => [c.id, c]))
  const cityMap = new Map()

  for (const c of customers) {
    const key = `${c.city}|${c.country}`
    if (!cityMap.has(key)) {
      cityMap.set(key, {
        key,
        city: c.city,
        country: c.country,
        lat: c.lat,
        lng: c.lng,
        customers: 0,
        orders: 0,
        revenue: 0,
      })
    }
    cityMap.get(key).customers += 1
  }

  for (const o of orders) {
    if (o.fulfillmentStatus === 'cancelled') continue
    const c = customerMap[o.customerId]
    if (!c) continue
    const key = `${c.city}|${c.country}`
    const entry = cityMap.get(key)
    if (entry) {
      entry.orders += 1
      entry.revenue = Math.round((entry.revenue + o.total) * 100) / 100
    }
  }

  return Array.from(cityMap.values()).sort((a, b) => b.revenue - a.revenue)
}

export function computeCustomerAcquisitionSeries(customers) {
  const buckets = new Map()
  for (const c of customers) {
    const d = new Date(c.joinedAt)
    const key = format(startOfMonth(d), 'yyyy-MM')
    const label = format(startOfMonth(d), 'MMM yyyy')
    if (!buckets.has(key)) {
      buckets.set(key, { key, label, sortTime: startOfMonth(d).getTime(), customers: 0 })
    }
    buckets.get(key).customers += 1
  }
  const sorted = Array.from(buckets.values()).sort((a, b) => a.sortTime - b.sortTime)
  let cumulative = 0
  return sorted.map((b) => {
    cumulative += b.customers
    return { ...b, cumulative }
  })
}

export function computeProductUnitsSoldMap(orders) {
  const map = {}
  for (const o of orders) {
    if (o.fulfillmentStatus === 'cancelled') continue
    for (const item of o.items) {
      map[item.productId] = (map[item.productId] || 0) + item.quantity
    }
  }
  return map
}
