import { PanelLeftClose, PanelLeftOpen, ShoppingBag, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '@/components/layout/navItems'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useSettingsStore } from '@/store/useSettingsStore'

function SidebarNavLink({ item, collapsed, onNavigate }) {
  const { t } = useTranslation()
  const Icon = item.icon
  const label = t(`navigation.${item.key}`)

  const linkEl = (
    <NavLink
      to={item.path}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
          collapsed && 'justify-center px-2',
          isActive
            ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-2xs'
            : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
        )
      }
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed ? <span className="truncate">{label}</span> : null}
    </NavLink>
  )

  if (!collapsed) return linkEl

  return (
    <Tooltip>
      <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

export function Sidebar({ mobileOpen, onCloseMobile }) {
  const { t } = useTranslation()
  const collapsed = useSettingsStore((s) => s.sidebarCollapsed)
  const toggleSidebar = useSettingsStore((s) => s.toggleSidebar)

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div
        className={cn(
          'flex h-16 items-center border-b border-sidebar-border px-4',
          !isMobile && collapsed ? 'justify-center px-2' : 'justify-between'
        )}
      >
        <NavLink
          to="/dashboard"
          onClick={isMobile ? onCloseMobile : undefined}
          className="flex items-center gap-2.5 overflow-hidden"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <ShoppingBag className="h-4.5 w-4.5" />
          </div>
          {isMobile || !collapsed ? (
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-bold tracking-tight text-foreground">
                {t('app.name')}
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">
                {t('app.subtitle')}
              </span>
            </div>
          ) : null}
        </NavLink>

        {isMobile ? (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onCloseMobile}
            aria-label={t('app.close')}
          >
            <X className="h-4 w-4" />
          </Button>
        ) : null}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {NAV_ITEMS.map((item) => (
          <SidebarNavLink
            key={item.key}
            item={item}
            collapsed={!isMobile && collapsed}
            onNavigate={isMobile ? onCloseMobile : undefined}
          />
        ))}
      </nav>

      {!isMobile ? (
        <div className="border-t border-sidebar-border p-3">
          {!collapsed ? (
            <div className="mb-2.5 rounded-lg bg-secondary/70 px-3 py-2 text-[11px] text-muted-foreground">
              {t('app.demoBadge')}
            </div>
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className={cn('w-full', collapsed ? 'justify-center px-0' : 'justify-start')}
            aria-label={
              collapsed ? t('navigation.expandSidebar') : t('navigation.collapseSidebar')
            }
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4 rtl:rotate-180" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4 rtl:rotate-180" />
                <span>{t('navigation.collapseSidebar')}</span>
              </>
            )}
          </Button>
        </div>
      ) : null}
    </div>
  )

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col lg:shrink-0 border-e border-sidebar-border transition-[width] duration-200',
          collapsed ? 'w-[70px]' : 'w-64'
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 start-0 z-50 w-72 max-w-[85vw] border-e border-sidebar-border shadow-2xl">
            {sidebarContent(true)}
          </aside>
        </div>
      ) : null}
    </>
  )
}
