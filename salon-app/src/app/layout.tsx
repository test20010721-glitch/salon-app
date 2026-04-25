import type { Metadata, Viewport } from 'next'
import { Noto_Sans_JP } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'
import Navigation from '@/components/Navigation'

const notoSans = Noto_Sans_JP({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-noto',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'SalonBook | 予約・顧客管理',
  description: '個人サロン向け予約・顧客管理アプリ',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'SalonBook',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja" className={notoSans.variable}>
      <body className="bg-warm-50 min-h-screen font-sans antialiased">
        <Navigation />
        <main className="pb-24 md:pb-8 md:ml-60">
          {children}
        </main>
        <Toaster
          position="top-center"
          richColors
          toastOptions={{
            style: { fontFamily: 'var(--font-noto)' },
          }}
        />
      </body>
    </html>
  )
}
