import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import { CATEGORY_MAP } from '@/data/categories'
import { formatCurrency, formatDate, getDateIsoString, getStockStatus } from '@/utils/formatters'

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

export function exportRowsToCsv(rows, filenamePrefix) {
  const csv = Papa.unparse(rows)
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
  const filename = `${filenamePrefix}-${getDateIsoString()}.csv`
  triggerBlobDownload(blob, filename)
  return filename
}

export function exportRowsToXlsx(rows, sheetName, filenamePrefix) {
  const worksheet = XLSX.utils.json_to_sheet(rows)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)
  const filename = `${filenamePrefix}-${getDateIsoString()}.xlsx`
  XLSX.writeFile(workbook, filename)
  return filename
}

export function mapProductsForExport(products) {
  return products.map((p) => ({
    ID: p.id,
    Name: p.name,
    SKU: p.sku,
    Category: CATEGORY_MAP[p.categoryId]?.name || p.categoryId,
    Price: p.price,
    Stock: p.stock,
    ReorderLevel: p.reorderLevel,
    InventoryStatus: getStockStatus(p.stock, p.reorderLevel),
    Status: p.status,
    Description: p.description || '',
  }))
}

export function mapCustomersForExport(customers, customerStats = {}) {
  return customers.map((c) => ({
    ID: c.id,
    Name: c.name,
    Email: c.email,
    Phone: c.phone,
    City: c.city,
    Country: c.country,
    Orders: customerStats[c.id]?.orderCount ?? 0,
    LifetimeValue: customerStats[c.id]?.lifetimeValue ?? 0,
    Status: c.status,
    JoinedAt: c.joinedAt,
  }))
}

export function mapOrdersForExport(orders, customers = []) {
  const custMap = Object.fromEntries(customers.map((c) => [c.id, c]))
  return orders.map((o) => ({
    OrderID: o.id,
    Customer: custMap[o.customerId]?.name || o.customerId,
    Email: custMap[o.customerId]?.email || '',
    OrderDate: o.createdAt,
    ItemsCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
    Subtotal: o.subtotal,
    Discount: o.discount,
    Tax: o.tax,
    Total: o.total,
    PaymentMethod: o.paymentMethod,
    PaymentStatus: o.paymentStatus,
    FulfillmentStatus: o.fulfillmentStatus,
    ShippingAddress: o.shippingAddress,
  }))
}

export function exportSalesPdfReport({
  metrics,
  currency = 'USD',
  dateRange = '30d',
  adminName = 'ShopSphere Admin',
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' })
  const dateStr = getDateIsoString()

  doc.setFontSize(18)
  doc.setTextColor(15, 23, 42)
  doc.text('ShopSphere Admin — Sales & Analytics Report', 40, 48)

  doc.setFontSize(10)
  doc.setTextColor(100, 116, 139)
  doc.text(
    `Generated: ${dateStr}  |  Window: ${dateRange.toUpperCase()}  |  Prepared by: ${adminName}`,
    40,
    66
  )
  doc.text('Sample demonstration dataset (non-production)', 40, 80)

  // Summary KPIs
  autoTable(doc, {
    startY: 98,
    head: [['Metric', 'Value']],
    body: [
      ['Total Revenue', formatCurrency(metrics.kpis.totalRevenue, currency, 'en')],
      ['Total Orders', String(metrics.kpis.totalOrders)],
      ['Average Order Value', formatCurrency(metrics.kpis.avgOrderValue, currency, 'en')],
      ['Units Sold', String(metrics.kpis.unitsSoldTotal)],
      ['Delivery Completion Rate', `${metrics.kpis.fulfillmentRate}%`],
    ],
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 9.5 },
  })

  // Category Breakdown
  const catStartY = (doc.lastAutoTable?.finalY || 220) + 20
  doc.setFontSize(12)
  doc.setTextColor(15, 23, 42)
  doc.text('Sales by Category', 40, catStartY)

  autoTable(doc, {
    startY: catStartY + 8,
    head: [['Category', 'Units Sold', 'Revenue']],
    body: metrics.categorySales.map((c) => [
      c.name,
      String(c.units),
      formatCurrency(c.revenue, currency, 'en'),
    ]),
    theme: 'striped',
    headStyles: { fillColor: [13, 148, 136] },
    styles: { fontSize: 9 },
  })

  // Top Products
  const prodStartY = (doc.lastAutoTable?.finalY || 400) + 20
  doc.setFontSize(12)
  doc.text('Top Performing Products', 40, prodStartY)

  autoTable(doc, {
    startY: prodStartY + 8,
    head: [['SKU', 'Product', 'Units Sold', 'Revenue']],
    body: metrics.topProducts.map((p) => [
      p.sku,
      p.name,
      String(p.unitsSold),
      formatCurrency(p.revenue, currency, 'en'),
    ]),
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 9 },
  })

  const filename = `shopsphere-sales-report-${dateStr}.pdf`
  doc.save(filename)
  return filename
}

export function exportOrdersPdfReport({
  orders,
  customers = [],
  currency = 'USD',
  adminName = 'ShopSphere Admin',
}) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })
  const custMap = Object.fromEntries(customers.map((c) => [c.id, c]))
  const dateStr = getDateIsoString()

  doc.setFontSize(18)
  doc.setTextColor(15, 23, 42)
  doc.text('ShopSphere Admin — Orders Ledger Report', 40, 44)

  doc.setFontSize(10)
  doc.setTextColor(100, 116, 139)
  doc.text(
    `Generated: ${dateStr}  |  Orders Included: ${orders.length}  |  Prepared by: ${adminName}`,
    40,
    62
  )

  autoTable(doc, {
    startY: 78,
    head: [['Order ID', 'Customer', 'Date', 'Items', 'Total', 'Payment', 'Fulfillment']],
    body: orders.map((o) => [
      o.id,
      custMap[o.customerId]?.name || o.customerId,
      formatDate(o.createdAt, 'en', 'medium'),
      String(o.items.reduce((sum, i) => sum + i.quantity, 0)),
      formatCurrency(o.total, currency, 'en'),
      o.paymentStatus.toUpperCase(),
      o.fulfillmentStatus.toUpperCase(),
    ]),
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 8.5 },
  })

  const filename = `shopsphere-orders-report-${dateStr}.pdf`
  doc.save(filename)
  return filename
}
