import { z } from 'zod'

export function createCustomerSchema(t, existingCustomers = [], editingCustomerId = null) {
  return z
    .object({
      name: z.string().trim().min(2, t('customers.validation.nameRequired')),
      email: z.string().trim().email(t('customers.validation.emailInvalid')),
      phone: z.string().trim().min(5, t('customers.validation.phoneRequired')),
      city: z.string().trim().min(2, t('customers.validation.cityRequired')),
      country: z.string().trim().min(2, t('customers.validation.countryRequired')),
      status: z.enum(['active', 'vip', 'inactive']),
    })
    .superRefine((data, ctx) => {
      const normalizedEmail = data.email.toLowerCase()
      const duplicate = existingCustomers.some(
        (c) => c.email.toLowerCase() === normalizedEmail && c.id !== editingCustomerId
      )
      if (duplicate) {
        ctx.addIssue({
          code: 'custom',
          path: ['email'],
          message: t('customers.validation.emailDuplicate'),
        })
      }
    })
}
