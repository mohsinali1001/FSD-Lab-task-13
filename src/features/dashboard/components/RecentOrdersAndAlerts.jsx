import { AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { formatCurrency, formatDate, getStockStatus } from '@/utils/formatters'

export function RecentOrdersAndAlerts({ recentOrders, lowStockProducts, outOfStockProducts }) {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)
  const customers = useDataStore((s) => s.customers)

  const customerMap = useMemo(
    () => Object.fromEntries(customers.map((c) => [c.id, c])),
    [customers]
  )

  const alertProducts = useMemo(
    () => [...outOfStockProducts, ...lowStockProducts].slice(0, 6),
    [outOfStockProducts, lowStockProducts]
  )

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {/* Recent orders */}
      <Card className="lg:col-span-2">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <div>
            <CardTitle>{t('dashboard.recentOrders')}</CardTitle>
            <CardDescription>{t('dashboard.recentOrdersDesc')}</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/orders" className="gap-1">
              <span>{t('dashboard.viewAllOrders')}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {recentOrders.length === 0 ? (
            <div className="p-5 pt-0">
              <EmptyState />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>{t('orders.columns.orderId')}</TableHead>
                  <TableHead>{t('orders.columns.customer')}</TableHead>
                  <TableHead>{t('orders.columns.date')}</TableHead>
                  <TableHead>{t('orders.columns.total')}</TableHead>
                  <TableHead>{t('orders.columns.fulfillment')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium text-foreground">{order.id}</TableCell>
                    <TableCell>{customerMap[order.customerId]?.name || t('app.unknown')}</TableCell>
                    <TableCell className="text-muted-foreground">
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
          )}
        </CardContent>
      </Card>

      {/* Inventory alerts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <div>
            <CardTitle>{t('dashboard.inventoryAlerts')}</CardTitle>
            <CardDescription>{t('dashboard.inventoryAlertsDesc')}</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/inventory" className="gap-1">
              <span>{t('dashboard.manageInventory')}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {alertProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-8 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-500 mb-2" />
              <p className="text-xs text-muted-foreground">{t('dashboard.allStockHealthy')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {alertProducts.map((product) => {
                const status = getStockStatus(product.stock, product.reorderLevel)
                return (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border p-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AlertTriangle
                        className={
                          status === 'out_of_stock'
                            ? 'h-4 w-4 shrink-0 text-destructive'
                            : 'h-4 w-4 shrink-0 text-amber-500'
                        }
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-foreground">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {product.sku} · {product.stock} / {product.reorderLevel}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={status} className="shrink-0" />
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
