import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, ClipboardList, Wrench, Settings,
  ChevronLeft, LogOut, Languages, X,
} from 'lucide-react'
import { t } from '@/i18n'
import { useAuth } from '@/stores/auth'
import { useLocale } from '@/hooks/useLocale'
import { cn } from '@/lib/utils'
import mmplogo from '@/assets/mmplogo.jpeg'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
  mobileOpen: boolean
  onMobileClose: () => void
}

export function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  const { logout } = useAuth()
  const { locale, setLocale } = useLocale()

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'nav.dashboard' },
    { to: '/material-requests', icon: ClipboardList, label: 'nav.materialRequests' },
    { to: '/repair-orders', icon: Wrench, label: 'nav.repairOrders' },
    { to: '/settings', icon: Settings, label: 'nav.settings' },
  ]

  const sidebarContent = (isMobile = false) => (
    <>
      {/* Header */}
      <div
        className={cn(
          'flex h-16 items-center border-b px-4',
          isMobile || !collapsed ? 'justify-between' : 'justify-center',
        )}
      >
        {(isMobile || !collapsed) && (
          <div className="flex items-center gap-2">
            <img src={mmplogo} alt="MMP" className="h-9 w-9 rounded-lg object-cover shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 leading-tight truncate">MMP</p>
              <p className="text-[10px] text-muted leading-tight truncate">{t('app.name')}</p>
            </div>
          </div>
        )}
        {isMobile ? (
          <button onClick={onMobileClose} className="rounded p-1 hover:bg-gray-100 ml-auto">
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button onClick={onToggle} className="rounded p-1 hover:bg-gray-100">
            <ChevronLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 p-2 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={isMobile ? onMobileClose : undefined}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                !isMobile && collapsed && 'justify-center px-2',
              )
            }
            title={t(item.label)}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {(isMobile || !collapsed) && <span>{t(item.label)}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t p-2 space-y-1">
        <button
          onClick={() => setLocale(locale === 'en' ? 'ne' : 'en')}
          className={cn(
            'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors',
            !isMobile && collapsed && 'justify-center',
          )}
        >
          <Languages className="h-5 w-5 shrink-0" />
          {(isMobile || !collapsed) && <span>{locale === 'en' ? 'नेपाली' : 'English'}</span>}
        </button>

        <button
          onClick={() => { if (isMobile) onMobileClose(); logout() }}
          className={cn(
            'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors',
            !isMobile && collapsed && 'justify-center',
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {(isMobile || !collapsed) && <span>{t('nav.logout')}</span>}
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden lg:flex fixed left-0 top-0 z-40 h-screen flex-col border-r border-gray-200 bg-white transition-all duration-300',
          collapsed ? 'w-16' : 'w-64',
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile drawer */}
      <aside
        className={cn(
          'lg:hidden fixed left-0 top-0 z-40 h-screen w-72 flex flex-col border-r border-gray-200 bg-white transition-transform duration-300',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {sidebarContent(true)}
      </aside>
    </>
  )
}
