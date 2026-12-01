import {
  BarChart3,
  Boxes,
  FileSpreadsheet,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingCart,
  Users,
} from 'lucide-react'

export const NAV_ITEMS = [
  { key: 'dashboard', path: '/dashboard', icon: LayoutDashboard },
  { key: 'products', path: '/products', icon: Package },
  { key: 'orders', path: '/orders', icon: ShoppingCart },
  { key: 'customers', path: '/customers', icon: Users },
  { key: 'inventory', path: '/inventory', icon: Boxes },
  { key: 'analytics', path: '/analytics', icon: BarChart3 },
  { key: 'dataTools', path: '/data-tools', icon: FileSpreadsheet },
  { key: 'settings', path: '/settings', icon: Settings },
]
