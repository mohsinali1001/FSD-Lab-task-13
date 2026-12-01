import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { computeDashboardMetrics } from '@/services/analyticsService'
import { useDataStore } from '@/store/useDataStore'

/**
 * Custom hook that caches derived dashboard metrics with TanStack Query
 * and memoizes local aggregations from the shared Zustand data store.
 */
export function useDashboardMetrics(dateRange = '30d', granularity = 'daily') {
  const orders = useDataStore((s) => s.orders)
  const products = useDataStore((s) => s.products)
  const customers = useDataStore((s) => s.customers)
  const categories = useDataStore((s) => s.categories)

  const derived = useMemo(
    () =>
      computeDashboardMetrics({
        orders,
        products,
        customers,
        categories,
        dateRange,
        granularity,
      }),
    [orders, products, customers, categories, dateRange, granularity]
  )

  const query = useQuery({
    queryKey: [
      'dashboard-metrics',
      dateRange,
      granularity,
      orders.length,
      products.length,
      customers.length,
      derived.kpis.totalRevenue,
      derived.lowStockProducts.length,
      derived.outOfStockProducts.length,
    ],
    queryFn: async () => derived,
    initialData: derived,
    staleTime: 1000 * 60,
  })

  return {
    metrics: query.data ?? derived,
    isLoading: query.isLoading,
  }
}
