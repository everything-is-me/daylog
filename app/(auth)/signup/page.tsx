'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export default function SignupPage() {
  const supabase = createClient()

  const [name, setName]         = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const [success, setSuccess]   = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },          // stored in raw_user_meta_data
        emailRedirectTo: `${location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // Supabase sends a confirmation email by default
    // If you disable email confirmation in dashboard → redirect directly
    setSuccess(true)
    setLoading(false)
  }

  async function handleGoogleSignup() {
    setLoading(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${location.origin}/auth/callback`,
      },
    })
    if (error) {
      setError(error.message)
      setLoading(false)
    }
  }

  if (success) {
    return (
      <Card className="border-stone-200 shadow-sm text-center">
        <CardContent className="pt-8 pb-6 space-y-3">
          <div className="text-3xl">📬</div>
          <h2 className="text-base font-semibold text-stone-800">
            Check your email
          </h2>
          <p className="text-sm text-stone-500 leading-relaxed">
            We sent a confirmation link to{' '}
            <span className="font-medium text-stone-700">{email}</span>.
            Click it to activate your account.
          </p>
          <p className="text-xs text-stone-400">
            Didn&apos;t get it? Check spam, or{' '}
            <button
              onClick={() => setSuccess(false)}
              className="underline underline-offset-4 hover:text-stone-600"
            >
              try again
            </button>
            .
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-stone-200 shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold text-stone-800">
          Create your account
        </CardTitle>
        <CardDescription className="text-stone-500">
          Free forever. No credit card needed.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Google OAuth */}
        <Button
          type="button"
          variant="outline"
          className="w-full gap-2 border-stone-200 text-stone-700 hover:bg-stone-50"
          onClick={handleGoogleSignup}
          disabled={loading}
        >
          <GoogleIcon />
          Continue with Google
        </Button>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-stone-200" />
          </div>
          <div className="relative flex justify-center text-xs text-stone-400">
            <span className="bg-white px-2">or</span>
          </div>
        </div>

        {/* Email form */}
        <form onSubmit={handleSignup} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-sm text-stone-700">
              Your name
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="Ravi Kumar"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              autoComplete="name"
              className="border-stone-200"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm text-stone-700">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="border-stone-200"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm text-stone-700">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="Min. 8 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className="border-stone-200"
            />
          </div>

          {error && (
            <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <Button
            type="submit"
            className="w-full bg-stone-800 hover:bg-stone-700 text-white"
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </Button>

          <p className="text-xs text-stone-400 text-center leading-relaxed">
            By signing up you agree to our{' '}
            <Link href="/terms" className="underline underline-offset-4 hover:text-stone-600">
              Terms
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-stone-600">
              Privacy Policy
            </Link>
            .
          </p>
        </form>
      </CardContent>

      <CardFooter className="justify-center pt-0">
        <p className="text-sm text-stone-500">
          Already have an account?{' '}
          <Link
            href="/login"
            className="text-stone-800 font-medium hover:underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}