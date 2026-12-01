import { Eye, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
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
import { CustomerDetailsDialog } from '@/features/customers/components/CustomerDetailsDialog'
import { CustomerFormDialog } from '@/features/customers/components/CustomerFormDialog'
import { useCustomers } from '@/features/customers/hooks/useCustomers'
import { useSettingsStore } from '@/store/useSettingsStore'
import { formatCurrency, formatDate, formatNumber, getInitials } from '@/utils/formatters'

export default function CustomersPage() {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)

  const {
    customers,
    orders,
    enrichedCustomers,
    countries,
    filters,
    searchInput,
    setSearchInput,
    setFilter,
    resetFilters,
    addCustomer,
    updateCustomer,
    deleteCustomer,
  } = useCustomers()

  const [formOpen, setFormOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)
  const [viewingCustomer, setViewingCustomer] = useState(null)
  const [deletingCustomer, setDeletingCustomer] = useState(null)

  const handleOpenCreate = useCallback(() => {
    setEditingCustomer(null)
    setFormOpen(true)
  }, [])

  const handleFormSubmit = useCallback(
    (values) => {
      if (editingCustomer) {
        updateCustomer(editingCustomer.id, values)
        toast.success(t('customers.toasts.updated', { name: values.name }))
      } else {
        addCustomer(values)
        toast.success(t('customers.toasts.created', { name: values.name }))
      }
      setFormOpen(false)
      setEditingCustomer(null)
    },
    [editingCustomer, updateCustomer, addCustomer, t]
  )

  const handleConfirmDelete = useCallback(() => {
    if (!deletingCustomer) return
    deleteCustomer(deletingCustomer.id)
    toast.success(t('customers.toasts.deleted', { name: deletingCustomer.name }))
    setDeletingCustomer(null)
  }, [deletingCustomer, deleteCustomer, t])

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: () => t('customers.columns.customer'),
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/12 text-xs font-semibold text-primary">
                {getInitials(item.name)}
              </div>
              <div className="min-w-0">
                <p className="font-medium text-foreground truncate">{item.name}</p>
                <p className="text-xs text-muted-foreground font-mono">{item.id}</p>
              </div>
            </div>
          )
        },
      },
      {
        accessorKey: 'email',
        header: () => t('customers.columns.contact'),
        cell: ({ row }) => (
          <div className="text-xs">
            <p className="text-foreground">{row.original.email}</p>
            <p className="text-muted-foreground">{row.original.phone}</p>
          </div>
        ),
      },
      {
        accessorKey: 'city',
        header: () => t('customers.columns.location'),
        cell: ({ row }) => (
          <span className="text-sm text-foreground">
            {row.original.city}, {row.original.country}
          </span>
        ),
      },
      {
        accessorKey: 'orderCount',
        header: () => t('customers.columns.orders'),
        cell: ({ row }) => (
          <span className="font-medium tabular-nums">
            {formatNumber(row.original.orderCount, language)}
          </span>
        ),
      },
      {
        accessorKey: 'lifetimeValue',
        header: () => t('customers.columns.lifetimeValue'),
        cell: ({ row }) => (
          <span className="font-semibold tabular-nums">
            {formatCurrency(row.original.lifetimeValue, currency, language)}
          </span>
        ),
      },
      {
        accessorKey: 'joinedAt',
        header: () => t('customers.columns.joinedAt'),
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatDate(row.original.joinedAt, language, 'medium')}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: () => t('customers.columns.status'),
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        enableSorting: false,
        header: () => t('customers.columns.actions'),
        cell: ({ row }) => {
          const item = row.original
          return (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setViewingCustomer(item)}
                aria-label={t('app.view')}
                title={t('app.view')}
              >
                <Eye className="h-4 w-4 text-muted-foreground" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => {
                  setEditingCustomer(item)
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
                onClick={() => setDeletingCustomer(item)}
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
        title={t('customers.title')}
        description={t('customers.description')}
        actions={
          <Button onClick={handleOpenCreate}>
            <Plus className="h-4 w-4" />
            <span>{t('customers.addCustomer')}</span>
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t('customers.searchPlaceholder')}
            className="ps-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={filters.status} onValueChange={(val) => setFilter({ status: val })}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('app.all')} — {t('customers.statusFilter')}</SelectItem>
              <SelectItem value="active">{t('statuses.active')}</SelectItem>
              <SelectItem value="vip">{t('statuses.vip')}</SelectItem>
              <SelectItem value="inactive">{t('statuses.inactive')}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.country} onValueChange={(val) => setFilter({ country: val })}>
            <SelectTrigger className="w-[165px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('app.all')} — {t('customers.countryFilter')}</SelectItem>
              {countries.map((country) => (
                <SelectItem key={country} value={country}>
                  {country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('app.resetFilters')}</span>
          </Button>
        </div>
      </div>

      <DataTable
        data={enrichedCustomers}
        columns={columns}
        getRowId={(row) => row.id}
        onResetFilters={resetFilters}
      />

      <CustomerFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        customer={editingCustomer}
        existingCustomers={customers}
        onSubmit={handleFormSubmit}
      />

      <CustomerDetailsDialog
        customer={viewingCustomer}
        orders={orders}
        open={Boolean(viewingCustomer)}
        onOpenChange={(open) => {
          if (!open) setViewingCustomer(null)
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingCustomer)}
        onOpenChange={(open) => {
          if (!open) setDeletingCustomer(null)
        }}
        title={t('customers.deleteConfirmTitle')}
        description={t('customers.deleteConfirmDesc', { name: deletingCustomer?.name || '' })}
        confirmLabel={t('app.delete')}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
