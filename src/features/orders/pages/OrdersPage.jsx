import { Eye, RotateCcw, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DataTable } from '@/components/tables/DataTable'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { OrderDetailsSheet } from '@/features/orders/components/OrderDetailsSheet'
import { useOrders } from '@/features/orders/hooks/useOrders'
import { useSettingsStore } from '@/store/useSettingsStore'
import { formatCurrency, formatDate } from '@/utils/formatters'

export default function OrdersPage() {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)

  const {
    orders,
    filteredOrders,
    customerMap,
    filters,
    searchInput,
    setSearchInput,
    setFilter,
    resetFilters,
    updateOrderStatus,
  } = useOrders()

  const [selectedOrderId, setSelectedOrderId] = useState(null)

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  )

  const columns = useMemo(
    () => [
      {
        accessorKey: 'id',
        header: () => t('orders.columns.orderId'),
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => setSelectedOrderId(row.original.id)}
            className="font-mono text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            {row.original.id}
          </button>
        ),
      },
      {
        id: 'customer',
        accessorFn: (row) => customerMap[row.customerId]?.name || '',
        header: () => t('orders.columns.customer'),
        cell: ({ row }) => {
          const customer = customerMap[row.original.customerId]
          return (
            <div>
              <p className="font-medium text-foreground">{customer?.name || t('app.unknown')}</p>
              <p className="text-xs text-muted-foreground">{customer?.city}</p>
            </div>
          )
        },
      },
      {
        accessorKey: 'createdAt',
        header: () => t('orders.columns.date'),
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground whitespace-nowrap">
            {formatDate(row.original.createdAt, language, 'medium')}
          </span>
        ),
      },
      {
        id: 'items',
        accessorFn: (row) => row.items.reduce((sum, i) => sum + i.quantity, 0),
        header: () => t('orders.columns.items'),
        cell: ({ row }) => {
          const count = row.original.items.reduce((sum, i) => sum + i.quantity, 0)
          return <span className="text-sm tabular-nums">{t('app.itemsCount', { count })}</span>
        },
      },
      {
        accessorKey: 'total',
        header: () => t('orders.columns.total'),
        cell: ({ row }) => (
          <span className="font-semibold tabular-nums">
            {formatCurrency(row.original.total, currency, language)}
          </span>
        ),
      },
      {
        accessorKey: 'paymentStatus',
        header: () => t('orders.columns.payment'),
        cell: ({ row }) => <StatusBadge status={row.original.paymentStatus} />,
      },
      {
        accessorKey: 'fulfillmentStatus',
        header: () => t('orders.columns.fulfillment'),
        cell: ({ row }) => <StatusBadge status={row.original.fulfillmentStatus} />,
      },
      {
        id: 'actions',
        enableSorting: false,
        header: () => t('orders.columns.actions'),
        cell: ({ row }) => (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedOrderId(row.original.id)}
            className="gap-1.5"
          >
            <Eye className="h-4 w-4 text-muted-foreground" />
            <span>{t('app.view')}</span>
          </Button>
        ),
      },
    ],
    [t, customerMap, currency, language]
  )

  return (
    <div className="space-y-6">
      <PageHeader title={t('orders.title')} description={t('orders.description')} />

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t('orders.searchPlaceholder')}
            className="ps-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={filters.dateRange} onValueChange={(val) => setFilter({ dateRange: val })}>
            <SelectTrigger className="w-[155px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('dateRanges.all')}</SelectItem>
              <SelectItem value="7d">{t('dateRanges.7d')}</SelectItem>
              <SelectItem value="30d">{t('dateRanges.30d')}</SelectItem>
              <SelectItem value="90d">{t('dateRanges.90d')}</SelectItem>
              <SelectItem value="1y">{t('dateRanges.1y')}</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.paymentStatus}
            onValueChange={(val) => setFilter({ paymentStatus: val })}
          >
            <SelectTrigger className="w-[155px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('app.all')} — {t('orders.paymentFilter')}</SelectItem>
              <SelectItem value="paid">{t('statuses.paid')}</SelectItem>
              <SelectItem value="pending">{t('statuses.pending')}</SelectItem>
              <SelectItem value="refunded">{t('statuses.refunded')}</SelectItem>
              <SelectItem value="failed">{t('statuses.failed')}</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.fulfillmentStatus}
            onValueChange={(val) => setFilter({ fulfillmentStatus: val })}
          >
            <SelectTrigger className="w-[165px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('app.all')} — {t('orders.fulfillmentFilter')}</SelectItem>
              <SelectItem value="pending">{t('statuses.pending')}</SelectItem>
              <SelectItem value="processing">{t('statuses.processing')}</SelectItem>
              <SelectItem value="shipped">{t('statuses.shipped')}</SelectItem>
              <SelectItem value="delivered">{t('statuses.delivered')}</SelectItem>
              <SelectItem value="cancelled">{t('statuses.cancelled')}</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('app.resetFilters')}</span>
          </Button>
        </div>
      </div>

      <DataTable
        data={filteredOrders}
        columns={columns}
        getRowId={(row) => row.id}
        onResetFilters={resetFilters}
      />

      <OrderDetailsSheet
        order={selectedOrder}
        customer={selectedOrder ? customerMap[selectedOrder.customerId] : null}
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) setSelectedOrderId(null)
        }}
        onUpdateStatus={updateOrderStatus}
      />
    </div>
  )
}
