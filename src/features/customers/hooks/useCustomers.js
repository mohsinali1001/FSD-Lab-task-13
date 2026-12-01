import { useMemo } from 'react'
import { useModuleSearch } from '@/hooks/useModuleSearch'
import { computeCustomerStats } from '@/services/analyticsService'
import { useDataStore } from '@/store/useDataStore'

export function filterCustomersList(customers, filters) {
  const q = (filters.search || '').trim().toLowerCase()
  return customers.filter((customer) => {
    if (q) {
      const match =
        customer.name.toLowerCase().includes(q) ||
        customer.email.toLowerCase().includes(q) ||
        customer.city.toLowerCase().includes(q) ||
        customer.country.toLowerCase().includes(q)
      if (!match) return false
    }
    if (filters.status && filters.status !== 'all') {
      if (customer.status !== filters.status) return false
    }
    if (filters.country && filters.country !== 'all') {
      if (customer.country !== filters.country) return false
    }
    return true
  })
}

export function useCustomers() {
  const customers = useDataStore((s) => s.customers)
  const orders = useDataStore((s) => s.orders)
  const storedFilters = useDataStore((s) => s.filters.customers)
  const setModuleFilter = useDataStore((s) => s.setModuleFilter)
  const resetModuleFilter = useDataStore((s) => s.resetModuleFilter)
  const addCustomer = useDataStore((s) => s.addCustomer)
  const updateCustomer = useDataStore((s) => s.updateCustomer)
  const deleteCustomer = useDataStore((s) => s.deleteCustomer)

  const { searchInput, setSearchInput, clearSearchInput } = useModuleSearch('customers', 350)

  const customerStats = useMemo(
    () => computeCustomerStats(customers, orders),
    [customers, orders]
  )

  const countries = useMemo(
    () => Array.from(new Set(customers.map((c) => c.country))).sort(),
    [customers]
  )

  const enrichedCustomers = useMemo(
    () =>
      filterCustomersList(customers, storedFilters).map((c) => ({
        ...c,
        orderCount: customerStats[c.id]?.orderCount || 0,
        lifetimeValue: customerStats[c.id]?.lifetimeValue || 0,
      })),
    [customers, customerStats, storedFilters]
  )

  return {
    customers,
    orders,
    enrichedCustomers,
    customerStats,
    countries,
    filters: storedFilters,
    searchInput,
    setSearchInput,
    setFilter: (patch) => setModuleFilter('customers', patch),
    resetFilters: () => {
      clearSearchInput()
      resetModuleFilter('customers')
    },
    addCustomer,
    updateCustomer,
    deleteCustomer,
  }
}
