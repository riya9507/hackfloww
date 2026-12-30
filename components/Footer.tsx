import Link from 'next/link'
import { Zap } from 'lucide-react'

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Link href="/" className="brand">
            <span className="brand-mark">
              <Zap size={18} strokeWidth={2.5} />
            </span>
            <span>HackFlow</span>
          </Link>
          <p>Find your next hackathon, register in minutes and build a team that ships.</p>
        </div>
        <div className="footer-links">
          <div>
            <span className="footer-heading">Platform</span>
            <Link href="/events">Explore events</Link>
            <Link href="/dashboard">Dashboard</Link>
          </div>
          <div>
            <span className="footer-heading">Account</span>
            <Link href="/login">Log in</Link>
            <Link href="/signup">Create account</Link>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} HackFlow. Built for builders.</span>
        <span>React · Next.js · Supabase · PostgreSQL</span>
      </div>
    </footer>
  )
}