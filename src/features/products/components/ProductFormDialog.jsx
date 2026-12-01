import { zodResolver } from '@hookform/resolvers/zod'
import { Package } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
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
import { createProductSchema } from '@/features/products/schemas/productSchema'

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  categories,
  existingProducts,
  onSubmit,
}) {
  const { t } = useTranslation()
  const isEdit = Boolean(product)

  const schema = useMemo(
    () => createProductSchema(t, existingProducts, product?.id ?? null),
    [t, existingProducts, product?.id]
  )

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      sku: '',
      description: '',
      categoryId: categories[0]?.id || '',
      price: '',
      stock: 0,
      reorderLevel: 10,
      status: 'active',
      imageUrl: '',
    },
  })

  useEffect(() => {
    if (!open) return
    if (product) {
      reset({
        name: product.name,
        sku: product.sku,
        description: product.description || '',
        categoryId: product.categoryId,
        price: product.price,
        stock: product.stock,
        reorderLevel: product.reorderLevel,
        status: product.status,
        imageUrl: product.imageUrl || '',
      })
    } else {
      reset({
        name: '',
        sku: '',
        description: '',
        categoryId: categories[0]?.id || '',
        price: '',
        stock: 0,
        reorderLevel: 10,
        status: 'active',
        imageUrl: '',
      })
    }
  }, [open, product, categories, reset])

  const imageUrlPreview = useWatch({ control, name: 'imageUrl' })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl" closeLabel={t('app.close')}>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t('products.editProduct') : t('products.addProduct')}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="prod-name">{t('products.form.name')}</Label>
              <Input
                id="prod-name"
                placeholder={t('products.form.namePlaceholder')}
                {...register('name')}
              />
              {errors.name ? (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-sku">{t('products.form.sku')}</Label>
              <Input
                id="prod-sku"
                placeholder={t('products.form.skuPlaceholder')}
                {...register('sku')}
              />
              {errors.sku ? (
                <p className="text-xs text-destructive">{errors.sku.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label>{t('products.form.category')}</Label>
              <Controller
                name="categoryId"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('products.form.selectCategory')} />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.categoryId ? (
                <p className="text-xs text-destructive">{errors.categoryId.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-price">{t('products.form.price')}</Label>
              <Input
                id="prod-price"
                type="number"
                step="0.01"
                min="0"
                {...register('price')}
              />
              {errors.price ? (
                <p className="text-xs text-destructive">{errors.price.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label>{t('products.form.status')}</Label>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">{t('statuses.active')}</SelectItem>
                      <SelectItem value="draft">{t('statuses.draft')}</SelectItem>
                      <SelectItem value="archived">{t('statuses.archived')}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-stock">{t('products.form.stock')}</Label>
              <Input id="prod-stock" type="number" min="0" {...register('stock')} />
              {errors.stock ? (
                <p className="text-xs text-destructive">{errors.stock.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-reorder">{t('products.form.reorderLevel')}</Label>
              <Input id="prod-reorder" type="number" min="0" {...register('reorderLevel')} />
              {errors.reorderLevel ? (
                <p className="text-xs text-destructive">{errors.reorderLevel.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="prod-image">{t('products.form.imageUrl')}</Label>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary">
                  {imageUrlPreview ? (
                    <img
                      src={imageUrlPreview}
                      alt=""
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  ) : (
                    <Package className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <Input
                  id="prod-image"
                  placeholder={t('products.form.imageUrlPlaceholder')}
                  {...register('imageUrl')}
                />
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="prod-desc">{t('products.form.description')}</Label>
              <Textarea
                id="prod-desc"
                placeholder={t('products.form.descriptionPlaceholder')}
                {...register('description')}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('app.cancel')}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {t('app.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
