import { useTranslate } from '@/context/I18nContext'
import { ROUTES } from '@/shared/routes'
import Brand from '@/components/Brand'
import LanguageSwitcher from '@/components/LanguageSwitcher'

export default function Footer() {
  const t = useTranslate()
  const links = [
    { href: ROUTES.MARKETING.HOME, label: 'lpNavHome' },
    { href: ROUTES.MARKETING.FEATURES, label: 'lpNavFeatures' },
    { href: ROUTES.MARKETING.PROCESS, label: 'lpFooterHow' },
    { href: ROUTES.MARKETING.FAQ, label: 'lpFooterQuestions' },
  ]

  return (
    <footer className="w-full border-t border-[var(--color-rule)] bg-[var(--color-paper)]">
      <div className="container flex flex-col gap-6 py-8 sm:py-10">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <Brand href={ROUTES.MARKETING.HOME} />

          <nav className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center text-[length:var(--text-sm)] font-medium text-[var(--color-ink-2)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--color-accent-deep)]"
              >
                {t(link.label)}
              </a>
            ))}
          </nav>

          <LanguageSwitcher />
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-[var(--color-rule)] pt-5 text-[length:var(--text-xs)] text-[var(--color-muted)] sm:flex-row sm:items-center">
          <p>{t('lpFooterTagline')}</p>
          <p>{t('lpFooterCopyright')}</p>
        </div>
      </div>
    </footer>
  )
}