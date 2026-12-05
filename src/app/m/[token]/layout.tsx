import type { Metadata, Viewport } from 'next'
import '../../../index.css'
import { getDictionary } from '@/app/[lang]/dictionaries'
import { dirForLocale, hasLocale, type Locale } from '@/lib/i18n'
import { loadManagerIntakeFormByToken } from '@/lib/manager-intake'
import { I18nProvider } from '@/context/I18nContext'

export const viewport: Viewport = { themeColor: '#f7f9fc', width: 'device-width', initialScale: 1 }

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params
  const form = await loadManagerIntakeFormByToken(token)
  const title = form?.jobTitle
    ? `${form.jobTitle} — Baseerah`
    : 'Baseerah — Technical Manager Intake'
  return {
    title,
    description: 'Answer the technical intake questions for this role in about two minutes.',
    icons: { icon: '/brand/baseerah-logo.svg' },
  }
}

export default async function ManagerIntakeLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const form = await loadManagerIntakeFormByToken(token)
  const locale: Locale = form && hasLocale(form.uiLanguage) ? form.uiLanguage : 'ar'
  const dictionary = await getDictionary(locale)

  return (
    <html lang={locale} dir={dirForLocale(locale)}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div id="root">
          <I18nProvider locale={locale} dictionary={dictionary}>
            {children}
          </I18nProvider>
        </div>
      {/* impeccable-live-start */}
<script src="http://localhost:8400/live.js?token=c16b1f68-226d-4c12-88a5-756b3cfc860c"></script>
{/* impeccable-live-end */}
</body>
    </html>
  )
}