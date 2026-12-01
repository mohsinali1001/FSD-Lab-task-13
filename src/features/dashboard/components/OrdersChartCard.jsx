import { useTranslation } from 'react-i18next'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState } from '@/components/common/EmptyState'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const STATUS_BAR_COLORS = {
  pending: 'bg-amber-500',
  processing: 'bg-sky-500',
  shipped: 'bg-indigo-500',
  delivered: 'bg-emerald-500',
  cancelled: 'bg-rose-500',
}

export function OrdersChartCard({ seriesData, statusBreakdown }) {
  const { t } = useTranslation()
  const totalStatusOrders = statusBreakdown.reduce((acc, s) => acc + s.count, 0)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>{t('dashboard.ordersOverview')}</CardTitle>
        <CardDescription>{t('dashboard.ordersOverviewDesc')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {seriesData.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="h-[175px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={seriesData} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    borderColor: 'var(--border)',
                    borderRadius: '0.75rem',
                    color: 'var(--foreground)',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [value, t('dashboard.orders')]}
                />
                <Bar dataKey="orders" fill="#0d9488" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="space-y-2.5 border-t border-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t('dashboard.ordersByStatus')}
          </p>
          <div className="space-y-2">
            {statusBreakdown.map((item) => {
              const pct = totalStatusOrders > 0 ? Math.round((item.count / totalStatusOrders) * 100) : 0
              return (
                <div key={item.status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">
                      {t(`statuses.${item.status}`)}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className={`h-full rounded-full ${STATUS_BAR_COLORS[item.status] || 'bg-primary'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
