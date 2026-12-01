import { useMemo } from 'react'
import { useModuleSearch } from '@/hooks/useModuleSearch'
import { filterOrdersByRange } from '@/services/analyticsService'
import { useDataStore } from '@/store/useDataStore'

export function filterOrdersList(orders, customers, filters) {
  const customerMap = Object.fromEntries(customers.map((c) => [c.id, c]))
  const ranged = filterOrdersByRange(orders, filters.dateRange || 'all')
  const q = (filters.search || '').trim().toLowerCase()

  return ranged.filter((order) => {
    if (q) {
      const custName = customerMap[order.customerId]?.name?.toLowerCase() || ''
      const matchesId = order.id.toLowerCase().includes(q)
      const matchesCust = custName.includes(q)
      if (!matchesId && !matchesCust) return false
    }
    if (filters.paymentStatus && filters.paymentStatus !== 'all') {
      if (order.paymentStatus !== filters.paymentStatus) return false
    }
    if (filters.fulfillmentStatus && filters.fulfillmentStatus !== 'all') {
      if (order.fulfillmentStatus !== filters.fulfillmentStatus) return false
    }
    return true
  })
}

export function useOrders() {
  const orders = useDataStore((s) => s.orders)
  const customers = useDataStore((s) => s.customers)
  const storedFilters = useDataStore((s) => s.filters.orders)
  const setModuleFilter = useDataStore((s) => s.setModuleFilter)
  const resetModuleFilter = useDataStore((s) => s.resetModuleFilter)
  const updateOrderStatus = useDataStore((s) => s.updateOrderStatus)

  const { searchInput, setSearchInput, clearSearchInput } = useModuleSearch('orders', 350)

  const customerMap = useMemo(
    () => Object.fromEntries(customers.map((c) => [c.id, c])),
    [customers]
  )

  const filteredOrders = useMemo(
    () => filterOrdersList(orders, customers, storedFilters),
    [orders, customers, storedFilters]
  )

  return {
    orders,
    filteredOrders,
    customerMap,
    filters: storedFilters,
    searchInput,
    setSearchInput,
    setFilter: (patch) => setModuleFilter('orders', patch),
    resetFilters: () => {
      clearSearchInput()
      resetModuleFilter('orders')
    },
    updateOrderStatus,
  }
}
