import { Clock, CreditCard, MapPin, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { StatusBadge } from '@/components/common/StatusBadge'
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  SheetContent,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
import { formatCurrency, formatDate } from '@/utils/formatters'

const FULFILLMENT_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
const PAYMENT_OPTIONS = ['paid', 'pending', 'refunded', 'failed']

export function OrderDetailsSheet({ order, customer, open, onOpenChange, onUpdateStatus }) {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)

  if (!order) return null

  const handleFulfillmentChange = (nextStatus) => {
    onUpdateStatus(order.id, nextStatus, order.paymentStatus)
    toast.success(
      t('orders.toasts.statusUpdated', {
        id: order.id,
        status: t(`statuses.${nextStatus}`),
      })
    )
  }

  const handlePaymentChange = (nextPayment) => {
    onUpdateStatus(order.id, order.fulfillmentStatus, nextPayment)
    toast.success(
      t('orders.toasts.statusUpdated', {
        id: order.id,
        status: t(`statuses.${nextPayment}`),
      })
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetContent className="p-6 space-y-6" closeLabel={t('app.close')}>
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle>{t('orders.details.title', { id: order.id })}</DialogTitle>
            <StatusBadge status={order.fulfillmentStatus} />
            <StatusBadge status={order.paymentStatus} />
          </div>
          <DialogDescription>
            {t('orders.details.subtitle', {
              date: formatDate(order.createdAt, language, 'datetime'),
            })}
          </DialogDescription>
        </DialogHeader>

        {/* Status controls */}
        <div className="grid gap-4 rounded-xl border border-border bg-secondary/40 p-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              {t('orders.details.fulfillmentStatus')}
            </Label>
            <Select value={order.fulfillmentStatus} onValueChange={handleFulfillmentChange}>
              <SelectTrigger className="bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FULFILLMENT_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {t(`statuses.${status}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              {t('orders.details.paymentStatus')}
            </Label>
            <Select value={order.paymentStatus} onValueChange={handlePaymentChange}>
              <SelectTrigger className="bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {t(`statuses.${status}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Customer & Shipping */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <User className="h-3.5 w-3.5" />
              <span>{t('orders.details.customerInfo')}</span>
            </div>
            <p className="text-sm font-semibold text-foreground">
              {customer?.name || t('app.unknown')}
            </p>
            {customer ? (
              <div className="space-y-0.5 text-xs text-muted-foreground">
                <p>{customer.email}</p>
                <p>{customer.phone}</p>
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-border p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              <span>{t('orders.details.shippingAddress')}</span>
            </div>
            <p className="text-sm text-foreground">{order.shippingAddress}</p>
            <div className="flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
              <CreditCard className="h-3.5 w-3.5" />
              <span>
                {t('orders.details.paymentMethod')}:{' '}
                {t(`orders.paymentMethods.${order.paymentMethod}`)}
              </span>
            </div>
          </div>
        </div>

        {/* Line items */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-foreground">
            {t('orders.details.lineItems')}
          </h4>
          <div className="rounded-xl border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>{t('orders.details.product')}</TableHead>
                  <TableHead>{t('orders.details.qty')}</TableHead>
                  <TableHead>{t('orders.details.unitPrice')}</TableHead>
                  <TableHead>{t('orders.details.lineTotal')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item, idx) => (
                  <TableRow key={`${item.productId}-${idx}`}>
                    <TableCell>
                      <p className="font-medium text-foreground text-xs sm:text-sm">
                        {item.productName}
                      </p>
                      <p className="text-[11px] text-muted-foreground font-mono">{item.sku}</p>
                    </TableCell>
                    <TableCell className="tabular-nums">{item.quantity}</TableCell>
                    <TableCell className="tabular-nums">
                      {formatCurrency(item.unitPrice, currency, language)}
                    </TableCell>
                    <TableCell className="font-medium tabular-nums">
                      {formatCurrency(item.quantity * item.unitPrice, currency, language)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Totals */}
        <div className="rounded-xl border border-border bg-secondary/30 p-4 space-y-2 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>{t('orders.details.subtotal')}</span>
            <span className="tabular-nums">
              {formatCurrency(order.subtotal, currency, language)}
            </span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>{t('orders.details.discount')}</span>
            <span className="tabular-nums">
              -{formatCurrency(order.discount, currency, language)}
            </span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>{t('orders.details.tax')}</span>
            <span className="tabular-nums">{formatCurrency(order.tax, currency, language)}</span>
          </div>
          <Separator />
          <div className="flex justify-between text-base font-semibold text-foreground">
            <span>{t('orders.details.grandTotal')}</span>
            <span className="tabular-nums">{formatCurrency(order.total, currency, language)}</span>
          </div>
        </div>

        {/* Status timeline */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>{t('orders.details.timeline')}</span>
          </div>
          <div className="space-y-3 border-s-2 border-border ps-4 ms-2">
            {order.statusHistory.map((entry, idx) => (
              <div key={`${entry.status}-${idx}`} className="relative space-y-0.5">
                <span className="absolute -start-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-card" />
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={entry.status} />
                  <span className="text-xs text-muted-foreground">
                    {formatDate(entry.timestamp, language, 'datetime')}
                  </span>
                </div>
                {entry.note ? <p className="text-xs text-muted-foreground">{entry.note}</p> : null}
              </div>
            ))}
          </div>
        </div>
      </SheetContent>
    </Dialog>
  )
}
