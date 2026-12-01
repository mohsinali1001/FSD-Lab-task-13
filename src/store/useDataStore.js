import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CATEGORIES } from '@/data/categories'
import { INITIAL_CUSTOMERS } from '@/data/customers'
import { INITIAL_INVENTORY_MOVEMENTS } from '@/data/inventory'
import { INITIAL_ORDERS } from '@/data/orders'
import { INITIAL_PRODUCTS } from '@/data/products'

const DEFAULT_FILTERS = {
  products: { search: '', categoryId: 'all', stockStatus: 'all', status: 'all' },
  orders: { search: '', dateRange: 'all', paymentStatus: 'all', fulfillmentStatus: 'all' },
  customers: { search: '', status: 'all', country: 'all' },
}

export const useDataStore = create(
  persist(
    (set, get) => ({
      categories: CATEGORIES,
      products: INITIAL_PRODUCTS,
      customers: INITIAL_CUSTOMERS,
      orders: INITIAL_ORDERS,
      inventoryMovements: INITIAL_INVENTORY_MOVEMENTS,
      filters: DEFAULT_FILTERS,

      setModuleFilter: (moduleName, patch) =>
        set((state) => ({
          filters: {
            ...state.filters,
            [moduleName]: { ...state.filters[moduleName], ...patch },
          },
        })),

      resetModuleFilter: (moduleName) =>
        set((state) => ({
          filters: {
            ...state.filters,
            [moduleName]: { ...DEFAULT_FILTERS[moduleName] },
          },
        })),

      // Product CRUD
      addProduct: (productInput) => {
        const products = get().products
        const nextNum =
          products.reduce((max, p) => {
            const match = /^PROD-(\d+)$/.exec(p.id)
            return match ? Math.max(max, Number(match[1])) : max
          }, 0) + 1
        const newProduct = {
          ...productInput,
          id: `PROD-${String(nextNum).padStart(3, '0')}`,
          price: Number(productInput.price),
          stock: Number(productInput.stock),
          reorderLevel: Number(productInput.reorderLevel),
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ products: [newProduct, ...state.products] }))
        return newProduct
      },

      updateProduct: (id, updates) => {
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id
              ? {
                  ...p,
                  ...updates,
                  price: updates.price !== undefined ? Number(updates.price) : p.price,
                  stock: updates.stock !== undefined ? Number(updates.stock) : p.stock,
                  reorderLevel:
                    updates.reorderLevel !== undefined
                      ? Number(updates.reorderLevel)
                      : p.reorderLevel,
                }
              : p
          ),
        }))
      },

      deleteProduct: (id) => {
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        }))
      },

      bulkUpdateProductStatus: (ids, status) => {
        const idSet = new Set(ids)
        set((state) => ({
          products: state.products.map((p) => (idSet.has(p.id) ? { ...p, status } : p)),
        }))
      },

      bulkDeleteProducts: (ids) => {
        const idSet = new Set(ids)
        set((state) => ({
          products: state.products.filter((p) => !idSet.has(p.id)),
        }))
      },

      importProducts: (records, duplicatePolicy = 'skip') => {
        const existing = [...get().products]
        const skuIndex = new Map(existing.map((p, idx) => [p.sku.toLowerCase(), idx]))
        let maxNum = existing.reduce((max, p) => {
          const match = /^PROD-(\d+)$/.exec(p.id)
          return match ? Math.max(max, Number(match[1])) : max
        }, 0)

        let imported = 0
        let updated = 0
        let skipped = 0

        for (const rec of records) {
          const key = rec.sku.toLowerCase()
          if (skuIndex.has(key)) {
            if (duplicatePolicy === 'overwrite') {
              const idx = skuIndex.get(key)
              existing[idx] = { ...existing[idx], ...rec }
              updated += 1
            } else {
              skipped += 1
            }
          } else {
            maxNum += 1
            const created = {
              id: `PROD-${String(maxNum).padStart(3, '0')}`,
              imageUrl: '',
              createdAt: new Date().toISOString(),
              ...rec,
            }
            existing.unshift(created)
            skuIndex.set(key, 0)
            imported += 1
          }
        }

        set({ products: existing })
        return { imported, updated, skipped }
      },

      // Order management
      updateOrderStatus: (orderId, fulfillmentStatus, paymentStatus) => {
        set((state) => ({
          orders: state.orders.map((order) => {
            if (order.id !== orderId) return order
            const nextHistory =
              fulfillmentStatus && fulfillmentStatus !== order.fulfillmentStatus
                ? [
                    ...order.statusHistory,
                    {
                      status: fulfillmentStatus,
                      timestamp: new Date().toISOString(),
                      note: 'Updated locally in Admin Console',
                    },
                  ]
                : order.statusHistory
            return {
              ...order,
              fulfillmentStatus: fulfillmentStatus || order.fulfillmentStatus,
              paymentStatus: paymentStatus || order.paymentStatus,
              statusHistory: nextHistory,
            }
          }),
        }))
      },

      // Customer CRUD
      addCustomer: (customerInput) => {
        const customers = get().customers
        const nextNum =
          customers.reduce((max, c) => {
            const match = /^CUST-(\d+)$/.exec(c.id)
            return match ? Math.max(max, Number(match[1])) : max
          }, 0) + 1
        const newCustomer = {
          ...customerInput,
          id: `CUST-${String(nextNum).padStart(3, '0')}`,
          lat: customerInput.lat ?? 31.5204,
          lng: customerInput.lng ?? 74.3587,
          joinedAt: new Date().toISOString(),
        }
        set((state) => ({ customers: [newCustomer, ...state.customers] }))
        return newCustomer
      },

      updateCustomer: (id, updates) => {
        set((state) => ({
          customers: state.customers.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        }))
      },

      deleteCustomer: (id) => {
        set((state) => ({
          customers: state.customers.filter((c) => c.id !== id),
        }))
      },

      importCustomers: (records, duplicatePolicy = 'skip') => {
        const existing = [...get().customers]
        const emailIndex = new Map(existing.map((c, idx) => [c.email.toLowerCase(), idx]))
        let maxNum = existing.reduce((max, c) => {
          const match = /^CUST-(\d+)$/.exec(c.id)
          return match ? Math.max(max, Number(match[1])) : max
        }, 0)

        let imported = 0
        let updated = 0
        let skipped = 0

        for (const rec of records) {
          const key = rec.email.toLowerCase()
          if (emailIndex.has(key)) {
            if (duplicatePolicy === 'overwrite') {
              const idx = emailIndex.get(key)
              existing[idx] = { ...existing[idx], ...rec }
              updated += 1
            } else {
              skipped += 1
            }
          } else {
            maxNum += 1
            const created = {
              id: `CUST-${String(maxNum).padStart(3, '0')}`,
              lat: 31.5204,
              lng: 74.3587,
              joinedAt: new Date().toISOString(),
              ...rec,
            }
            existing.unshift(created)
            emailIndex.set(key, 0)
            imported += 1
          }
        }

        set({ customers: existing })
        return { imported, updated, skipped }
      },

      // Inventory stock adjustment
      adjustInventory: ({ productId, operation, quantity, reason }) => {
        const qty = Math.abs(Number(quantity) || 0)
        if (qty <= 0) return null

        const products = get().products
        const target = products.find((p) => p.id === productId)
        if (!target) return null

        const delta = operation === 'remove' ? -qty : qty
        const resultingStock = Math.max(0, target.stock + delta)
        const actualDelta = resultingStock - target.stock

        const movements = get().inventoryMovements
        const nextNum =
          movements.reduce((max, m) => {
            const match = /^MOV-(\d+)$/.exec(m.id)
            return match ? Math.max(max, Number(match[1])) : max
          }, 0) + 1

        const newMovement = {
          id: `MOV-${String(nextNum).padStart(3, '0')}`,
          productId,
          type: operation === 'remove' ? 'removal' : 'addition',
          quantity: actualDelta,
          reason: reason.trim(),
          createdAt: new Date().toISOString(),
          resultingStock,
        }

        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId ? { ...p, stock: resultingStock } : p
          ),
          inventoryMovements: [newMovement, ...state.inventoryMovements],
        }))

        return { resultingStock, movement: newMovement }
      },

      resetAllData: () =>
        set({
          categories: CATEGORIES,
          products: INITIAL_PRODUCTS,
          customers: INITIAL_CUSTOMERS,
          orders: INITIAL_ORDERS,
          inventoryMovements: INITIAL_INVENTORY_MOVEMENTS,
          filters: DEFAULT_FILTERS,
        }),
    }),
    {
      name: 'shopsphere-data',
      partialize: (state) => ({
        products: state.products,
        customers: state.customers,
        orders: state.orders,
        inventoryMovements: state.inventoryMovements,
      }),
    }
  )
)
