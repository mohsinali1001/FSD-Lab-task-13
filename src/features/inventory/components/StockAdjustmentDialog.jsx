import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

function StockAdjustmentForm({ product, onClose, onAdjust }) {
  const { t } = useTranslation()
  const [operation, setOperation] = useState('add')
  const [quantity, setQuantity] = useState('10')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  const qtyNum = Number(quantity)
  const isValidNum = Number.isInteger(qtyNum) && qtyNum > 0
  const previewResult = isValidNum
    ? operation === 'remove'
      ? Math.max(0, product.stock - qtyNum)
      : product.stock + qtyNum
    : product.stock

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!isValidNum) {
      setError(t('inventory.dialog.invalidQuantity'))
      return
    }
    if (operation === 'remove' && qtyNum > product.stock) {
      setError(t('inventory.dialog.insufficientStock', { stock: product.stock }))
      return
    }
    if (reason.trim().length < 2) {
      setError(t('inventory.dialog.reasonRequired'))
      return
    }

    onAdjust({
      productId: product.id,
      operation,
      quantity: qtyNum,
      reason: reason.trim(),
    })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label>{t('inventory.dialog.operation')}</Label>
        <Select value={operation} onValueChange={setOperation}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="add">{t('inventory.dialog.add')}</SelectItem>
            <SelectItem value="remove">{t('inventory.dialog.remove')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="adj-qty">{t('inventory.dialog.quantity')}</Label>
        <Input
          id="adj-qty"
          type="number"
          min="1"
          step="1"
          value={quantity}
          onChange={(e) => {
            setQuantity(e.target.value)
            setError('')
          }}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="adj-reason">{t('inventory.dialog.reason')}</Label>
        <Textarea
          id="adj-reason"
          value={reason}
          onChange={(e) => {
            setReason(e.target.value)
            setError('')
          }}
          placeholder={t('inventory.dialog.reasonPlaceholder')}
        />
      </div>

      <div className="rounded-lg bg-secondary/60 px-3 py-2 text-xs font-medium text-foreground">
        {t('inventory.dialog.previewResult', { result: previewResult })}
      </div>

      {error ? <p className="text-xs text-destructive">{error}</p> : null}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          {t('app.cancel')}
        </Button>
        <Button type="submit">{t('app.save')}</Button>
      </DialogFooter>
    </form>
  )
}

export function StockAdjustmentDialog({ product, open, onOpenChange, onAdjust }) {
  const { t } = useTranslation()

  if (!product) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" closeLabel={t('app.close')}>
        <DialogHeader>
          <DialogTitle>{t('inventory.dialog.title', { name: product.name })}</DialogTitle>
          <DialogDescription>
            {t('inventory.dialog.subtitle', {
              stock: product.stock,
              threshold: product.reorderLevel,
            })}
          </DialogDescription>
        </DialogHeader>

        <StockAdjustmentForm
          key={`${product.id}-${open}`}
          product={product}
          onClose={() => onOpenChange(false)}
          onAdjust={onAdjust}
        />
      </DialogContent>
    </Dialog>
  )
}
