import { z } from 'zod'

export function createProductSchema(t, existingProducts = [], editingProductId = null) {
  return z
    .object({
      name: z.string().trim().min(2, t('products.validation.nameRequired')),
      sku: z.string().trim().min(3, t('products.validation.skuRequired')),
      description: z.string().trim().optional().default(''),
      categoryId: z.string().min(1, t('products.validation.categoryRequired')),
      price: z.coerce.number().positive(t('products.validation.pricePositive')),
      stock: z.coerce.number().int().min(0, t('products.validation.stockNonNegative')),
      reorderLevel: z.coerce.number().int().min(0, t('products.validation.reorderNonNegative')),
      status: z.enum(['active', 'draft', 'archived']),
      imageUrl: z.string().trim().optional().default(''),
    })
    .superRefine((data, ctx) => {
      const normalizedSku = data.sku.toLowerCase()
      const duplicate = existingProducts.some(
        (p) => p.sku.toLowerCase() === normalizedSku && p.id !== editingProductId
      )
      if (duplicate) {
        ctx.addIssue({
          code: 'custom',
          path: ['sku'],
          message: t('products.validation.skuDuplicate'),
        })
      }
    })
}
