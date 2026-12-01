import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import * as CountUpNs from 'react-countup'
import { useTranslation } from 'react-i18next'

const CountUp =
  typeof CountUpNs.default === 'function'
    ? CountUpNs.default
    : typeof CountUpNs.default?.default === 'function'
      ? CountUpNs.default.default
      : CountUpNs
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { useSettingsStore } from '@/store/useSettingsStore'

export function KpiCard({
  title,
  value,
  isCurrency = false,
  changePercent,
  subtitle,
  icon: Icon,
  accentClass = 'bg-primary/10 text-primary',
}) {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const isPositive = (changePercent ?? 0) >= 0

  const currencyPrefix = isCurrency ? (currency === 'PKR' ? 'Rs ' : '$') : ''

  return (
    <Card className="transition-shadow hover:shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-medium text-muted-foreground truncate">{title}</p>
            <div className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
              <CountUp
                end={Number(value) || 0}
                duration={0.8}
                separator=","
                decimals={isCurrency && currency === 'USD' ? 2 : 0}
                prefix={currencyPrefix}
                preserveValue
              />
            </div>
          </div>
          {Icon ? (
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                accentClass
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
          ) : null}
        </div>

        <div className="mt-3 flex items-center gap-2 text-xs">
          {changePercent !== undefined && changePercent !== null ? (
            <>
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-medium',
                  isPositive
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                )}
              >
                {isPositive ? (
                  <ArrowUpRight className="h-3.5 w-3.5" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5" />
                )}
                {Math.abs(changePercent)}%
              </span>
              <span className="text-muted-foreground truncate">
                {t('dashboard.vsPreviousPeriod')}
              </span>
            </>
          ) : (
            <span className="text-muted-foreground truncate">{subtitle}</span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
