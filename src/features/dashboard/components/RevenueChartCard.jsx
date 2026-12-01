import { useTranslation } from 'react-i18next'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState } from '@/components/common/EmptyState'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useSettingsStore } from '@/store/useSettingsStore'
import { formatCompactCurrency, formatCurrency } from '@/utils/formatters'

export function RevenueChartCard({
  data,
  granularity,
  onGranularityChange,
  showPreviousPeriod = true,
}) {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)

  return (
    <Card className="lg:col-span-2">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-3">
        <div>
          <CardTitle>{t('dashboard.revenueAnalytics')}</CardTitle>
          <CardDescription>{t('dashboard.revenueAnalyticsDesc')}</CardDescription>
        </div>
        <Tabs value={granularity} onValueChange={onGranularityChange}>
          <TabsList>
            <TabsTrigger value="daily">{t('dashboard.granularity.daily')}</TabsTrigger>
            <TabsTrigger value="weekly">{t('dashboard.granularity.weekly')}</TabsTrigger>
            <TabsTrigger value="monthly">{t('dashboard.granularity.monthly')}</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="h-[300px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactCurrency(v, currency, language)}
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={64}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    borderColor: 'var(--border)',
                    borderRadius: '0.75rem',
                    color: 'var(--foreground)',
                    fontSize: '12px',
                  }}
                  formatter={(value, name) => [
                    formatCurrency(value, currency, language),
                    name === 'revenue'
                      ? t('dashboard.currentPeriod')
                      : t('dashboard.previousPeriod'),
                  ]}
                />
                <Legend
                  formatter={(value) =>
                    value === 'revenue'
                      ? t('dashboard.currentPeriod')
                      : t('dashboard.previousPeriod')
                  }
                />
                {showPreviousPeriod ? (
                  <Area
                    type="monotone"
                    dataKey="previousRevenue"
                    stroke="#94a3b8"
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    fill="none"
                  />
                ) : null}
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2563eb"
                  strokeWidth={2.25}
                  fill="url(#revGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
