import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'

const STATUS_VARIANT_MAP = {
  active: 'success',
  in_stock: 'success',
  paid: 'success',
  delivered: 'success',
  addition: 'success',
  vip: 'purple',
  shipped: 'info',
  processing: 'warning',
  pending: 'warning',
  low_stock: 'warning',
  draft: 'secondary',
  adjustment: 'info',
  refunded: 'purple',
  inactive: 'secondary',
  archived: 'outline',
  out_of_stock: 'destructive',
  cancelled: 'destructive',
  failed: 'destructive',
  removal: 'destructive',
}

export function StatusBadge({ status, className }) {
  const { t } = useTranslation()
  const variant = STATUS_VARIANT_MAP[status] || 'secondary'
  return (
    <Badge variant={variant} className={className}>
      {t(`statuses.${status}`, { defaultValue: status })}
    </Badge>
  )
}
