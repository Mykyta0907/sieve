import { NavLink, Outlet } from 'react-router-dom'
import { Icon, type IconName } from '../components/ui/icon.tsx'
import { Button } from '../components/ui/button.tsx'
import { IconButton } from '../components/ui/icon-button.tsx'
import { cx } from '../lib/cx'
import { t, tKey } from '../i18n'
import { openSignIn, selectPending, signOut, useAppState } from '../store/store'
import { toggleTheme, useTheme } from './theme'

function BrandMark() {
  return (
    <svg
      className="flex-none text-amber-500"
      width="26"
      height="26"
      viewBox="0 0 26 26"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3.5"
        y="3.5"
        width="19"
        height="12"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M3.5 9.5h19M9.8 3.5v12M16.2 3.5v12"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.5"
      />
      <circle cx="13" cy="21" r="2.4" fill="currentColor" />
    </svg>
  )
}

interface NavItem {
  to: string
  icon: IconName
  label: string
  count?: number
}

const CONN_DOT: Record<'connecting' | 'open' | 'closed', string> = {
  open: 'bg-green-500',
  connecting: 'bg-amber-500 motion-safe:animate-pulse',
  closed: 'bg-red-500',
}

export function AppShell() {
  const { connection, jobs, session } = useAppState()
  const theme = useTheme()

  const pending = selectPending(jobs).length

  const work: NavItem[] = [
    { to: '/', icon: 'inbox', label: t('nav.inbox'), count: pending || undefined },
    { to: '/resume', icon: 'file', label: t('nav.resume') },
    { to: '/insights', icon: 'chart', label: t('nav.insights') },
  ]
  const setup: NavItem[] = [
    { to: '/profile', icon: 'user', label: t('nav.profile') },
    { to: '/filters', icon: 'filter', label: t('nav.filters') },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[15rem_minmax(0,1fr)] min-h-svh">
      <a
        className="fixed top-2 left-2 z-50 px-4 py-2 bg-amber-500 text-amber-950 rounded-md font-semibold -translate-y-[160%] transition-transform duration-150 ease-out focus-visible:translate-y-0"
        href="#main"
      >
        {t('app.skipToContent')}
      </a>

      <aside className="sticky top-0 z-20 flex items-center gap-4 px-4 py-3 border-b border-gray-200 bg-white lg:h-svh lg:flex-col lg:items-stretch lg:gap-6 lg:border-b-0 lg:border-r lg:px-4 lg:py-5 dark:bg-neutral-900 dark:border-neutral-800">
        <div className="flex items-center gap-3 px-2">
          <BrandMark />
          <span>
            <span className="block text-base font-semibold tracking-tight leading-tight">
              {t('app.name')}
            </span>
            <span className="hidden lg:block text-xs text-gray-400 leading-tight dark:text-neutral-500">
              {t('app.tagline')}
            </span>
          </span>
        </div>

        <nav
          className="flex flex-row items-center gap-2 overflow-x-auto [scrollbar-width:none] lg:flex-1 lg:min-h-0 lg:flex-col lg:items-stretch lg:gap-5 lg:overflow-visible"
          aria-label={t('app.name')}
        >
          <NavGroup heading={t('nav.section.work')} items={work} />
          <NavGroup heading={t('nav.section.setup')} items={setup} />
        </nav>

        <div className="flex flex-row items-center gap-2 ml-auto pt-0 border-t-0 lg:ml-0 lg:flex-col lg:items-stretch lg:gap-3 lg:pt-4 lg:border-t lg:border-gray-200 dark:lg:border-neutral-800">
          {session ? (
            <p
              className="flex items-center gap-2 px-2 text-xs text-gray-500 dark:text-neutral-400"
              title={tKey(`conn.${connection}Hint`)}
            >
              <span className={cx('size-[7px] rounded-full flex-none', CONN_DOT[connection])} />
              <span className="hidden lg:inline">{tKey(`conn.${connection}`)}</span>
            </p>
          ) : null}
          <div className="flex items-center gap-2 justify-between px-2">
            <span className="hidden lg:inline text-xs text-gray-400 dark:text-neutral-500">
              {theme === 'dark' ? 'Dark' : 'Light'}
            </span>
            <IconButton
              icon={theme === 'dark' ? 'sun' : 'moon'}
              label={theme === 'dark' ? t('nav.theme.toLight') : t('nav.theme.toDark')}
              onClick={toggleTheme}
            />
          </div>
          {session ? (
            <div className="flex items-center gap-2 justify-between px-2">
              <span
                className="hidden lg:inline min-w-0 truncate text-xs text-gray-400 dark:text-neutral-500"
                title={t('auth.signedInAs', { email: session.user.email })}
              >
                {session.user.name ?? session.user.email}
              </span>
              <IconButton icon="logout" label={t('auth.signOut')} onClick={signOut} />
            </div>
          ) : (
            <Button variant="secondary" size="sm" icon="user" onClick={openSignIn}>
              {t('auth.signIn')}
            </Button>
          )}
        </div>
      </aside>

      <main className="min-w-0 px-3 py-5 pb-10 sm:px-5 sm:py-6 lg:px-8 lg:py-8 lg:pb-16" id="main">
        <div className="max-w-5xl mx-auto flex flex-col gap-6">
          <Outlet />
        </div>
      </main>

    </div>
  )
}

function NavGroup({ heading, items }: { heading: string; items: NavItem[] }) {
  return (
    <div className="flex flex-row gap-1 lg:flex-col">
      <h2 className="hidden lg:block px-2 pb-1 text-xs font-medium text-gray-400 dark:text-neutral-500">
        {heading}
      </h2>
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className="group flex items-center gap-3 px-3 lg:px-2 py-2 rounded-md text-gray-500 text-sm font-medium no-underline whitespace-nowrap transition-colors duration-150 ease-out hover:bg-gray-100 hover:text-gray-900 aria-[current=page]:bg-gray-100 aria-[current=page]:text-gray-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 dark:aria-[current=page]:bg-neutral-800 dark:aria-[current=page]:text-neutral-100"
        >
          <Icon
            name={item.icon}
            className="flex-none text-gray-400 transition-colors duration-150 ease-out group-hover:text-gray-600 group-aria-[current=page]:text-amber-500 dark:text-neutral-500 dark:group-hover:text-neutral-400 dark:group-aria-[current=page]:text-amber-400"
            size={18}
          />
          <span className="hidden sm:inline">{item.label}</span>
          {item.count ? (
            <span className="ml-auto text-xs tabular-nums text-gray-400 bg-gray-100 rounded-full px-2 min-w-[1.375rem] text-center dark:bg-neutral-800 dark:text-neutral-500">
              {item.count}
            </span>
          ) : null}
        </NavLink>
      ))}
    </div>
  )
}
