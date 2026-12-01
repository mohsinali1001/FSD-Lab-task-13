import { useTranslation } from 'react-i18next'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { EmptyState } from '@/components/common/EmptyState'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useSettingsStore } from '@/store/useSettingsStore'
import { formatCurrency } from '@/utils/formatters'

export function CategorySalesCard({ data }) {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)

  const nonZero = data.filter((d) => d.revenue > 0)
  const total = nonZero.reduce((sum, item) => sum + item.revenue, 0)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>{t('dashboard.salesByCategory')}</CardTitle>
        <CardDescription>{t('dashboard.salesByCategoryDesc')}</CardDescription>
      </CardHeader>
      <CardContent>
        {nonZero.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-4">
            <div className="h-[200px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZero}
                    dataKey="revenue"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {nonZero.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} stroke="var(--card)" strokeWidth={2} />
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
                    formatter={(val) => [formatCurrency(val, currency, language), t('dashboard.revenue')]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2">
              {nonZero.map((cat) => {
                const share = total > 0 ? Math.round((cat.revenue / total) * 100) : 0
                return (
                  <div key={cat.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="truncate font-medium text-foreground">{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="text-muted-foreground">{share}%</span>
                      <span className="font-semibold text-foreground">
                        {formatCurrency(cat.revenue, currency, language)}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
