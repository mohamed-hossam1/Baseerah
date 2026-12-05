import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import '../../index.css'
import { defaultLocale, getDictionary, hasLocale, locales, type Locale } from './dictionaries'
import { dirForLocale } from '@/lib/i18n'
import { I18nProvider } from '@/context/I18nContext'

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

const titles: Record<Locale, { title: string; description: string }> = {
  en: {
    title: 'Baseerah — AI technical hiring, grounded in evidence',
    description:
      'Baseerah helps non-technical HR define technical roles, verify CV claims with Blind Screening, run Screening Calls, and deliver Decision Cards.',
  },
  ar: {
    title: 'بَصيرة — توظيف تقني بالذكاء الاصطناعي مستند إلى الأدلة',
    description:
      'تساعد بَصيرة فريق الموارد البشرية غير التقني في تحديد الأدوار التقنية والتحقق من السير الذاتية عبر الغربلة العمياء وتقديم بطاقات القرار.',
  },
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = hasLocale(lang) ? lang : defaultLocale
  const copy = titles[locale]
  return {
    title: copy.title,
    description: copy.description,
    icons: { icon: '/brand/baseerah-logo.svg' },
    openGraph: { title: copy.title, description: copy.description, type: 'website' },
    twitter: { card: 'summary' },
  }
}

export const viewport: Viewport = { themeColor: '#f7f9fc' }

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const dictionary = await getDictionary(lang)
  return (
    <html lang={lang} dir={dirForLocale(lang)}>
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
          <I18nProvider locale={lang} dictionary={dictionary}>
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