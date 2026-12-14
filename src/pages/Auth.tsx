import { Icon } from '../components/ui/Icon'
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'
import { useAuth } from '../hooks/useAuth'
import { toast } from '../store/toastStore'

type AuthTab = 'signin' | 'signup'

export default function Auth() {
  const [activeTab, setActiveTab] = useState<AuthTab>('signin')
  const navigate = useNavigate()
  const location = useLocation()
  const destination = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/home'

  const setCanAccessGame = useGameStore((state) => state.setCanAccessGame)
  const { isAuthenticated, loginWithPassword, signupWithEmail } = useAuth()

  useEffect(() => {
    if (isAuthenticated) {
      navigate(destination, { replace: true })
    }
  }, [isAuthenticated, navigate, destination])

  // Form states
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showRecoveryHelp, setShowRecoveryHelp] = useState(false)

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setIsLoading(true)

    try {
      if (activeTab === 'signin') {
        if (!email || !password) {
          throw new Error('Email and password are required.')
        }
        await loginWithPassword(email, password)
        toast.success('Welcome back to Wahala!')
      } else {
        if (!username || !email || !password) {
          throw new Error('All fields are required.')
        }
        await signupWithEmail(username, email, password)
        toast.success('Account created successfully!')
      }
      setCanAccessGame(true)
      navigate(destination)
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'An error occurred during authentication.')
      toast.error(err?.message ?? 'An error occurred during authentication.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mh-auth">
      <header className="auth-brand">
        <img src="/class-joker.svg" alt=""/>
        <div><h1 className="mh-logo">WAHALA!</h1><p>Naija Whot Unleashed</p></div>
        <img src="/class-striker.svg" alt=""/>
      </header>
      <section className="mh-paper">
        <div className="w-full max-w-sm mx-auto relative">
          
          {/* Header */}
          <header className="mb-3 text-center">
            <h2 className="font-display text-2xl font-black text-w-text">
              {activeTab === 'signin' ? 'Welcome back' : 'Create account'}
            </h2>
            <p className="text-xs text-w-text-2 mt-1">
              {activeTab === 'signin' ? 'Sign in to access your card decks and rooms' : 'Register your profile to begin progression'}
            </p>
          </header>

          {/* Signin / Signup Switcher Tab */}
          <div className="grid grid-cols-2 rounded-xl border border-w-border bg-w-surface p-1 mb-5">
            <button
              type="button"
              onClick={() => {
                setActiveTab('signin')
                setErrorMsg(null)
              }}
              className={`rounded-lg py-2 text-xs font-bold font-display transition-all ${
                activeTab === 'signin' ? 'bg-w-orange text-w-text' : 'text-w-text-2 hover:text-w-text'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('signup')
                setErrorMsg(null)
              }}
              className={`rounded-lg py-2 text-xs font-bold font-display transition-all ${
                activeTab === 'signup' ? 'bg-w-orange text-w-text' : 'text-w-text-2 hover:text-w-text'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div aria-live="polite" className="mb-4 rounded-xl border border-w-danger/30 bg-w-danger/5 p-3.5 text-xs text-w-danger font-semibold flex items-center gap-2">
              <span className="text-sm">⚠️</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form input fields */}
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {activeTab === 'signup' && (
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-w-text-2">
                  Username
                </span>
                <input
                  type="text"
                  name="username"
                  placeholder="e.g. Mkzay"
                  autoComplete="username"
                  spellCheck={false}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-w-border bg-w-surface px-4 py-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-w-warrior focus-visible:border-w-warrior transition-colors"
                />
              </label>
            )}
            
            <label className="block">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-w-text-2">
                Email Address
              </span>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-w-border bg-w-surface px-4 py-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-w-warrior focus-visible:border-w-warrior transition-colors"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-w-text-2">
                Password
              </span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="••••••••••••"
                  autoComplete={activeTab === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-w-border bg-w-surface pl-4 pr-10 py-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-w-warrior focus-visible:border-w-warrior transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-w-text-3 hover:text-w-text p-1 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-w-orange rounded-lg"
                >
                  {showPassword ? (
                    <svg className="h-4 w-4 fill-current text-w-orange" viewBox="0 0 24 24">
                      <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.44-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.17c0-1.66-1.34-3-3-3l-.17.02z" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                    </svg>
                  )}
                </button>
              </div>
            </label>

            {activeTab === 'signin' && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => setShowRecoveryHelp(true)}
                  aria-expanded={showRecoveryHelp}
                  aria-controls="password-recovery-help"
                  className="text-[11px] font-semibold text-w-warrior hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-w-warrior rounded"
                >
                  Forgot password?
                </button>
                {showRecoveryHelp && (
                  <p id="password-recovery-help" role="status" className="mt-2 text-left text-xs text-w-text-2">
                    Password recovery is currently unavailable. No reset email has been sent. If you remember your password, you can still sign in below.
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="mt-6 w-full rounded-xl bg-w-orange hover:bg-w-orange/95 px-4 py-3.5 font-display text-xs font-bold text-w-text shadow-tactile-md hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-w-orange transition-[transform,opacity,background-color] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-w-text" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing…
                </>
              ) : (
                activeTab === 'signin' ? 'Sign In to Account' : 'Create Account'
              )}
            </button>
          </form>

          {/* Social OAuth Dividers */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-w-border" />
            <span className="text-[10px] uppercase font-bold tracking-wider text-w-text-3">or connect with</span>
            <div className="h-px flex-1 bg-w-border" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              aria-label="Sign in with Google"
              className="rounded-xl border border-w-border bg-w-surface hover:border-w-orange/40 px-3 py-2.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-w-orange"
            >
              Google
            </button>
            <button
              type="button"
              aria-label="Sign in with Apple"
              className="rounded-xl border border-w-border bg-w-surface hover:border-w-orange/40 px-3 py-2.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-w-orange"
            >
              Apple
            </button>
          </div>

          {/* 1-Click Instant Spectator Mode (Dev Only) */}
          {import.meta.env.DEV && (
            <div className="mt-5 rounded-2xl border-2 border-[#e8ab32]/40 bg-[#064e43]/20 p-3.5 text-center shadow-tactile-sm">
              <p className="text-[11px] font-bold text-w-text-2 mb-2">
                Want to watch a live match or tournament?
              </p>
              <button
                type="button"
                onClick={async () => {
                  setIsLoading(true)
                  try {
                    await loginWithPassword('spectator@wahala.gg', 'Wayomikun1234$')
                    setCanAccessGame(true)
                    const target = destination === '/home' ? '/rooms/latest' : destination
                    navigate(target)
                  } catch (err: any) {
                    toast.error(err?.message || 'Failed to enter spectator mode')
                  } finally {
                    setIsLoading(false)
                  }
                }}
                className="w-full rounded-xl bg-gradient-to-r from-w-yellow/90 to-w-orange px-4 py-3 font-display text-xs font-black text-[#fffdf8] shadow-tactile-sm transition-transform duration-150 hover:scale-[1.01] active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <Icon name="eye"/> Watch a live match
              </button>
            </div>
          )}

          {/* Toggle Tab link */}
          <p className="mt-6 text-center text-xs text-w-text-2">
            {activeTab === 'signin' ? "Don’t have an account?" : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'signin' ? 'signup' : 'signin')}
              className="font-bold text-w-orange hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-w-orange rounded"
            >
              {activeTab === 'signin' ? 'Sign up' : 'Sign in'}
            </button>
          </p>

          <p className="mt-4 text-center text-[10px] text-w-text-3 leading-normal">
            By logging in, you agree to our Terms of Service and data usage policy.
          </p>

        </div>
      </section>

    </div>
  )
}
