'use client'

import { useState, useEffect } from 'react'
import { Menu, X } from 'lucide-react'
import { Link } from '@/shared/i18n'
import { ROUTES } from '@/shared/routes'
import Brand from '@/components/Brand'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import { useTranslate } from '@/context/I18nContext'

const navigationLinks = [
  { href: ROUTES.MARKETING.HOME, label: 'lpNavHome' },
  { href: ROUTES.MARKETING.FEATURES, label: 'lpNavFeatures' },
  { href: ROUTES.MARKETING.PROCESS, label: 'lpFooterHow' },
  { href: ROUTES.MARKETING.FAQ, label: 'lpFooterQuestions' },
] as const

export default function Navbar({ initialAuthenticated = false }: { initialAuthenticated?: boolean } = {}) {
  const t = useTranslate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [mobileMenuOpen])

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const closeOnDesktop = () => {
      if (query.matches) setMobileMenuOpen(false)
    }
    query.addEventListener('change', closeOnDesktop)
    return () => query.removeEventListener('change', closeOnDesktop)
  }, [])

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[var(--color-rule)] bg-[var(--color-paper)]/95 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between gap-4">
          <Brand href={ROUTES.MARKETING.HOME} />

          <nav aria-label={t('lpNavHome')} className="hidden items-center gap-1 lg:flex">
            {navigationLinks.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="inline-flex min-h-11 items-center rounded-[var(--radius-input)] px-3 text-[length:var(--text-sm)] font-medium text-[var(--color-ink-2)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-accent-deep)]"
              >
                {t(label)}
              </a>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <LanguageSwitcher />
            {initialAuthenticated ? (
              <Link href={ROUTES.APP.WORKSPACE} className="btn-primary">
                {t('lpNavDashboard')}
              </Link>
            ) : (
              <>
                <Link
                  href={ROUTES.APP.SIGNIN}
                  className="inline-flex min-h-11 items-center rounded-[var(--radius-input)] px-3 text-[length:var(--text-sm)] font-medium text-[var(--color-ink-2)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]"
                >
                  {t('lpNavSignIn')}
                </Link>
                <Link href={ROUTES.APP.SIGNUP} className="btn-primary">
                  {t('lpNavGetStarted')}
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-key-face)] text-[var(--color-ink)] shadow-[var(--shadow-card)] transition-colors duration-[var(--dur-micro)] hover:bg-[var(--color-paper-2)] lg:hidden"
            aria-label={mobileMenuOpen ? t('closeMenu') : t('lpNavToggleMenu')}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label={t('lpNavMobileNav')}
          className="mobile-menu-enter fixed inset-0 z-50 flex h-dvh flex-col justify-between overflow-y-auto overscroll-contain border-t border-[var(--color-rule)] bg-[var(--color-paper)] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-20 lg:hidden"
        >
          <div className="flex w-full flex-col divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
            {navigationLinks.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-12 items-center py-3 text-[length:var(--text-md)] font-medium text-[var(--color-ink)] hover:text-[var(--color-accent-deep)]"
              >
                {t(label)}
              </a>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3">
            <div className="flex justify-start pb-2">
              <LanguageSwitcher />
            </div>
            {initialAuthenticated ? (
              <Link
                href={ROUTES.APP.WORKSPACE}
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary w-full"
              >
                {t('lpNavDashboard')}
              </Link>
            ) : (
              <>
                <Link
                  href={ROUTES.APP.SIGNIN}
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-secondary w-full"
                >
                  {t('lpNavSignIn')}
                </Link>
                <Link
                  href={ROUTES.APP.SIGNUP}
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary w-full"
                >
                  {t('lpNavGetStarted')}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}