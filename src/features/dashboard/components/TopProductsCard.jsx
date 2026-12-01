import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/common/EmptyState'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useSettingsStore } from '@/store/useSettingsStore'
import { formatCurrency, formatNumber } from '@/utils/formatters'

export function TopProductsCard({ products }) {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)

  const maxRevenue = products[0]?.revenue || 1

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>{t('dashboard.topProducts')}</CardTitle>
        <CardDescription>{t('dashboard.topProductsDesc')}</CardDescription>
      </CardHeader>
      <CardContent>
        {products.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-3.5">
            {products.map((item, idx) => {
              const widthPct = Math.max(8, Math.round((item.revenue / maxRevenue) * 100))
              return (
                <div key={item.productId} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-secondary text-[11px] font-semibold text-muted-foreground">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{item.name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {item.sku} · {formatNumber(item.unitsSold, language)} {t('app.units')}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-semibold text-foreground tabular-nums">
                      {formatCurrency(item.revenue, currency, language)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary/80"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
