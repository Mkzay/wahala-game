import { useAuthStore } from '../store/authStore'
import { useParams } from 'react-router-dom'
import { useState } from 'react'
import { DashboardNavBar } from '../components/ui/DashboardNavBar'
import { useProfile } from '../hooks/useProfile'
import type { UserProfile } from '../types/user'
import type { AppError } from '../types/api'

export default function Profile() {
  const { userId } = useParams()
  const user = useAuthStore(state=>state.user)
  const isOwnProfile = userId === 'me' || userId === 'preview-user' || userId === user?.id
  return isOwnProfile ? <AccountProfile /> : <ProfileView />
}

function AccountProfile() {
  const result = useProfile()
  return <ProfileView {...result} isOwnProfile />
}

function ProfileView({ profile, isLoading = false, error, isOwnProfile = false }: {
  profile?: UserProfile | null
  isLoading?: boolean
  error?: AppError | null
  isOwnProfile?: boolean
}) {
  const user = useAuthStore(state => state.user)
  const name = isOwnProfile ? profile?.username ?? user?.username : 'Public profile'
  const [view, setView] = useState<'owner' | 'public'>('owner')


  return (
    <div data-scene="Profile" className="mh-scene min-h-screen w-full bg-w-bg text-w-text flex flex-col justify-between select-none">
      {/* Desktop & Mobile Header Navigation */}
      <DashboardNavBar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 lg:pb-8 flex flex-col gap-6">

        {/* Profile Header Hero */}
        <header className="mh-cover game-panel ornate-frame rounded-[32px] border-2 border-[#7a4b2e]/25 bg-[linear-gradient(120deg,#fffdf6_0%,#ffe9bd_54%,#f8ce82_100%)] p-6 sm:p-8 shadow-[0_8px_0_rgba(122,75,46,.16),0_25px_55px_rgba(101,62,33,.16)] relative overflow-hidden flex flex-col sm:flex-row items-center sm:items-center justify-between text-center sm:text-left gap-4">
          <img className="mh-illustration" alt="" src="/class-wall.svg"/>
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-3xl border-3 border-[#e8ab32] bg-[#064e43] flex items-center justify-center font-display text-2xl font-black text-[#f8ce82] shadow-[0_0_20px_rgba(232,171,50,0.4)] flex-shrink-0">
              {name?.slice(0,2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <span className="text-[10px] sm:text-xs font-display font-black uppercase tracking-widest text-w-orange bg-w-orange/10 border border-w-orange/30 px-3 py-0.5 rounded-full">
                  {profile?.title ?? 'Player Profile'}
                </span>
                <span className="text-[10px] sm:text-xs font-display font-bold uppercase tracking-wider text-w-yellow bg-w-yellow/10 border border-w-yellow/30 px-2.5 py-0.5 rounded-full">
                  {profile ? `Level ${profile.level}` : 'Level unavailable'}
                </span>
              </div>
              <h1 className="mt-1 font-display text-2xl sm:text-4xl font-black text-w-text">
                {name}
              </h1>
              <p className="text-xs text-w-text-2 mt-1">
                Account progression from the server. Class statistics are not available here.
              </p>
            </div>
          </div>

          <div className="flex gap-1.5 rounded-2xl border border-w-border bg-w-surface p-1.5 w-full max-w-xs sm:w-auto justify-center flex-shrink-0 shadow-inner">
            <button
              type="button"
              onClick={() => setView('owner')}
              aria-pressed={view === 'owner'}
              className={`flex-1 sm:flex-initial rounded-xl px-4 py-2 text-xs font-display font-bold text-center transition-[colors,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-w-orange ${
                view === 'owner' ? 'bg-w-orange text-w-surface shadow-tactile-sm' : 'text-w-text-2 hover:text-w-text'
              }`}
            >
              Personal Overview
            </button>
            <button
              type="button"
              onClick={() => setView('public')}
              aria-pressed={view === 'public'}
              className={`flex-1 sm:flex-initial rounded-xl px-4 py-2 text-xs font-display font-bold text-center transition-[colors,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-w-orange ${
                view === 'public' ? 'bg-w-orange text-w-surface shadow-tactile-sm' : 'text-w-text-2 hover:text-w-text'
              }`}
            >
              Public Trophy Case
            </button>
          </div>
        </header>

        {isLoading && <p role="status">Loading account progression…</p>}
        {error && <p role="alert">Unable to load account progression: {error.message}</p>}
        {!isOwnProfile && <p role="status">Public profile data is unavailable in this client.</p>}
        {isOwnProfile && !isLoading && !error && !profile && <p role="status">Account progression is unavailable.</p>}

        {/* Widescreen Split Panels */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start flex-1">

          {/* Left Side: Avatar Card & Character Class Info (occupies 4 cols) */}
          <article className="col-span-1 lg:col-span-4 rounded-3xl border border-w-border bg-w-surface p-6 flex flex-col gap-5 shadow-tactile-md">
            <div className="flex items-center justify-between border-b border-w-border/60 pb-3">
              <span className="text-xs font-display font-black uppercase tracking-wider text-w-text-2">
                Active Hero Class
              </span>
              <span className="text-[10px] font-bold text-w-orange bg-w-orange/10 border border-w-orange/30 px-2.5 py-0.5 rounded-full">
                Unavailable
              </span>
            </div>

            <div className="flex items-center gap-4 bg-w-bg p-4 rounded-2xl border border-w-border/60">
              <div className="h-12 w-12 rounded-2xl bg-w-orange/10 border border-w-orange/40 flex items-center justify-center text-2xl flex-shrink-0">
                <img src="/class-mastermind.svg" alt=""/>
              </div>
              <div>
                <h3 className="font-display font-black text-sm text-w-text">
                  No verified class data
                </h3>
                <p className="text-[11px] text-w-text-2 mt-0.5">
                  Active class information is unavailable on profiles.
                </p>
              </div>
            </div>

            {/* Level XP Bar */}
            <div className="bg-w-bg p-4 rounded-2xl border border-w-border/60 space-y-2">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-w-text-2">Class XP Progress</span>
                <span className="font-display font-black text-w-orange">Unavailable</span>
              </div>
              <p className="text-xs text-w-text-2">Class XP progress is not supplied by the profile service.</p>
            </div>
          </article>

          {/* Right Side: Stats and Achievements (occupies 8 cols) */}
          <div className="col-span-1 lg:col-span-8 flex flex-col gap-6">

            {/* Stats grid widget */}
            <section className="rounded-3xl border border-w-border bg-w-surface p-6 shadow-tactile-md">
              <h4 className="font-display text-xs font-black uppercase tracking-wider text-w-text-2 border-b border-w-border/60 pb-3 mb-4">
                {view === 'owner' ? 'Account Progression' : 'Public Trophy Case'}
              </h4>
              {view === 'owner' ? (
                profile && !isLoading && !error ? <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  {[
                    ['Total XP', `${profile.xp} XP`],
                    ['Balance', `${profile.coins} Cowries`],
                  ].map(([label, value]) => (
                    <article key={label} className="rounded-2xl border border-w-border bg-w-bg p-4 text-center">
                      <p className="font-display text-lg font-black text-w-orange">{value}</p>
                      <p className="text-xs text-w-text-2">{label}</p>
                    </article>
                  ))}
                </div> : <p className="text-sm text-w-text-2">No verified account totals to display.</p>
              ) : <p className="text-sm text-w-text-2">Public trophies are unavailable in this client.</p>}
            </section>

            {/* Achievements widget */}
            <section className="rounded-3xl border border-w-border bg-w-surface p-6 shadow-tactile-md">
              <h4 className="font-display text-xs font-black uppercase tracking-wider text-w-text-2 border-b border-w-border/60 pb-3 mb-4">
                Earned Trophy Badges
              </h4>
              <div className="space-y-3">
                <p className="text-sm text-w-text-2">Achievements and career battle statistics are unavailable in this client.</p>
              </div>
            </section>
          </div>
        </section>
      </main>

      <footer className="hidden md:block mt-12 text-center text-xs text-w-text-3 border-t border-w-border/30 py-6">
        © 2026 Wahala Entertainment. Player profile directory.
      </footer>
    </div>
  )
}
