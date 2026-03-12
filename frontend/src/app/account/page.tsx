'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { loginCustomer, registerCustomer } from '@/lib/medusa'

type Tab = 'login' | 'register'

interface FormError {
  field?: string
  message: string
}

export default function AccountPage() {
  const [tab, setTab] = useState<Tab>('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<FormError | null>(null)
  const [success, setSuccess] = useState('')
  const router = useRouter()

  // Login state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Register state
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName]   = useState('')
  const [regEmail, setRegEmail]   = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await loginCustomer(loginEmail, loginPassword)
      router.push('/account/profile')
    } catch (err: any) {
      setError({ message: err?.message ?? 'Invalid email or password. Try again.' })
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (regPassword !== confirmPassword) {
      setError({ field: 'confirmPassword', message: 'Passwords do not match.' })
      return
    }
    if (regPassword.length < 8) {
      setError({ field: 'regPassword', message: 'Password must be at least 8 characters.' })
      return
    }
    setLoading(true)
    try {
      await registerCustomer(firstName, lastName, regEmail, regPassword)
      setSuccess('Account created! You can now log in.')
      setTab('login')
      setLoginEmail(regEmail)
    } catch (err: any) {
      setError({ message: err?.message ?? 'Registration failed. The email may already be in use.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black pt-20 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-cah font-black text-white uppercase tracking-widest text-4xl sm:text-5xl mb-10 text-center"
        >
          ACCOUNT
        </motion.h1>

        {/* Tabs */}
        <div className="flex border border-white/20 mb-8">
          {(['login', 'register'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(null); setSuccess('') }}
              className={`flex-1 py-3 font-cah font-black uppercase tracking-widest text-sm transition-colors duration-200 ${
                tab === t
                  ? 'bg-white text-black'
                  : 'bg-black text-white/50 hover:text-white'
              }`}
            >
              {t === 'login' ? 'LOG IN' : 'REGISTER'}
            </button>
          ))}
        </div>

        {/* Success message */}
        {success && (
          <div className="mb-6 border border-white/30 p-4 font-cah text-white/80 text-sm">
            {success}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-6 border border-red-500/50 bg-red-900/20 p-4 font-cah text-red-300 text-sm">
            {error.message}
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* LOGIN FORM */}
          {tab === 'login' && (
            <motion.form
              key="login"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onSubmit={handleLogin}
              className="space-y-5"
            >
              <div>
                <label className="block font-cah text-white/60 uppercase tracking-widest text-xs mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full bg-black border border-white/30 text-white font-cah px-4 py-3 focus:outline-none focus:border-white transition-colors placeholder:text-white/20"
                  placeholder="horrible@person.com"
                />
              </div>
              <div>
                <label className="block font-cah text-white/60 uppercase tracking-widest text-xs mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full bg-black border border-white/30 text-white font-cah px-4 py-3 focus:outline-none focus:border-white transition-colors"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-cah w-full mt-2 disabled:opacity-50"
              >
                {loading ? 'LOGGING IN...' : 'LOG IN'}
              </button>
            </motion.form>
          )}

          {/* REGISTER FORM */}
          {tab === 'register' && (
            <motion.form
              key="register"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={handleRegister}
              className="space-y-5"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-cah text-white/60 uppercase tracking-widest text-xs mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    autoComplete="given-name"
                    className="w-full bg-black border border-white/30 text-white font-cah px-4 py-3 focus:outline-none focus:border-white transition-colors"
                    placeholder="Horrible"
                  />
                </div>
                <div>
                  <label className="block font-cah text-white/60 uppercase tracking-widest text-xs mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    autoComplete="family-name"
                    className="w-full bg-black border border-white/30 text-white font-cah px-4 py-3 focus:outline-none focus:border-white transition-colors"
                    placeholder="Person"
                  />
                </div>
              </div>
              <div>
                <label className="block font-cah text-white/60 uppercase tracking-widest text-xs mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full bg-black border border-white/30 text-white font-cah px-4 py-3 focus:outline-none focus:border-white transition-colors"
                  placeholder="horrible@person.com"
                />
              </div>
              <div>
                <label className="block font-cah text-white/60 uppercase tracking-widest text-xs mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full bg-black border border-white/30 text-white font-cah px-4 py-3 focus:outline-none focus:border-white transition-colors"
                  placeholder="Min 8 characters"
                />
              </div>
              <div>
                <label className="block font-cah text-white/60 uppercase tracking-widest text-xs mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  className={`w-full bg-black border text-white font-cah px-4 py-3 focus:outline-none transition-colors ${
                    error?.field === 'confirmPassword'
                      ? 'border-red-500'
                      : 'border-white/30 focus:border-white'
                  }`}
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-cah w-full mt-2 disabled:opacity-50"
              >
                {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
