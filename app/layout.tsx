import type { Metadata } from 'next'
import { Patrick_Hand, Indie_Flower, Gloria_Hallelujah, Caveat, Kalam } from 'next/font/google'
import './globals.css'

const patrickHand = Patrick_Hand({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-patrick-hand',
  display: 'swap',
})

const indieFlower = Indie_Flower({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-indie-flower',
  display: 'swap',
})

const gloriaHallelujah = Gloria_Hallelujah({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-gloria',
  display: 'swap',
})

const caveat = Caveat({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-caveat',
  display: 'swap',
})

const kalam = Kalam({
  weight: ['300', '400', '700'],
  subsets: ['latin'],
  variable: '--font-kalam',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'ARCHIVES — Summer Journal',
  description: 'Your digital summer sketchbook diary',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${patrickHand.variable} ${indieFlower.variable} ${gloriaHallelujah.variable} ${caveat.variable} ${kalam.variable} h-full`}>
      <body className="h-full bg-[#E8E4DC] text-[#2C2C2C] antialiased" style={{ fontFamily: 'var(--font-patrick-hand), cursive' }}>
        {children}
      </body>
    </html>
  )
}
