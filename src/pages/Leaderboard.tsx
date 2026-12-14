import { Icon } from '../components/ui/Icon'
import { DashboardNavBar } from '../components/ui/DashboardNavBar'

export default function Leaderboard() {
  return (
    <div data-scene="Leaderboard" className="mh-scene min-h-screen w-full bg-w-bg text-w-text flex flex-col justify-between select-none">
      {/* Desktop & Mobile Header Navigation */}
      <DashboardNavBar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-32 sm:pb-24 lg:pb-8 flex flex-col gap-6">

        {/* Header Hero Banner */}
        <header className="mh-cover game-panel ornate-frame rounded-[32px] border-2 border-[#7a4b2e]/25 bg-[linear-gradient(120deg,#fffdf6_0%,#ffe9bd_54%,#f8ce82_100%)] p-6 sm:p-8 shadow-[0_8px_0_rgba(122,75,46,.16),0_25px_55px_rgba(101,62,33,.16)] relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <img className="mh-illustration" alt="" src="/trophy.svg"/>
          <div>
            <span className="text-[10px] sm:text-xs font-display font-black uppercase tracking-widest text-w-yellow bg-w-yellow/10 border border-w-yellow/30 px-3 py-1 rounded-full">
              Global Standings
            </span>
            <h1 className="mt-2 font-display text-2xl sm:text-4xl font-black">
              Global <span className="text-w-orange">Leaderboard</span>
            </h1>
            <p className="text-xs sm:text-sm text-w-text-2 mt-1">
              Rankings will appear here when authoritative leaderboard data is available.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-w-surface/80 border border-w-border/60 rounded-2xl p-3 shadow-tactile-sm flex-shrink-0">
            <div className="h-10 w-10 rounded-xl bg-w-yellow/20 border border-w-yellow/40 flex items-center justify-center text-xl">
              <Icon name="rank"/>
            </div>
            <div>
              <p className="font-display font-black text-xs text-w-text">Current Champion</p>
              <span className="font-display text-xs font-black text-w-yellow block">Not available</span>
            </div>
          </div>
        </header>

        {/* Responsive Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">

          {/* Left Column: Visual Podium (occupies 5 cols on lg) */}
          <div className="podium">
            <div className="absolute -top-12 -left-12 h-40 w-40 rounded-full bg-w-yellow/10 blur-2xl pointer-events-none" />

            <span className="text-[10px] sm:text-xs font-display font-black uppercase tracking-widest text-w-text-2 relative z-10">
              Top Arena Champions
            </span>

            <div className="flex items-end justify-center gap-2 sm:gap-3 w-full my-3 relative z-10">
              <p className="rounded-2xl border border-w-border bg-w-surface p-4 text-sm text-w-text-2">No verified champions to display.</p>
            </div>
          </div>

          {/* Right Column: Full Rankings Table (occupies 7 cols on lg) */}
          <section className="col-span-1 lg:col-span-7 flex flex-col gap-3">

            {/* Search Filter Console Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-w-border pb-3">
              <div className="rounded-xl border border-w-border bg-w-surface px-3.5 py-2 focus-within:border-w-orange transition-colors flex items-center gap-2 w-full sm:w-64">
                <svg className="h-3.5 w-3.5 text-w-text-3 flex-shrink-0 fill-current" viewBox="0 0 24 24">
                  <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                </svg>
                <input
                  aria-label="Filter player or class" name="search"
                  disabled
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Filter player or class…"
                  className="w-full bg-transparent text-xs outline-none placeholder:text-w-text-3"
                />
              </div>

              <span className="text-xs text-w-text-2 font-medium">
                Rankings not connected
              </span>
            </div>

            <div className="standings">
              <p role="status">Rankings are unavailable in this client. No verified standings to display.</p>
            </div>
          </section>

        </div>
      </main>

      <footer className="hidden md:block mt-12 text-center text-xs text-w-text-3 border-t border-w-border/30 py-6">
        © 2026 Wahala Entertainment. Global Arena Rankings.
      </footer>
    </div>
  )
}
