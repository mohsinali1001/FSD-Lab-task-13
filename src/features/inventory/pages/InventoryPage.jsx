import { AlertTriangle, Boxes, DollarSign, PackageX, RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DataTable } from '@/components/tables/DataTable'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { StockAdjustmentDialog } from '@/features/inventory/components/StockAdjustmentDialog'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { formatCurrency, formatDate, formatNumber, getStockStatus } from '@/utils/formatters'

export default function InventoryPage() {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)

  const products = useDataStore((s) => s.products)
  const inventoryMovements = useDataStore((s) => s.inventoryMovements)
  const adjustInventory = useDataStore((s) => s.adjustInventory)

  const { searchTerm, setSearchTerm, debouncedSearch, clearSearch } = useDebouncedSearch('', 350)
  const [stockFilter, setStockFilter] = useState('all')
  const [adjustingProduct, setAdjustingProduct] = useState(null)

  const productMap = useMemo(
    () => Object.fromEntries(products.map((p) => [p.id, p])),
    [products]
  )

  const summary = useMemo(() => {
    let lowStock = 0
    let outOfStock = 0
    let totalValue = 0
    for (const p of products) {
      const st = getStockStatus(p.stock, p.reorderLevel)
      if (st === 'low_stock') lowStock += 1
      if (st === 'out_of_stock') outOfStock += 1
      totalValue += p.stock * p.price
    }
    return {
      totalSkus: products.length,
      lowStock,
      outOfStock,
      totalValue: Math.round(totalValue * 100) / 100,
    }
  }, [products])

  const filteredInventory = useMemo(() => {
    const q = debouncedSearch.toLowerCase()
    return products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) {
        return false
      }
      if (stockFilter !== 'all') {
        if (getStockStatus(p.stock, p.reorderLevel) !== stockFilter) return false
      }
      return true
    })
  }, [products, debouncedSearch, stockFilter])

  const handleAdjust = useCallback(
    (payload) => {
      const result = adjustInventory(payload)
      if (result) {
        const prod = productMap[payload.productId]
        toast.success(
          t('inventory.toasts.adjusted', {
            name: prod?.name || payload.productId,
            stock: result.resultingStock,
          })
        )
      }
    },
    [adjustInventory, productMap, t]
  )

  const resetFilters = useCallback(() => {
    clearSearch()
    setStockFilter('all')
  }, [clearSearch])

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: () => t('inventory.columns.product'),
        cell: ({ row }) => (
          <span className="font-medium text-foreground">{row.original.name}</span>
        ),
      },
      {
        accessorKey: 'sku',
        header: () => t('inventory.columns.sku'),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">{row.original.sku}</span>
        ),
      },
      {
        accessorKey: 'stock',
        header: () => t('inventory.columns.available'),
        cell: ({ row }) => (
          <span className="font-semibold tabular-nums">
            {formatNumber(row.original.stock, language)}
          </span>
        ),
      },
      {
        accessorKey: 'reorderLevel',
        header: () => t('inventory.columns.threshold'),
        cell: ({ row }) => (
          <span className="text-muted-foreground tabular-nums">
            {formatNumber(row.original.reorderLevel, language)}
          </span>
        ),
      },
      {
        id: 'value',
        accessorFn: (row) => row.stock * row.price,
        header: () => t('inventory.columns.value'),
        cell: ({ row }) => (
          <span className="font-medium tabular-nums">
            {formatCurrency(row.original.stock * row.original.price, currency, language)}
          </span>
        ),
      },
      {
        id: 'status',
        accessorFn: (row) => getStockStatus(row.stock, row.reorderLevel),
        header: () => t('inventory.columns.status'),
        cell: ({ row }) => (
          <StatusBadge status={getStockStatus(row.original.stock, row.original.reorderLevel)} />
        ),
      },
      {
        id: 'actions',
        enableSorting: false,
        header: () => t('inventory.columns.actions'),
        cell: ({ row }) => (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAdjustingProduct(row.original)}
            className="gap-1.5"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{t('inventory.adjustStock')}</span>
          </Button>
        ),
      },
    ],
    [t, currency, language]
  )

  return (
    <div className="space-y-6">
      <PageHeader title={t('inventory.title')} description={t('inventory.description')} />

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">{t('inventory.summary.totalSkus')}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {formatNumber(summary.totalSkus, language)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Boxes className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">{t('inventory.summary.lowStock')}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
                {formatNumber(summary.lowStock, language)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">{t('inventory.summary.outOfStock')}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-destructive">
                {formatNumber(summary.outOfStock, language)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <PackageX className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">{t('inventory.summary.totalValue')}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {formatCurrency(summary.totalValue, currency, language)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <DollarSign className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t('inventory.searchPlaceholder')}
            className="ps-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={stockFilter} onValueChange={setStockFilter}>
            <SelectTrigger className="w-[175px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('app.all')} — {t('inventory.stockFilter')}</SelectItem>
              <SelectItem value="in_stock">{t('statuses.in_stock')}</SelectItem>
              <SelectItem value="low_stock">{t('statuses.low_stock')}</SelectItem>
              <SelectItem value="out_of_stock">{t('statuses.out_of_stock')}</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('app.resetFilters')}</span>
          </Button>
        </div>
      </div>

      <DataTable
        data={filteredInventory}
        columns={columns}
        getRowId={(row) => row.id}
        onResetFilters={resetFilters}
      />

      {/* Inventory Movement History */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>{t('inventory.movementHistory')}</CardTitle>
          <CardDescription>{t('inventory.movementHistoryDesc')}</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{t('inventory.movementColumns.date')}</TableHead>
                <TableHead>{t('inventory.movementColumns.product')}</TableHead>
                <TableHead>{t('inventory.movementColumns.type')}</TableHead>
                <TableHead>{t('inventory.movementColumns.change')}</TableHead>
                <TableHead>{t('inventory.movementColumns.reason')}</TableHead>
                <TableHead>{t('inventory.movementColumns.resultingStock')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventoryMovements.slice(0, 15).map((mov) => {
                const prod = productMap[mov.productId]
                const sign = mov.quantity > 0 ? `+${mov.quantity}` : `${mov.quantity}`
                return (
                  <TableRow key={mov.id}>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(mov.createdAt, language, 'datetime')}
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-foreground text-xs sm:text-sm">
                        {prod?.name || mov.productId}
                      </p>
                      <p className="text-[11px] font-mono text-muted-foreground">{prod?.sku}</p>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={mov.type} />
                    </TableCell>
                    <TableCell
                      className={
                        mov.quantity > 0
                          ? 'font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums'
                          : 'font-semibold text-rose-600 dark:text-rose-400 tabular-nums'
                      }
                    >
                      {sign}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-xs">
                      {mov.reason}
                    </TableCell>
                    <TableCell className="font-medium tabular-nums">
                      {formatNumber(mov.resultingStock, language)}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <StockAdjustmentDialog
        product={adjustingProduct}
        open={Boolean(adjustingProduct)}
        onOpenChange={(open) => {
          if (!open) setAdjustingProduct(null)
        }}
        onAdjust={handleAdjust}
      />
    </div>
  )
}
