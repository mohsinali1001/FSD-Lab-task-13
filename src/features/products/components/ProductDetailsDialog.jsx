import { Package } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { StatusBadge } from '@/components/common/StatusBadge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { CATEGORY_MAP } from '@/data/categories'
import { useSettingsStore } from '@/store/useSettingsStore'
import { formatCurrency, formatDate, formatNumber, getStockStatus } from '@/utils/formatters'

export function ProductDetailsDialog({ product, unitsSold = 0, open, onOpenChange }) {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)

  if (!product) return null

  const category = CATEGORY_MAP[product.categoryId]
  const stockStatus = getStockStatus(product.stock, product.reorderLevel)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" closeLabel={t('app.close')}>
        <DialogHeader>
          <DialogTitle>{t('products.productDetails')}</DialogTitle>
          <DialogDescription>{product.sku}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <Package className="h-7 w-7 text-muted-foreground" />
              )}
            </div>
            <div className="space-y-1.5 min-w-0">
              <h3 className="text-base font-semibold text-foreground">{product.name}</h3>
              <p className="text-xs text-muted-foreground">{category?.name || product.categoryId}</p>
              <div className="flex flex-wrap gap-1.5">
                <StatusBadge status={product.status} />
                <StatusBadge status={stockStatus} />
              </div>
            </div>
          </div>

          {product.description ? (
            <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
          ) : null}

          <Separator />

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">{t('products.columns.price')}</p>
              <p className="mt-1 font-semibold tabular-nums">
                {formatCurrency(product.price, currency, language)}
              </p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">{t('products.columns.stock')}</p>
              <p className="mt-1 font-semibold tabular-nums">
                {formatNumber(product.stock, language)} {t('app.units')}
              </p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">{t('products.details.reorderLevel')}</p>
              <p className="mt-1 font-semibold tabular-nums">
                {formatNumber(product.reorderLevel, language)} {t('app.units')}
              </p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">{t('products.details.unitsSold')}</p>
              <p className="mt-1 font-semibold tabular-nums">
                {formatNumber(unitsSold, language)} {t('app.units')}
              </p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">{t('products.details.inventoryValue')}</p>
              <p className="mt-1 font-semibold tabular-nums">
                {formatCurrency(product.price * product.stock, currency, language)}
              </p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">{t('products.details.createdAt')}</p>
              <p className="mt-1 font-semibold">
                {formatDate(product.createdAt, language, 'medium')}
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
