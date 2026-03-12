import type { Metadata } from 'next'
import { Inter, Outfit } from 'next/font/google'
import './globals.css'
import { CartProvider } from '@/context/CartContext'
import CartDrawer from '@/components/CartDrawer'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  variable: '--font-inter',
  display: 'swap',
})

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  variable: '--font-outfit',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  ),
  title: {
    default: 'Cards Against Humanity — A Party Game For Horrible People',
    template: '%s | Cards Against Humanity',
  },
  description:
    'Unlike most of the party games you\'ve played before, Cards Against Humanity is as despicable and awkward as you and your friends.',
  keywords: [
    'cards against humanity',
    'party game',
    'card game',
    'adult party game',
    'horrible people',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'Cards Against Humanity',
    title: 'Cards Against Humanity — A Party Game For Horrible People',
    description:
      'Unlike most of the party games you\'ve played before, Cards Against Humanity is as despicable and awkward as you and your friends.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cards Against Humanity',
    description: 'A party game for horrible people.',
    site: '@CAH',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="bg-black text-white font-cah antialiased">
        <CartProvider>
          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  )
}
