import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Loader2 } from 'lucide-react'
import { AuthForm } from '@/components/AuthForm'

export const metadata: Metadata = {
  title: 'Log in',
  description: 'Log in to your HackFlow participant account.',
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="auth-page">
          <div className="auth-card card">
            <div className="card-loading">
              <Loader2 size={20} className="spin" />
              <span>Loading login…</span>
            </div>
          </div>
        </div>
      }
    >
      <AuthForm mode="login" />
    </Suspense>
  )
}