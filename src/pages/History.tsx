import { useState } from 'react'
import { DashboardNavBar } from '../components/ui/DashboardNavBar'

export default function History() {
  const [filter, setFilter] = useState<'all' | 'winner' | 'top3' | 'eliminated'>('all')


  return (
    <div data-scene="History" className="mh-scene min-h-screen w-full bg-w-bg text-w-text flex flex-col justify-between select-none">
      {/* Desktop & Mobile Header Navigation */}
      <DashboardNavBar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 lg:pb-8 flex flex-col gap-6">

        {/* Header Hero Banner */}
        <header className="mh-cover game-panel ornate-frame rounded-[32px] border-2 border-[#7a4b2e]/25 bg-[linear-gradient(120deg,#fffdf6_0%,#ffe9bd_54%,#f8ce82_100%)] p-6 sm:p-8 shadow-[0_8px_0_rgba(122,75,46,.16),0_25px_55px_rgba(101,62,33,.16)] relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <img className="mh-illustration" alt="" src="/scenes/archive.svg"/>
          <div>
            <span className="text-[10px] sm:text-xs font-display font-black uppercase tracking-widest text-w-orange bg-w-orange/10 border border-w-orange/30 px-3 py-1 rounded-full">
              Match Archives
            </span>
            <h1 className="mt-2 font-display text-2xl sm:text-4xl font-black">
              Match <span className="text-w-orange">History</span>
            </h1>
            <p className="text-xs sm:text-sm text-w-text-2 mt-1">
              Review your past arena battles, XP gains, coin rewards, and class performances.
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            {(['all', 'winner', 'top3', 'eliminated'] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter===key}
                onClick={() => setFilter(key)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-display font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-w-orange ${
                  filter === key
                    ? 'border-w-orange bg-w-orange/10 text-w-orange shadow-tactile-sm'
                    : 'border-w-border bg-w-surface text-w-text-2 hover:text-w-text'
                }`}
              >
                {key === 'all' ? 'All Matches' : key === 'winner' ? 'Victories ' : key === 'top3' ? 'Top 3 Podiums' : 'Eliminated'}
              </button>
            ))}
          </div>
        </header>

        {/* Widescreen Responsive Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">

          <details className="career">
            <summary>Career stats &amp; class breakdown</summary>
            <div>
              <h3 className="font-display text-xs font-black uppercase tracking-wider text-w-text-2 border-b border-w-border/60 pb-3 mb-4">
                Career Performance Overview
              </h3>

              <p className="text-xs text-w-text-2">Career statistics and class distribution are unavailable in this client.</p>
            </div>
          </details>
          {/* Match feed */}
          <section className="col-span-1 lg:col-span-8 rounded-3xl border border-w-border bg-w-surface p-6 shadow-tactile-md flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-w-border/60 pb-3">
              <h3 className="font-display text-xs font-black uppercase tracking-wider text-w-text-2">
                Match Log History
              </h3>
              <span className="text-xs text-w-text-2 font-medium">
                History not connected
              </span>
            </div>

            <div className="space-y-3">
              <p role="status" className="rounded-2xl border border-w-border bg-w-bg p-4 text-sm text-w-text-2">
                Match history is unavailable in this client. Past results and rewards cannot be displayed yet.
              </p>
            </div>
          </section>

        </div>
      </main>

      <footer className="hidden md:block mt-12 text-center text-xs text-w-text-3 border-t border-w-border/30 py-6">
        © 2026 Wahala Entertainment. Match Archives.
      </footer>
    </div>
  )
}
