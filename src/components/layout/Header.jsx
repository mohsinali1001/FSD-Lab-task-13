import {
  AlertTriangle,
  Bell,
  Boxes,
  Check,
  Globe,
  Menu,
  Moon,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Sun,
  Users,
} from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { NAV_ITEMS } from '@/components/layout/navItems'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { SUPPORTED_LANGUAGES } from '@/i18n'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { getInitials, getStockStatus } from '@/utils/formatters'

export function Header({ onOpenMobileNav }) {
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()

  const language = useSettingsStore((s) => s.language)
  const setLanguage = useSettingsStore((s) => s.setLanguage)
  const theme = useSettingsStore((s) => s.theme)
  const toggleTheme = useSettingsStore((s) => s.toggleTheme)
  const profile = useSettingsStore((s) => s.profile)

  const products = useDataStore((s) => s.products)
  const orders = useDataStore((s) => s.orders)
  const customers = useDataStore((s) => s.customers)
  const setModuleFilter = useDataStore((s) => s.setModuleFilter)

  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const searchContainerRef = useRef(null)

  const currentNav = NAV_ITEMS.find((item) => location.pathname.startsWith(item.path))
  const pageTitle = currentNav ? t(`navigation.${currentNav.key}`) : t('app.name')

  // Live operational alerts derived from shared data store
  const alerts = useMemo(() => {
    const lowStock = products.filter(
      (p) => getStockStatus(p.stock, p.reorderLevel) === 'low_stock'
    ).length
    const outOfStock = products.filter(
      (p) => getStockStatus(p.stock, p.reorderLevel) === 'out_of_stock'
    ).length
    const pendingOrders = orders.filter((o) => o.fulfillmentStatus === 'pending').length
    return {
      lowStock,
      outOfStock,
      pendingOrders,
      total: (lowStock > 0 ? 1 : 0) + (outOfStock > 0 ? 1 : 0) + (pendingOrders > 0 ? 1 : 0),
    }
  }, [products, orders])

  // Quick search matches across products, orders, and customers
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { products: [], orders: [], customers: [] }
    return {
      products: products
        .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
        .slice(0, 3),
      orders: orders
        .filter((o) => o.id.toLowerCase().includes(q))
        .slice(0, 3),
      customers: customers
        .filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q) ||
            c.city.toLowerCase().includes(q)
        )
        .slice(0, 3),
    }
  }, [query, products, orders, customers])

  const hasSearchResults =
    searchResults.products.length > 0 ||
    searchResults.orders.length > 0 ||
    searchResults.customers.length > 0

  const handleJump = (moduleName, path, term) => {
    setModuleFilter(moduleName, { search: term })
    setQuery('')
    setSearchOpen(false)
    navigate(path)
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <Button
          variant="ghost"
          size="icon-sm"
          className="lg:hidden"
          onClick={onOpenMobileNav}
          aria-label={t('navigation.openMenu')}
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="hidden sm:inline text-xs font-medium text-muted-foreground">
            {t('app.name')}
          </span>
          <span className="hidden sm:inline text-xs text-muted-foreground">/</span>
          <span className="truncate text-sm font-semibold text-foreground">{pageTitle}</span>
        </div>
      </div>

      {/* Global quick-jump search */}
      <div ref={searchContainerRef} className="relative hidden md:block w-full max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setSearchOpen(true)
          }}
          onFocus={() => setSearchOpen(true)}
          onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
          placeholder={t('header.globalSearchPlaceholder')}
          className="ps-9 bg-background/80 h-9 text-sm"
          aria-label={t('app.search')}
        />
        {searchOpen && query.trim().length > 0 ? (
          <div className="absolute top-full mt-1.5 w-full rounded-xl border border-border bg-popover p-2 shadow-xl z-50">
            {!hasSearchResults ? (
              <p className="px-2 py-3 text-center text-xs text-muted-foreground">
                {t('app.noResults')}
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {searchResults.products.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onMouseDown={() => handleJump('products', '/products', p.sku)}
                    className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-start text-xs hover:bg-secondary cursor-pointer"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Package className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="truncate font-medium">{p.name}</span>
                    </span>
                    <span className="ms-2 text-muted-foreground shrink-0">{p.sku}</span>
                  </button>
                ))}
                {searchResults.orders.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onMouseDown={() => handleJump('orders', '/orders', o.id)}
                    className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-start text-xs hover:bg-secondary cursor-pointer"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ShoppingCart className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                      <span className="font-medium">{o.id}</span>
                    </span>
                    <span className="ms-2 text-muted-foreground">
                      {t(`statuses.${o.fulfillmentStatus}`)}
                    </span>
                  </button>
                ))}
                {searchResults.customers.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onMouseDown={() => handleJump('customers', '/customers', c.name)}
                    className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-start text-xs hover:bg-secondary cursor-pointer"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Users className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      <span className="truncate font-medium">{c.name}</span>
                    </span>
                    <span className="ms-2 text-muted-foreground shrink-0">{c.city}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Right-aligned header controls */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Language selector */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-1.5 px-2.5" aria-label={t('header.language')}>
              <Globe className="h-4 w-4 text-muted-foreground" />
              <span className="hidden sm:inline text-xs font-medium uppercase">{language}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuLabel>{t('header.language')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {Object.values(SUPPORTED_LANGUAGES).map((lang) => (
              <DropdownMenuItem
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className="justify-between"
              >
                <span>{t(`languages.${lang.code}`)}</span>
                {language === lang.code ? <Check className="h-3.5 w-3.5 text-primary" /> : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? t('header.lightMode') : t('header.darkMode')}
          title={theme === 'dark' ? t('header.lightMode') : t('header.darkMode')}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-muted-foreground" />
          )}
        </Button>

        {/* Notifications dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="relative"
              aria-label={t('header.notifications')}
            >
              <Bell className="h-4 w-4 text-muted-foreground" />
              {alerts.total > 0 ? (
                <span className="absolute top-1 end-1 flex h-2 w-2 rounded-full bg-destructive" />
              ) : null}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>{t('header.notifications')}</span>
              {alerts.total > 0 ? (
                <Badge variant="secondary" className="text-[10px]">
                  {alerts.total}
                </Badge>
              ) : null}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {alerts.total === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                {t('header.noNotifications')}
              </div>
            ) : (
              <>
                {alerts.outOfStock > 0 ? (
                  <DropdownMenuItem
                    onClick={() => navigate('/inventory')}
                    className="flex items-start gap-2.5 py-2"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-medium">
                        {t('header.outOfStockAlertItem', { count: alerts.outOfStock })}
                      </p>
                      <p className="text-[11px] text-primary">{t('header.viewInventory')}</p>
                    </div>
                  </DropdownMenuItem>
                ) : null}
                {alerts.lowStock > 0 ? (
                  <DropdownMenuItem
                    onClick={() => navigate('/inventory')}
                    className="flex items-start gap-2.5 py-2"
                  >
                    <Boxes className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-medium">
                        {t('header.lowStockAlertItem', { count: alerts.lowStock })}
                      </p>
                      <p className="text-[11px] text-primary">{t('header.viewInventory')}</p>
                    </div>
                  </DropdownMenuItem>
                ) : null}
                {alerts.pendingOrders > 0 ? (
                  <DropdownMenuItem
                    onClick={() => navigate('/orders')}
                    className="flex items-start gap-2.5 py-2"
                  >
                    <ShoppingCart className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-medium">
                        {t('header.pendingOrdersAlertItem', { count: alerts.pendingOrders })}
                      </p>
                      <p className="text-[11px] text-primary">{t('header.viewOrders')}</p>
                    </div>
                  </DropdownMenuItem>
                ) : null}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Admin profile menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2 ps-1.5 pe-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                {getInitials(profile.name)}
              </div>
              <div className="hidden sm:flex flex-col items-start text-start leading-none">
                <span className="text-xs font-medium text-foreground">{profile.name}</span>
                <span className="text-[10px] text-muted-foreground">{profile.role}</span>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">{profile.name}</p>
              <p className="text-xs font-normal text-muted-foreground">{profile.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="px-2.5 py-1.5 text-[11px] text-muted-foreground">
              {t('header.demoEnvironment')}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate('/settings')}>
              <Settings className="h-4 w-4" />
              <span>{t('header.goToSettings')}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
