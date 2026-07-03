import { Bell, User, Menu } from 'lucide-react'
import { useAuth } from '@/stores/auth'
import { useLocale } from '@/hooks/useLocale'
import { t } from '@/i18n'

interface TopbarProps {
  onMenuClick: () => void
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const { user } = useAuth()
  const { locale, setLocale } = useLocale()

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white px-4 sm:px-6 gap-3">
      {/* Hamburger — mobile only */}
      <button
        onClick={onMenuClick}
        className="lg:hidden rounded-lg p-2 hover:bg-gray-100 shrink-0"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5 text-gray-600" />
      </button>

      {/* Search — hidden on very small screens, visible from sm */}
      <div className="hidden sm:flex flex-1 max-w-xs">
        <div className="relative w-full">
          <input
            type="text"
            placeholder={t('common.search')}
            className="form-input pl-9"
          />
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8" strokeWidth="2" />
            <path d="m21 21-4.35-4.35" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-2 ml-auto">
        {/* Language toggle */}
        <button
          onClick={() => setLocale(locale === 'en' ? 'ne' : 'en')}
          className="hidden sm:flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
        >
          {locale === 'en' ? 'नेपाली' : 'English'}
        </button>

        {/* Notifications */}
        <button className="relative rounded-lg p-2 hover:bg-gray-100">
          <Bell className="h-5 w-5 text-gray-600" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger" />
        </button>

        {/* User avatar + name */}
        <div className="flex items-center gap-2">
          <p className="hidden md:block text-sm font-medium text-gray-900 max-w-[120px] truncate">
            {user?.name}
          </p>
          {user?.avatar_url ? (
            <img src={user.avatar_url} alt="" className="h-9 w-9 rounded-full object-cover shrink-0" />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white text-sm font-medium shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || <User className="h-5 w-5" />}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
