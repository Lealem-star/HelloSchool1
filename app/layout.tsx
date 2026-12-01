import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'
import { getOrganizationSchema, JsonLd } from '@/lib/schema'
import { AppProviders } from '@/components/providers'
import { GeometricBackground } from '@/components/geometric-background'
import { ChatBot } from '@/components/chat-bot'
import { CookieBanner } from '@/components/cookie-banner'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://helloschool.edu.et'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'ሄሎ ቴክኖሎጂ ማሰልጠኛ | Hello Technology Training',
    template: '%s | Hello Technology Training',
  },
  description:
    'ሄሎ ቴክኖሎጂ ማሰልጠኛ (Hello Technology Training) — Hands-on accredited technical training in smartphone repair, computer maintenance, electrical installation, TV repair, coding, video editing, and industrial equipment in Bahir Dar, Ethiopia.',
  keywords: [
    'ሄሎ ቴክኖሎጂ ማሰልጠኛ',
    'Hello Technology Training',
    'ሄሎ የቴክኒክና ሙያ ማሰልጠኛ',
    'Hello TVET',
    'electronics repair school Ethiopia',
    'mobile phone repair training Bahir Dar',
    'computer maintenance course',
    'micro-soldering training',
    'electronics troubleshooting',
    'Bahir Dar technical vocational training',
  ],
  authors: [{ name: 'ሄሎ ቴክኖሎጂ ማሰልጠኛ (Hello Technology Training)', url: SITE_URL }],
  creator: 'ሄሎ ቴክኖሎጂ ማሰልጠኛ (Hello Technology Training)',
  publisher: 'ሄሎ ቴክኖሎጂ ማሰልጠኛ (Hello Technology Training)',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'am_ET',
    url: '/',
    title: 'ሄሎ ቴክኖሎጂ ማሰልጠኛ | Hello Technology Training',
    description:
      'ሄሎ ቴክኖሎጂ ማሰልጠኛ (Hello Technology Training) — Hands-on accredited technical training in smartphone repair, computer maintenance, and electronics diagnostics in Bahir Dar, Ethiopia.',
    siteName: 'ሄሎ ቴክኖሎጂ ማሰልጠኛ (Hello Technology Training)',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ሄሎ ቴክኖሎጂ ማሰልጠኛ | Hello Technology Training',
    description:
      'ሄሎ ቴክኖሎጂ ማሰልጠኛ (Hello Technology Training) — Hands-on accredited technical training in smartphone repair, computer maintenance, and electronics diagnostics in Bahir Dar, Ethiopia.',
    creator: '@helloschool_et',
    site: '@helloschool_et',
  },
  icons: {
    icon: [
      {
        url: '/images/helloschool.jpg?v=2',
        type: 'image/jpeg',
      },
    ],
    apple: '/images/helloschool.jpg?v=2',
    shortcut: '/images/helloschool.jpg?v=2',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#020617' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const orgSchema = getOrganizationSchema()

  return (
    <html lang="am" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script
          id="theme-initializer"
          dangerouslySetInnerHTML={{
            __html: `(function(){
              try {
                var storedTheme = localStorage.getItem('hellotvet_theme') || localStorage.getItem('theme');
                var isDark = storedTheme === 'dark' || (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
                if (isDark) {
                  document.documentElement.classList.add('dark');
                  document.documentElement.classList.remove('light');
                  document.documentElement.style.colorScheme = 'dark';
                } else {
                  document.documentElement.classList.add('light');
                  document.documentElement.classList.remove('dark');
                  document.documentElement.style.colorScheme = 'light';
                }
                var storedLang = localStorage.getItem('hellotvet_lang');
                if (storedLang) {
                  document.documentElement.lang = storedLang;
                }
              } catch(e) {}
            })();`,
          }}
        />
        <JsonLd data={orgSchema} />
      </head>
      <body className="antialiased min-h-screen bg-background relative selection:bg-blue-600 selection:text-white">
        <AppProviders>
          <GeometricBackground />
          <div className="relative z-10 flex min-h-screen flex-col">
            {children}
          </div>
          <ChatBot />
          <CookieBanner />
          {Boolean(process.env.VERCEL) && <Analytics />}
        </AppProviders>
      </body>
    </html>
  )
}
