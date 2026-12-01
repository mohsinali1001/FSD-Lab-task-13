import { DollarSign, Download, FileText, ShoppingCart, TrendingUp, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { GeographicMapCard } from '@/features/analytics/components/GeographicMapCard'
import { KpiCard } from '@/features/dashboard/components/KpiCard'
import { useDashboardMetrics } from '@/features/dashboard/hooks/useDashboardMetrics'
import {
  computeCustomerAcquisitionSeries,
  computeGeographicDistribution,
  filterOrdersByRange,
} from '@/services/analyticsService'
import { exportRowsToCsv, exportSalesPdfReport } from '@/services/exportService'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { formatCompactCurrency, formatCurrency } from '@/utils/formatters'

export default function AnalyticsPage() {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)
  const adminName = useSettingsStore((s) => s.profile.name)

  const customers = useDataStore((s) => s.customers)
  const orders = useDataStore((s) => s.orders)

  const [dateRange, setDateRange] = useState('1y')
  const granularity = dateRange === '1y' || dateRange === 'all' ? 'monthly' : dateRange === '90d' ? 'weekly' : 'daily'

  const { metrics } = useDashboardMetrics(dateRange, granularity)

  const rangedOrders = useMemo(() => filterOrdersByRange(orders, dateRange), [orders, dateRange])

  const geographicRegions = useMemo(
    () => computeGeographicDistribution(customers, rangedOrders),
    [customers, rangedOrders]
  )

  const customerAcquisition = useMemo(
    () => computeCustomerAcquisitionSeries(customers),
    [customers]
  )

  const handleExportPdf = () => {
    const filename = exportSalesPdfReport({
      metrics,
      currency,
      dateRange,
      adminName,
    })
    toast.success(t('dataTools.toasts.exportSuccess', { filename }))
  }

  const handleExportSummaryCsv = () => {
    const rows = metrics.categorySales.map((c) => ({
      Category: c.name,
      UnitsSold: c.units,
      Revenue: c.revenue,
    }))
    const filename = exportRowsToCsv(rows, `shopsphere-analytics-${dateRange}`)
    toast.success(t('dataTools.toasts.exportSuccess', { filename }))
  }

  const nonZeroCategories = metrics.categorySales.filter((c) => c.revenue > 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('analytics.title')}
        description={t('analytics.description')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-[165px] bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">{t('dateRanges.7d')}</SelectItem>
                <SelectItem value="30d">{t('dateRanges.30d')}</SelectItem>
                <SelectItem value="90d">{t('dateRanges.90d')}</SelectItem>
                <SelectItem value="1y">{t('dateRanges.1y')}</SelectItem>
                <SelectItem value="all">{t('dateRanges.all')}</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={handleExportSummaryCsv}>
              <Download className="h-4 w-4" />
              <span>{t('analytics.exportCsv')}</span>
            </Button>

            <Button onClick={handleExportPdf}>
              <FileText className="h-4 w-4" />
              <span>{t('analytics.exportPdf')}</span>
            </Button>
          </div>
        }
      />

      {/* Analytics KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title={t('analytics.kpis.revenue')}
          value={metrics.kpis.totalRevenue}
          isCurrency
          changePercent={metrics.kpis.revenueChange}
          icon={DollarSign}
          accentClass="bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400"
        />
        <KpiCard
          title={t('analytics.kpis.orders')}
          value={metrics.kpis.totalOrders}
          changePercent={metrics.kpis.ordersChange}
          icon={ShoppingCart}
          accentClass="bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400"
        />
        <KpiCard
          title={t('analytics.kpis.aov')}
          value={metrics.kpis.avgOrderValue}
          isCurrency
          subtitle={`${metrics.kpis.fulfillmentRate}% ${t('dashboard.fulfillmentRate')}`}
          icon={TrendingUp}
          accentClass="bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
        />
        <KpiCard
          title={t('analytics.kpis.newCustomers')}
          value={metrics.kpis.activeCustomers}
          changePercent={metrics.kpis.customersChange}
          icon={Users}
          accentClass="bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400"
        />
      </div>

      {/* Revenue + AOV Composed Chart & Order Volume Trend */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>{t('analytics.charts.revenueTrend')}</CardTitle>
            <CardDescription>{t('analytics.charts.revenueTrendDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            {metrics.revenueSeries.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="h-[290px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={metrics.revenueSeries}
                    margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="left"
                      tickFormatter={(v) => formatCompactCurrency(v, currency, language)}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={60}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tickFormatter={(v) => formatCompactCurrency(v, currency, language)}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={56}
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
                          ? t('dashboard.revenue')
                          : t('dashboard.avgOrderValue'),
                      ]}
                    />
                    <Legend
                      formatter={(val) =>
                        val === 'revenue'
                          ? t('dashboard.revenue')
                          : t('dashboard.avgOrderValue')
                      }
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="revenue"
                      fill="#2563eb"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={28}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="aov"
                      stroke="#d97706"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>{t('analytics.charts.customerAcquisition')}</CardTitle>
            <CardDescription>{t('analytics.charts.customerAcquisitionDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            {customerAcquisition.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="h-[290px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={customerAcquisition}
                    margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="custGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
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
                    />
                    <Area
                      type="monotone"
                      dataKey="cumulative"
                      name={t('dashboard.totalCustomers')}
                      stroke="#6366f1"
                      strokeWidth={2.2}
                      fill="url(#custGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Category Performance & Top Products Horizontal Bar */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>{t('analytics.charts.salesByCategory')}</CardTitle>
            <CardDescription>{t('analytics.charts.salesByCategoryDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            {nonZeroCategories.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="h-[280px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={nonZeroCategories}
                      dataKey="revenue"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={92}
                      paddingAngle={2}
                    >
                      {nonZeroCategories.map((entry) => (
                        <Cell
                          key={entry.id}
                          fill={entry.color}
                          stroke="var(--card)"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--card)',
                        borderColor: 'var(--border)',
                        borderRadius: '0.75rem',
                        color: 'var(--foreground)',
                        fontSize: '12px',
                      }}
                      formatter={(val) => [
                        formatCurrency(val, currency, language),
                        t('dashboard.revenue'),
                      ]}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>{t('analytics.charts.topProducts')}</CardTitle>
            <CardDescription>{t('analytics.charts.topProductsDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            {metrics.topProducts.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="h-[280px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={metrics.topProducts}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                    <XAxis
                      type="number"
                      tickFormatter={(v) => formatCompactCurrency(v, currency, language)}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="sku"
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={78}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--card)',
                        borderColor: 'var(--border)',
                        borderRadius: '0.75rem',
                        color: 'var(--foreground)',
                        fontSize: '12px',
                      }}
                      formatter={(value) => [
                        formatCurrency(value, currency, language),
                        t('dashboard.revenue'),
                      ]}
                      labelFormatter={(label) => {
                        const found = metrics.topProducts.find((p) => p.sku === label)
                        return found ? `${found.name} (${label})` : label
                      }}
                    />
                    <Bar dataKey="revenue" fill="#0d9488" radius={[0, 4, 4, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Geographic Map */}
      <div className="grid gap-4 lg:grid-cols-2">
        <GeographicMapCard regions={geographicRegions} />
      </div>
    </div>
  )
}
