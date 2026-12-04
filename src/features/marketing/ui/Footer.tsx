import { useTranslate } from '@/context/I18nContext'
import { Link } from '@/shared/i18n'
import { ROUTES } from '@/shared/routes'
import Brand from '@/components/Brand'
import LanguageSwitcher from '@/components/LanguageSwitcher'

export default function Footer() {
  const t = useTranslate()
  const links = [
    { href: ROUTES.MARKETING.PROCESS, label: 'lpFooterHow' },
    { href: ROUTES.MARKETING.FAQ, label: 'lpFooterQuestions' },
    { href: ROUTES.MARKETING.HOME, label: 'lpNavHome' },
    { href: ROUTES.MARKETING.FEATURES, label: 'lpNavFeatures' },
    { href: ROUTES.MARKETING.PRICING, label: 'lpNavPricing' },
  ]
  return (
    <footer className="relative w-full bg-cosmic-deep text-stage-muted py-16 px-4 sm:px-6 lg:px-8 border-t border-white/5 flex flex-col items-center text-center">
      <div className="max-w-4xl mx-auto flex flex-col items-center">
        <div className="relative p-[1.5px] rounded-xl overflow-hidden mb-8">
          <span className="absolute inset-[-100%] border-gradient" />
          <div className="relative z-10 bg-cosmic-card rounded-xl flex items-center justify-center px-4 py-2">
            <Brand light href={ROUTES.MARKETING.HOME} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center px-4 py-2 rounded-full bg-cosmic-card border border-white/5 text-xs text-stage-muted hover:text-white hover:border-white/20 transition-all"
            >{t(link.label)}</Link>
          ))}
          <LanguageSwitcher className="border-white/15 bg-white/5" />
        </div>

        <div className="space-y-1.5 text-xs text-stage-subtle">
          <p>{t('lpFooterTagline')}</p>
          <p>{t('lpFooterSub')}</p>
          <p className="pt-2 text-stage-subtle/80">{t('lpFooterCopyright')}</p>
        </div>
      </div>
    </footer>
  )
}