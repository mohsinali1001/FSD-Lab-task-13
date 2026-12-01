import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { PageLoader } from '@/components/common/PageLoader'
import { AdminLayout } from '@/layouts/AdminLayout'

const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage'))
const ProductsPage = lazy(() => import('@/features/products/pages/ProductsPage'))
const OrdersPage = lazy(() => import('@/features/orders/pages/OrdersPage'))
const CustomersPage = lazy(() => import('@/features/customers/pages/CustomersPage'))
const InventoryPage = lazy(() => import('@/features/inventory/pages/InventoryPage'))
const AnalyticsPage = lazy(() => import('@/features/analytics/pages/AnalyticsPage'))
const ImportExportPage = lazy(() => import('@/features/import-export/pages/ImportExportPage'))
const SettingsPage = lazy(() => import('@/features/settings/pages/SettingsPage'))

function withSuspense(Component) {
  return (
    <Suspense fallback={<PageLoader />}>
      <Component />
    </Suspense>
  )
}

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={withSuspense(DashboardPage)} />
        <Route path="/products" element={withSuspense(ProductsPage)} />
        <Route path="/orders" element={withSuspense(OrdersPage)} />
        <Route path="/customers" element={withSuspense(CustomersPage)} />
        <Route path="/inventory" element={withSuspense(InventoryPage)} />
        <Route path="/analytics" element={withSuspense(AnalyticsPage)} />
        <Route path="/data-tools" element={withSuspense(ImportExportPage)} />
        <Route path="/settings" element={withSuspense(SettingsPage)} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  )
}
