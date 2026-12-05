'use client'

import { useState } from 'react'
import NavLink from './NavLink'
import { ChevronRight, LogOut, Menu, X } from 'lucide-react'
import { useTranslate, useLocaleRouter } from '@/context/I18nContext'
import { createClient } from '@/lib/supabase/client'
import Brand from './Brand'
import LanguageSwitcher from './LanguageSwitcher'

export default function AppShell({
  children,
  email,
  jobTitle,
}: {
  children: React.ReactNode
  email?: string | null
  jobTitle?: string | null
}) {
  const t = useTranslate()
  const router = useLocaleRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [signOutError, setSignOutError] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const signOut = async () => {
    setSigningOut(true)
    setSignOutError(false)
    const supabase = createClient()
    const { error } = await supabase.auth.signOut()
    setSigningOut(false)
    if (!error) {
      setMobileMenuOpen(false)
      router.push('/signin')
      router.refresh()
    } else {
      setSignOutError(true)
    }
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-input)] border px-3 text-xs font-medium outline-none transition-[background-color,color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] ${
      isActive
        ? 'border-[var(--color-accent-edge)] bg-[var(--color-accent)] text-[var(--color-accent-ink)] shadow-[var(--shadow-key-accent)]'
        : 'border-transparent text-[var(--color-graphite-muted)] hover:border-[var(--color-graphite-2)] hover:bg-[var(--color-graphite-2)] hover:text-[var(--color-graphite-ink)]'
    }`

  const initial = email?.[0]?.toUpperCase() ?? 'B'

  return (
    <div className="dashboard-stage dashboard-theme flex min-h-[100dvh] w-full flex-col bg-[var(--color-paper-2)] text-[var(--color-ink)]">
      <a
        href="#workspace-content"
        className="sr-only z-[60] rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] px-3 py-2 text-sm font-medium text-[var(--color-ink)] focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t('skipToContent')}
      </a>

      <header className="sticky top-0 z-40 flex h-16 w-full shrink-0 items-center justify-between gap-3 border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite)] px-4 text-[var(--color-graphite-ink)] sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex w-full items-center justify-between gap-2.5 md:hidden">
            <div className="flex min-w-0 items-center gap-2.5">
              <Brand light compact href="/workspace" />
              <span aria-hidden="true" className="h-6 w-px shrink-0 bg-[var(--color-graphite-2)]" />
              <NavLink href="/workspace" className={navLinkClass}>
                {t('navWorkspace')}
              </NavLink>
              {jobTitle && (
                <>
                  <ChevronRight
                    size={14}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="hidden shrink-0 text-[var(--color-graphite-muted)] rtl:rotate-180 sm:block"
                  />
                  <span className="hidden max-w-32 truncate text-xs text-[var(--color-graphite-muted)] sm:inline-block">
                    {jobTitle}
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              aria-label={t('openNavigationMenu')}
              aria-expanded={mobileMenuOpen}
              aria-controls="workspace-mobile-menu"
              onClick={() => setMobileMenuOpen(true)}
              className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] text-[var(--color-graphite-ink)] outline-none transition-[background-color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--color-graphite-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
            >
              <Menu size={19} strokeWidth={1.8} />
            </button>
          </div>

          <div className="hidden min-w-0 items-center gap-3 md:flex">
            <Brand light href="/workspace" />
            <span aria-hidden="true" className="h-6 w-px shrink-0 bg-[var(--color-graphite-2)]" />
            <NavLink href="/workspace" className={navLinkClass}>
              {t('navWorkspace')}
            </NavLink>
            {jobTitle && (
              <div className="flex min-w-0 items-center gap-2">
                <span aria-hidden="true" className="h-5 w-px shrink-0 bg-[var(--color-graphite-2)]" />
                <ChevronRight
                  size={14}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="shrink-0 text-[var(--color-graphite-muted)] rtl:rotate-180"
                />
                <span className="max-w-xs truncate text-xs font-medium text-[var(--color-graphite-muted)]">
                  {jobTitle}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="hidden shrink-0 items-center gap-3 md:flex">
          <LanguageSwitcher variant="dark" />
          {email && (
            <div className="flex min-h-11 items-center gap-2 rounded-[var(--radius-input)] border border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] px-2.5 py-1.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-graphite)] text-xs font-semibold text-[var(--color-graphite-ink)]">
                {initial}
              </span>
              <span className="max-w-40 truncate text-xs font-medium text-[var(--color-graphite-ink)]">{email}</span>
            </div>
          )}
          <button
            type="button"
            disabled={signingOut}
            aria-busy={signingOut || undefined}
            onClick={signOut}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-input)] border border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] px-3 text-xs font-medium text-[var(--color-graphite-ink)] outline-none transition-[background-color,color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut size={15} strokeWidth={1.7} className="shrink-0 rtl:-scale-x-100" />
            {signingOut ? t('loading') : t('signOut')}
          </button>
          {signOutError && (
            <p role="alert" className="text-xs text-[var(--color-error-wash)]">
              {t('errorGeneric')}
            </p>
          )}
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[var(--color-graphite)]/80 backdrop-blur-sm md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            id="workspace-mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t('workspaceNavigation')}
            className="mobile-menu-enter flex h-full w-80 max-w-[90vw] flex-col border-e border-[var(--color-graphite-2)] bg-[var(--color-graphite)] p-4 text-[var(--color-graphite-ink)] shadow-[var(--shadow-card)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-4">
              <Brand light href="/workspace" />
              <button
                type="button"
                aria-label={t('closeMenu')}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] text-[var(--color-graphite-muted)] outline-none transition-[background-color,color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--color-graphite-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
              >
                <X size={20} strokeWidth={1.7} />
              </button>
            </div>

            <nav aria-label={t('workspaceNavigation')} className="border-t border-[var(--color-graphite-2)] py-3">
              <NavLink
                href="/workspace"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-11 w-full items-center justify-start gap-2 rounded-[var(--radius-input)] border px-3 text-sm font-medium outline-none transition-[background-color,color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] ${
                    isActive
                      ? 'border-[var(--color-accent-edge)] bg-[var(--color-accent)] text-[var(--color-accent-ink)] shadow-[var(--shadow-key-accent)]'
                      : 'border-transparent text-[var(--color-graphite-muted)] hover:border-[var(--color-graphite-2)] hover:bg-[var(--color-graphite-2)] hover:text-[var(--color-graphite-ink)]'
                  }`
                }
              >
                {t('navWorkspace')}
              </NavLink>
            </nav>

            <div className="mt-2 border-t border-[var(--color-graphite-2)] pt-4">
              <p className="mb-2 text-xs font-medium text-[var(--color-graphite-muted)]">{t('switchLanguage')}</p>
              <LanguageSwitcher variant="dark" />
            </div>

            {email && (
              <div className="mt-4 flex min-h-11 items-center gap-2.5 rounded-[var(--radius-input)] border border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-graphite)] text-xs font-semibold text-[var(--color-graphite-ink)]">
                  {initial}
                </span>
                <span className="min-w-0 truncate text-xs font-medium text-[var(--color-graphite-ink)]">{email}</span>
              </div>
            )}

            <button
              type="button"
              disabled={signingOut}
              aria-busy={signingOut || undefined}
              onClick={signOut}
              className="mt-3 flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-[var(--radius-input)] border border-[var(--color-graphite-2)] bg-[var(--color-graphite)] px-3 text-xs font-medium text-[var(--color-graphite-muted)] outline-none transition-[background-color,color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--color-graphite-muted)] hover:text-[var(--color-graphite-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut size={15} strokeWidth={1.7} className="shrink-0 rtl:-scale-x-100" />
              {signingOut ? t('loading') : t('signOut')}
            </button>
            {signOutError && (
              <p role="alert" className="mt-2 text-xs text-[var(--color-error-wash)]">
                {t('errorGeneric')}
              </p>
            )}
          </div>
        </div>
      )}

      <main id="workspace-content" className="dashboard-main min-h-0 flex-1 bg-[var(--color-paper-2)]">
        {children}
      </main>
    </div>
  )
}