import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button, Input } from '../components/UI'
import { api } from '../services/api'

export default function AuthPage({ mode }: { mode: 'login' | 'signup' | 'forgot' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const returnTo = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/dashboard'
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    const form = new FormData(event.currentTarget)
    try {
      if (mode === 'forgot') {
        await api('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email: form.get('email') }) })
        setSent(true)
      } else if (mode === 'signup') {
        await api('/auth/register', { method: 'POST', body: JSON.stringify({ name: form.get('name'), email: form.get('email'), password: form.get('password') }) })
        navigate(returnTo, { replace: true })
      } else {
        await api('/auth/login', { method: 'POST', body: JSON.stringify({ email: form.get('email'), password: form.get('password') }) })
        navigate(returnTo, { replace: true })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete request')
    } finally {
      setLoading(false)
    }
  }

  const copy = mode === 'login'
    ? ['Welcome back', 'Sign in to continue to your workspace.']
    : mode === 'signup'
      ? ['Create your account', 'Start organizing your academic work.']
      : ['Reset your password', 'Enter your email to receive reset instructions.']

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f8fa] px-4">
      <div className="w-full max-w-[420px]">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2 font-bold text-[#1b2942]"><div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#3158c7] text-sm text-white">C</div>CampusMate <span className="text-[#3158c7]">AI</span></Link>
        <div className="rounded-lg border border-[#e2e7ef] bg-white p-6 shadow-[0_12px_35px_rgba(31,48,78,.06)]">
          <h1 className="text-2xl font-bold text-[#18243a]">{copy[0]}</h1>
          <p className="mt-1 text-sm text-[#718096]">{copy[1]}</p>
          {sent ? (
            <div className="mt-6 rounded-md border border-[#bcd4c1] bg-[#f2f8f4] p-4 text-sm text-[#39704a]">If an account exists for this email, reset instructions will be sent.</div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              {mode === 'signup' && <div><label className="mb-1.5 block text-sm font-semibold text-[#3d4a60]">Full name</label><Input required name="name" placeholder="Alex Morgan" /></div>}
              <div><label className="mb-1.5 block text-sm font-semibold text-[#3d4a60]">Email address</label><Input required type="email" name="email" placeholder="you@university.edu" /></div>
              {mode !== 'forgot' && <div><div className="mb-1.5 flex justify-between"><label className="text-sm font-semibold text-[#3d4a60]">Password</label>{mode === 'login' && <Link to="/forgot-password" className="text-sm font-semibold text-[#3158c7]">Forgot password?</Link>}</div><Input required type="password" name="password" placeholder="At least 8 characters" /></div>}
              {error && <p className="text-sm text-[#b63e3e]">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}</Button>
            </form>
          )}
          {mode !== 'forgot' ? (
            <p className="mt-5 text-center text-sm text-[#718096]">{mode === 'login' ? 'New to CampusMate?' : 'Already have an account?'} <Link className="font-semibold text-[#3158c7]" to={mode === 'login' ? '/signup' : '/login'}>{mode === 'login' ? 'Create account' : 'Sign in'}</Link></p>
          ) : (
            <Link to="/login" className="mt-5 flex items-center justify-center gap-2 text-sm font-semibold text-[#526078]"><ArrowLeft className="h-4 w-4" />Back to sign in</Link>
          )}
        </div>
      </div>
    </div>
  )
}
