import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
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
import { createCustomerSchema } from '@/features/customers/schemas/customerSchema'

export function CustomerFormDialog({
  open,
  onOpenChange,
  customer,
  existingCustomers,
  onSubmit,
}) {
  const { t } = useTranslation()
  const isEdit = Boolean(customer)

  const schema = useMemo(
    () => createCustomerSchema(t, existingCustomers, customer?.id ?? null),
    [t, existingCustomers, customer?.id]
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
      email: '',
      phone: '',
      city: '',
      country: '',
      status: 'active',
    },
  })

  useEffect(() => {
    if (!open) return
    if (customer) {
      reset({
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        city: customer.city,
        country: customer.country,
        status: customer.status,
      })
    } else {
      reset({
        name: '',
        email: '',
        phone: '',
        city: '',
        country: '',
        status: 'active',
      })
    }
  }, [open, customer, reset])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" closeLabel={t('app.close')}>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t('customers.editCustomer') : t('customers.addCustomer')}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="cust-name">{t('customers.form.name')}</Label>
              <Input
                id="cust-name"
                placeholder={t('customers.form.namePlaceholder')}
                {...register('name')}
              />
              {errors.name ? (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-email">{t('customers.form.email')}</Label>
              <Input
                id="cust-email"
                type="email"
                placeholder={t('customers.form.emailPlaceholder')}
                {...register('email')}
              />
              {errors.email ? (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-phone">{t('customers.form.phone')}</Label>
              <Input
                id="cust-phone"
                placeholder={t('customers.form.phonePlaceholder')}
                {...register('phone')}
              />
              {errors.phone ? (
                <p className="text-xs text-destructive">{errors.phone.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-city">{t('customers.form.city')}</Label>
              <Input
                id="cust-city"
                placeholder={t('customers.form.cityPlaceholder')}
                {...register('city')}
              />
              {errors.city ? (
                <p className="text-xs text-destructive">{errors.city.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-country">{t('customers.form.country')}</Label>
              <Input
                id="cust-country"
                placeholder={t('customers.form.countryPlaceholder')}
                {...register('country')}
              />
              {errors.country ? (
                <p className="text-xs text-destructive">{errors.country.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label>{t('customers.form.status')}</Label>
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
                      <SelectItem value="vip">{t('statuses.vip')}</SelectItem>
                      <SelectItem value="inactive">{t('statuses.inactive')}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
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
