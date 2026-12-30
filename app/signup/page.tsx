import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Loader2 } from 'lucide-react'
import { AuthForm } from '@/components/AuthForm'

export const metadata: Metadata = {
  title: 'Create account',
  description: 'Create a free HackFlow account to register for hackathons and build teams.',
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="auth-page">
          <div className="auth-card card">
            <div className="card-loading">
              <Loader2 size={20} className="spin" />
              <span>Loading signup…</span>
            </div>
          </div>
        </div>
      }
    >
      <AuthForm mode="signup" />
    </Suspense>
  )
}