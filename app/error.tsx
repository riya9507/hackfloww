'use client'

import { AlertCircle, RefreshCw } from 'lucide-react'

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="center-state">
      <span className="empty-icon">
        <AlertCircle size={26} />
      </span>
      <span className="eyebrow">Something went wrong</span>
      <h1>We hit an unexpected error</h1>
      <p>Please try again. If the problem continues, check the server logs and environment variables.</p>
      <button className="btn btn-primary" onClick={() => reset()}>
        <RefreshCw size={16} /> Try again
      </button>
    </div>
  )
}