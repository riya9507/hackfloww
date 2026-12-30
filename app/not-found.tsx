import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="center-state">
      <span className="eyebrow">404</span>
      <h1>Page not found</h1>
      <p>The page you’re looking for doesn’t exist or has moved.</p>
      <Link href="/" className="btn btn-primary">
        <ArrowLeft size={16} /> Back home
      </Link>
    </div>
  )
}