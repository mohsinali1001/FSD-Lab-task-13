import { useMemo } from 'react'
import { useModuleSearch } from '@/hooks/useModuleSearch'
import { computeProductUnitsSoldMap } from '@/services/analyticsService'
import { useDataStore } from '@/store/useDataStore'
import { getStockStatus } from '@/utils/formatters'

export function filterProductsList(products, filters) {
  const q = (filters.search || '').trim().toLowerCase()
  return products.filter((product) => {
    if (q) {
      const matchesName = product.name.toLowerCase().includes(q)
      const matchesSku = product.sku.toLowerCase().includes(q)
      if (!matchesName && !matchesSku) return false
    }
    if (filters.categoryId && filters.categoryId !== 'all') {
      if (product.categoryId !== filters.categoryId) return false
    }
    if (filters.stockStatus && filters.stockStatus !== 'all') {
      const st = getStockStatus(product.stock, product.reorderLevel)
      if (st !== filters.stockStatus) return false
    }
    if (filters.status && filters.status !== 'all') {
      if (product.status !== filters.status) return false
    }
    return true
  })
}

export function useProducts() {
  const products = useDataStore((s) => s.products)
  const categories = useDataStore((s) => s.categories)
  const orders = useDataStore((s) => s.orders)
  const storedFilters = useDataStore((s) => s.filters.products)
  const setModuleFilter = useDataStore((s) => s.setModuleFilter)
  const resetModuleFilter = useDataStore((s) => s.resetModuleFilter)
  const addProduct = useDataStore((s) => s.addProduct)
  const updateProduct = useDataStore((s) => s.updateProduct)
  const deleteProduct = useDataStore((s) => s.deleteProduct)
  const bulkUpdateProductStatus = useDataStore((s) => s.bulkUpdateProductStatus)
  const bulkDeleteProducts = useDataStore((s) => s.bulkDeleteProducts)

  const { searchInput, setSearchInput, clearSearchInput } = useModuleSearch('products', 350)

  const unitsSoldMap = useMemo(() => computeProductUnitsSoldMap(orders), [orders])

  const filteredProducts = useMemo(
    () => filterProductsList(products, storedFilters),
    [products, storedFilters]
  )

  return {
    products,
    filteredProducts,
    categories,
    unitsSoldMap,
    filters: storedFilters,
    searchInput,
    setSearchInput,
    setFilter: (patch) => setModuleFilter('products', patch),
    resetFilters: () => {
      clearSearchInput()
      resetModuleFilter('products')
    },
    addProduct,
    updateProduct,
    deleteProduct,
    bulkUpdateProductStatus,
    bulkDeleteProducts,
  }
}
