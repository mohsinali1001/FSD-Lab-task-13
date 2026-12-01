import { Eye, Package, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DataTable } from '@/components/tables/DataTable'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CATEGORY_MAP } from '@/data/categories'
import { ProductDetailsDialog } from '@/features/products/components/ProductDetailsDialog'
import { ProductFormDialog } from '@/features/products/components/ProductFormDialog'
import { useProducts } from '@/features/products/hooks/useProducts'
import { useSettingsStore } from '@/store/useSettingsStore'
import { formatCurrency, formatNumber, getStockStatus } from '@/utils/formatters'

export default function ProductsPage() {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)

  const {
    products,
    filteredProducts,
    categories,
    unitsSoldMap,
    filters,
    searchInput,
    setSearchInput,
    setFilter,
    resetFilters,
    addProduct,
    updateProduct,
    deleteProduct,
    bulkUpdateProductStatus,
    bulkDeleteProducts,
  } = useProducts()

  const [formOpen, setFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [viewingProduct, setViewingProduct] = useState(null)
  const [deletingProduct, setDeletingProduct] = useState(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [rowSelection, setRowSelection] = useState({})

  const selectedIds = useMemo(
    () => Object.keys(rowSelection).filter((id) => rowSelection[id]),
    [rowSelection]
  )

  const handleOpenCreate = useCallback(() => {
    setEditingProduct(null)
    setFormOpen(true)
  }, [])

  const handleFormSubmit = useCallback(
    (values) => {
      if (editingProduct) {
        updateProduct(editingProduct.id, values)
        toast.success(t('products.toasts.updated', { name: values.name }))
      } else {
        addProduct(values)
        toast.success(t('products.toasts.created', { name: values.name }))
      }
      setFormOpen(false)
      setEditingProduct(null)
    },
    [editingProduct, updateProduct, addProduct, t]
  )

  const handleConfirmDelete = useCallback(() => {
    if (!deletingProduct) return
    deleteProduct(deletingProduct.id)
    toast.success(t('products.toasts.deleted', { name: deletingProduct.name }))
    setDeletingProduct(null)
  }, [deletingProduct, deleteProduct, t])

  const handleBulkStatus = useCallback(
    (status) => {
      bulkUpdateProductStatus(selectedIds, status)
      toast.success(t('products.toasts.bulkUpdated', { count: selectedIds.length }))
      setRowSelection({})
    },
    [selectedIds, bulkUpdateProductStatus, t]
  )

  const handleConfirmBulkDelete = useCallback(() => {
    bulkDeleteProducts(selectedIds)
    toast.success(t('products.toasts.bulkDeleted', { count: selectedIds.length }))
    setRowSelection({})
    setBulkDeleteOpen(false)
  }, [selectedIds, bulkDeleteProducts, t])

  const columns = useMemo(
    () => [
      {
        id: 'select',
        enableSorting: false,
        header: ({ table }) => {
          const allSelected = table.getIsAllPageRowsSelected()
          const someSelected = table.getIsSomePageRowsSelected()
          return (
            <Checkbox
              checked={allSelected ? true : someSelected ? 'indeterminate' : false}
              onCheckedChange={(val) => table.toggleAllPageRowsSelected(Boolean(val))}
              aria-label="Select all rows"
            />
          )
        },
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(val) => row.toggleSelected(Boolean(val))}
            aria-label={`Select ${row.original.name}`}
          />
        ),
      },
      {
        accessorKey: 'name',
        header: () => t('products.columns.product'),
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="flex items-center gap-3 min-w-[200px]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <Package className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground max-w-[240px]">{item.name}</p>
                <p className="text-xs text-muted-foreground truncate max-w-[240px]">
                  {item.description}
                </p>
              </div>
            </div>
          )
        },
      },
      {
        accessorKey: 'sku',
        header: () => t('products.columns.sku'),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">{row.original.sku}</span>
        ),
      },
      {
        accessorKey: 'categoryId',
        header: () => t('products.columns.category'),
        cell: ({ row }) => (
          <span className="text-sm text-foreground">
            {CATEGORY_MAP[row.original.categoryId]?.name || row.original.categoryId}
          </span>
        ),
      },
      {
        accessorKey: 'price',
        header: () => t('products.columns.price'),
        cell: ({ row }) => (
          <span className="font-medium tabular-nums">
            {formatCurrency(row.original.price, currency, language)}
          </span>
        ),
      },
      {
        accessorKey: 'stock',
        header: () => t('products.columns.stock'),
        cell: ({ row }) => {
          const st = getStockStatus(row.original.stock, row.original.reorderLevel)
          return (
            <div className="flex items-center gap-2">
              <span className="font-medium tabular-nums">
                {formatNumber(row.original.stock, language)}
              </span>
              <StatusBadge status={st} />
            </div>
          )
        },
      },
      {
        accessorKey: 'status',
        header: () => t('products.columns.status'),
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        enableSorting: false,
        header: () => t('products.columns.actions'),
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setViewingProduct(item)}
                aria-label={t('app.view')}
                title={t('app.view')}
              >
                <Eye className="h-4 w-4 text-muted-foreground" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => {
                  setEditingProduct(item)
                  setFormOpen(true)
                }}
                aria-label={t('app.edit')}
                title={t('app.edit')}
              >
                <Pencil className="h-4 w-4 text-muted-foreground" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setDeletingProduct(item)}
                aria-label={t('app.delete')}
                title={t('app.delete')}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          )
        },
      },
    ],
    [t, currency, language]
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('products.title')}
        description={t('products.description')}
        actions={
          <Button onClick={handleOpenCreate}>
            <Plus className="h-4 w-4" />
            <span>{t('products.addProduct')}</span>
          </Button>
        }
      />

      {/* Filter toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t('products.searchPlaceholder')}
            className="ps-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={filters.categoryId}
            onValueChange={(val) => setFilter({ categoryId: val })}
          >
            <SelectTrigger className="w-[165px]">
              <SelectValue placeholder={t('products.categoryFilter')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('app.all')} — {t('products.categoryFilter')}</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.stockStatus}
            onValueChange={(val) => setFilter({ stockStatus: val })}
          >
            <SelectTrigger className="w-[155px]">
              <SelectValue placeholder={t('products.stockFilter')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('app.all')} — {t('products.stockFilter')}</SelectItem>
              <SelectItem value="in_stock">{t('statuses.in_stock')}</SelectItem>
              <SelectItem value="low_stock">{t('statuses.low_stock')}</SelectItem>
              <SelectItem value="out_of_stock">{t('statuses.out_of_stock')}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.status} onValueChange={(val) => setFilter({ status: val })}>
            <SelectTrigger className="w-[145px]">
              <SelectValue placeholder={t('products.statusFilter')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('app.all')} — {t('products.statusFilter')}</SelectItem>
              <SelectItem value="active">{t('statuses.active')}</SelectItem>
              <SelectItem value="draft">{t('statuses.draft')}</SelectItem>
              <SelectItem value="archived">{t('statuses.archived')}</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('app.resetFilters')}</span>
          </Button>
        </div>
      </div>

      {/* Bulk action bar */}
      {selectedIds.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-2.5">
          <span className="text-sm font-medium text-foreground">
            {t('app.selectedCount', { count: selectedIds.length })}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => handleBulkStatus('active')}>
              {t('products.bulkActivate')}
            </Button>
            <Button size="sm" variant="outline" onClick={() => handleBulkStatus('archived')}>
              {t('products.bulkArchive')}
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setBulkDeleteOpen(true)}>
              {t('products.bulkDelete')}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setRowSelection({})}>
              {t('app.clearSelection')}
            </Button>
          </div>
        </div>
      ) : null}

      <DataTable
        data={filteredProducts}
        columns={columns}
        getRowId={(row) => row.id}
        enableRowSelection
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        onResetFilters={resetFilters}
      />

      <ProductFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editingProduct}
        categories={categories}
        existingProducts={products}
        onSubmit={handleFormSubmit}
      />

      <ProductDetailsDialog
        product={viewingProduct}
        unitsSold={viewingProduct ? unitsSoldMap[viewingProduct.id] || 0 : 0}
        open={Boolean(viewingProduct)}
        onOpenChange={(open) => {
          if (!open) setViewingProduct(null)
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        onOpenChange={(open) => {
          if (!open) setDeletingProduct(null)
        }}
        title={t('products.deleteConfirmTitle')}
        description={t('products.deleteConfirmDesc', { name: deletingProduct?.name || '' })}
        confirmLabel={t('app.delete')}
        onConfirm={handleConfirmDelete}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title={t('products.bulkDeleteConfirmTitle')}
        description={t('products.bulkDeleteConfirmDesc', { count: selectedIds.length })}
        confirmLabel={t('app.delete')}
        onConfirm={handleConfirmBulkDelete}
      />
    </div>
  )
}
