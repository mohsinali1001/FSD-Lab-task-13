import { Mail, MapPin, Phone } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { StatusBadge } from '@/components/common/StatusBadge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useSettingsStore } from '@/store/useSettingsStore'
import { formatCurrency, formatDate, formatNumber, getInitials } from '@/utils/formatters'

export function CustomerDetailsDialog({ customer, orders = [], open, onOpenChange }) {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)

  const customerOrders = useMemo(() => {
    if (!customer) return []
    return orders
      .filter((o) => o.customerId === customer.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [customer, orders])

  if (!customer) return null

  const validOrders = customerOrders.filter((o) => o.fulfillmentStatus !== 'cancelled')
  const totalSpent = validOrders.reduce((sum, o) => sum + o.total, 0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" closeLabel={t('app.close')}>
        <DialogHeader>
          <DialogTitle>{t('customers.customerDetails')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/12 text-base font-bold text-primary">
              {getInitials(customer.name)}
            </div>
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-semibold text-foreground">{customer.name}</h3>
                <StatusBadge status={customer.status} />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" />
                  {customer.email}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  {customer.phone}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {customer.city}, {customer.country}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">{t('customers.details.totalOrders')}</p>
              <p className="mt-1 text-base font-semibold tabular-nums">
                {formatNumber(validOrders.length, language)}
              </p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">{t('customers.details.totalSpent')}</p>
              <p className="mt-1 text-base font-semibold tabular-nums">
                {formatCurrency(totalSpent, currency, language)}
              </p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">{t('customers.details.joinedOn')}</p>
              <p className="mt-1 text-base font-semibold">
                {formatDate(customer.joinedAt, language, 'medium')}
              </p>
            </div>
          </div>

          <Separator />

          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold text-foreground">
              {t('customers.details.orderHistory')}
            </h4>
            {customerOrders.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
                {t('customers.details.noOrdersYet')}
              </p>
            ) : (
              <div className="rounded-xl border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>{t('orders.columns.orderId')}</TableHead>
                      <TableHead>{t('orders.columns.date')}</TableHead>
                      <TableHead>{t('orders.columns.total')}</TableHead>
                      <TableHead>{t('orders.columns.fulfillment')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customerOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs font-medium">{order.id}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDate(order.createdAt, language, 'medium')}
                        </TableCell>
                        <TableCell className="font-medium tabular-nums">
                          {formatCurrency(order.total, currency, language)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={order.fulfillmentStatus} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
