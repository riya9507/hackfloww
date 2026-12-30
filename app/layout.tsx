import type { Metadata } from 'next'
import './globals.css'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'

export const metadata: Metadata = {
  title: {
    default: 'HackFlow — Hackathons, teams, momentum',
    template: '%s · HackFlow',
  },
  description:
    'Discover hackathons, register in minutes and build your dream team — all in one calm, secure workspace.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="page-shell">{children}</main>
        <Footer />
      </body>
    </html>
  )
}