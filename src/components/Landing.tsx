'use client'

import { ArrowRight, BadgeCheck, ClipboardList, MessagesSquare, ScanEye, Sparkles } from 'lucide-react'
import Brand from './Brand'
import LanguageSwitcher from './LanguageSwitcher'
import DemoLoginButton from './DemoLoginButton'
import { Link } from '@/shared/i18n'
import { useTranslate } from '@/context/I18nContext'

const FEATURES = [
  { icon: Sparkles, title: 'feature1Title', desc: 'feature1Desc' },
  { icon: ScanEye, title: 'feature2Title', desc: 'feature2Desc' },
  { icon: MessagesSquare, title: 'feature3Title', desc: 'feature3Desc' },
  { icon: BadgeCheck, title: 'feature4Title', desc: 'feature4Desc' },
] as const

export default function Landing({ authenticated = false }: { authenticated?: boolean }) {
  const t = useTranslate()

  return (
    <div className="min-h-[100dvh] bg-ink-50">
      <header className="sticky top-0 z-40 border-b border-ink-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Brand />
          <div className="flex items-center gap-2">
            <LanguageSwitcher className="hidden sm:inline-flex" />
            <Link href="/signin" className="btn-secondary hidden sm:inline-flex">{t('navSignIn')}</Link>
            <Link href="/signup" className="btn-primary">{t('navSignUp')}</Link>
          </div>
        </div>
      </header>

      <section className="hero-aurora">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <span className="section-kicker bg-white/10 text-primary-200 border-white/15">
            <Sparkles size={13} /> {t('landingBadge')}
          </span>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-6xl">
            {t('heroTitle')}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-stage-muted sm:text-lg">{t('heroSubtitle')}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <DemoLoginButton className="btn-primary w-full sm:w-auto" />
            {authenticated ? (
              <Link href="/workspace" className="btn-secondary w-full sm:w-auto">
                {t('heroCtaWorkspace')} <ArrowRight size={16} className="rtl:-scale-x-100" />
              </Link>
            ) : (
              <Link href="/signin" className="btn-secondary w-full sm:w-auto">
                {t('heroCtaSecondary')} <ArrowRight size={16} className="rtl:-scale-x-100" />
              </Link>
            )}
          </div>
          <p className="mt-4 text-xs text-stage-subtle">{t('heroNote')}</p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-5">
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-primary-200 bg-primary-50 text-primary-600">
                <Icon size={20} strokeWidth={1.7} />
              </span>
              <h3 className="text-base font-semibold text-ink-900">{t(title)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">{t(desc)}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-ink-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-xs text-ink-500 sm:flex-row sm:px-6">
          <span className="flex items-center gap-2"><ClipboardList size={14} /> {t('authFooterTagline')}</span>
          <LanguageSwitcher />
        </div>
      </footer>
    </div>
  )
}