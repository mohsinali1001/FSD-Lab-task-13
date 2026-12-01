import { DollarSign, Package, ShoppingCart, TrendingUp, Truck, Users } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CategorySalesCard } from '@/features/dashboard/components/CategorySalesCard'
import { KpiCard } from '@/features/dashboard/components/KpiCard'
import { OrdersChartCard } from '@/features/dashboard/components/OrdersChartCard'
import { RecentOrdersAndAlerts } from '@/features/dashboard/components/RecentOrdersAndAlerts'
import { RevenueChartCard } from '@/features/dashboard/components/RevenueChartCard'
import { TopProductsCard } from '@/features/dashboard/components/TopProductsCard'
import { useDashboardMetrics } from '@/features/dashboard/hooks/useDashboardMetrics'
import { useSettingsStore } from '@/store/useSettingsStore'
import { formatCurrency, formatNumber } from '@/utils/formatters'

export default function DashboardPage() {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)

  const [dateRange, setDateRange] = useState('30d')
  const [granularity, setGranularity] = useState('daily')

  const { metrics } = useDashboardMetrics(dateRange, granularity)
  const { kpis } = metrics

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('dashboard.title')}
        description={t('dashboard.description')}
        actions={
          <Select
            value={dateRange}
            onValueChange={(val) => {
              setDateRange(val)
              if (val === '1y' || val === 'all') {
                setGranularity('monthly')
              } else if (val === '90d') {
                setGranularity('weekly')
              } else {
                setGranularity('daily')
              }
            }}
          >
            <SelectTrigger className="w-[175px] bg-card">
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
        }
      />

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title={t('dashboard.totalRevenue')}
          value={kpis.totalRevenue}
          isCurrency
          changePercent={kpis.revenueChange}
          icon={DollarSign}
          accentClass="bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400"
        />
        <KpiCard
          title={t('dashboard.totalOrders')}
          value={kpis.totalOrders}
          changePercent={kpis.ordersChange}
          icon={ShoppingCart}
          accentClass="bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400"
        />
        <KpiCard
          title={t('dashboard.totalCustomers')}
          value={kpis.totalCustomers}
          changePercent={kpis.customersChange}
          icon={Users}
          accentClass="bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400"
        />
        <KpiCard
          title={t('dashboard.totalProducts')}
          value={kpis.totalProducts}
          subtitle={t('dashboard.activeCatalogDesc', { active: kpis.activeProducts })}
          icon={Package}
          accentClass="bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
        />
      </div>

      {/* Compact Sales Summary strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">{t('dashboard.avgOrderValue')}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums">
                {formatCurrency(kpis.avgOrderValue, currency, language)}
              </p>
            </div>
            <TrendingUp className="h-5 w-5 text-primary/80" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">{t('dashboard.fulfillmentRate')}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums">{kpis.fulfillmentRate}%</p>
            </div>
            <Truck className="h-5 w-5 text-emerald-500" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">{t('dashboard.unitsSoldTotal')}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums">
                {formatNumber(kpis.unitsSoldTotal, language)}
              </p>
            </div>
            <Package className="h-5 w-5 text-indigo-500" />
          </CardContent>
        </Card>
      </div>

      {/* Revenue + Orders Overview */}
      <div className="grid gap-4 lg:grid-cols-3">
        <RevenueChartCard
          data={metrics.revenueSeries}
          granularity={granularity}
          onGranularityChange={setGranularity}
          showPreviousPeriod={dateRange !== 'all'}
        />
        <OrdersChartCard
          seriesData={metrics.revenueSeries}
          statusBreakdown={metrics.orderStatusBreakdown}
        />
      </div>

      {/* Category Sales + Top Products */}
      <div className="grid gap-4 lg:grid-cols-2">
        <CategorySalesCard data={metrics.categorySales} />
        <TopProductsCard products={metrics.topProducts} />
      </div>

      {/* Recent Orders + Inventory Alerts */}
      <RecentOrdersAndAlerts
        recentOrders={metrics.recentOrders}
        lowStockProducts={metrics.lowStockProducts}
        outOfStockProducts={metrics.outOfStockProducts}
      />
    </div>
  )
}
