'use client'

import { ArrowRight, BadgeCheck, ClipboardList, MessagesSquare, ScanEye } from 'lucide-react'
import Brand from './Brand'
import LanguageSwitcher from './LanguageSwitcher'
import DemoLoginButton from './DemoLoginButton'
import { Link } from '@/shared/i18n'
import { useTranslate } from '@/context/I18nContext'

const FEATURES = [
  { icon: MessagesSquare, title: 'feature1Title', desc: 'feature1Desc' },
  { icon: ScanEye, title: 'feature2Title', desc: 'feature2Desc' },
  { icon: ClipboardList, title: 'feature3Title', desc: 'feature3Desc' },
  { icon: BadgeCheck, title: 'feature4Title', desc: 'feature4Desc' },
] as const

export default function Landing({ authenticated = false }: { authenticated?: boolean }) {
  const t = useTranslate()

  return (
    <div className="min-h-[100dvh] bg-[var(--color-paper)] text-[var(--color-ink)]">
      <header className="sticky top-0 z-40 border-b border-[var(--color-rule)] bg-[var(--color-paper)]/95 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between gap-4">
          <Brand />
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher className="hidden sm:inline-flex" />
            <Link href="/signin" className="btn-secondary hidden sm:inline-flex">{t('navSignIn')}</Link>
            <Link href="/signup" className="btn-primary">{t('navSignUp')}</Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="cobalt-cell-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="container relative z-10 py-14 sm:py-20">
          <h1 className="max-w-[24ch] font-[family-name:var(--font-display)] text-[length:var(--text-display-s)] font-semibold leading-[1.08] tracking-[var(--tracking-display)] rtl:tracking-normal text-[var(--color-ink)]">
            {t('heroTitle')}
          </h1>
          <p className="mt-4 max-w-[52ch] text-[length:var(--text-md)] leading-[1.6] text-[var(--color-ink-2)] sm:text-[length:var(--text-lead)]">
            {t('lpHeroSubtitle')}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <DemoLoginButton className="btn-primary w-full sm:w-auto" />
            {authenticated ? (
              <Link href="/workspace" className="btn-secondary w-full sm:w-auto">
                {t('heroCtaWorkspace')} <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden="true" />
              </Link>
            ) : (
              <Link href="/signin" className="btn-secondary w-full sm:w-auto">
                {t('heroCtaSecondary')} <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden="true" />
              </Link>
            )}
          </div>
          <p className="mt-3 text-[length:var(--text-xs)] text-[var(--color-muted)]">{t('heroNote')}</p>
        </div>
      </section>

      <section className="container py-12 sm:py-16">
        <div className="panel-cut grid grid-cols-1 overflow-hidden sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, desc }, idx) => (
            <div
              key={title}
              className={`flex flex-col gap-3 border-b border-[var(--color-rule)] p-5 ${
                idx === 3 ? 'border-b-0' : ''
              } ${idx >= 2 ? 'sm:border-b-0' : ''} lg:border-b-0 ${
                idx % 2 === 0 ? 'sm:border-e' : ''
              } ${idx < 3 ? 'lg:border-e' : ''}`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-accent-deep)]">
                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-[length:var(--text-md)] font-medium leading-[1.3] text-[var(--color-ink)]">
                {t(title)}
              </h3>
              <p className="text-[length:var(--text-sm)] leading-[1.6] text-[var(--color-ink-2)]">{t(desc)}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="container flex flex-col items-start justify-between gap-3 py-6 text-[length:var(--text-xs)] text-[var(--color-muted)] sm:flex-row sm:items-center">
          <span>{t('authFooterTagline')}</span>
          <LanguageSwitcher />
        </div>
      </footer>
    </div>
  )
}