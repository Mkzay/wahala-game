import { Icon } from '../components/ui/Icon'
import { Courtyard } from '../components/ui/Courtyard'
import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { roomService } from '../services/roomService'
import { toast } from '../store/toastStore'
import { EmptyRoomsState } from '../components/lobby/EmptyRoomsState'
import { RoomCard } from '../components/lobby/RoomCard'
import { DashboardNavBar } from '../components/ui/DashboardNavBar'
import { useRooms } from '../hooks/useRooms'
import { useProfile } from '../hooks/useProfile'
import { useAuthStore } from '../store/authStore'

export default function Home() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'waiting' | 'live'>('all')
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [joinCode, setJoinCode] = useState('')
  const navigate = useNavigate()

  const user = useAuthStore((state) => state.user)
  const { rooms, error, refetch, isLoading } = useRooms()
  const { profile } = useProfile()

  const joinMutation = useMutation({
    mutationFn: (code: string) => roomService.joinRoomByCode(code),
    onSuccess: (room) => {
      setShowJoinModal(false)
      setJoinCode('')
      navigate(`/rooms/${room.id}`)
    },
    onError: (err: Error) => {
      toast.error(err.message, 'Join Room')
    },
  })

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const matchesQuery = room.name.toLowerCase().includes(query.toLowerCase())
      const matchesFilter =
        filter === 'all' ||
        (filter === 'waiting' && room.status === 'waiting') ||
        (filter === 'live' && room.status === 'in_progress')
      return matchesQuery && matchesFilter
    })
  }, [rooms, query, filter])

  const showEmptyState = !isLoading && filteredRooms.length === 0

  return (
    <div data-scene="Home" className="mh-scene min-h-screen w-full bg-w-bg text-w-text flex flex-col justify-between">
      <DashboardNavBar />

      <main className="mh-home">
        <section className="mh-paper launch-area">
          <Link className="profile-line" to="/profile/me"><b>{profile?.username || user?.username || 'Player'}</b>
            <span>{profile?.title || 'Newcomer'} · Lv. {profile?.level ?? '–'}</span>
            <span>{profile?.xp ?? '–'} XP</span><b>{profile?.coins ?? '–'} coins</b></Link>
          <Courtyard/>
          <div className="mh-launch">
            <Link to="/rooms" className="mh-btn"><Icon name="play"/>Quick Match Arena</Link>
            <Link to="/rooms/create" className="mh-btn"><Icon name="plus"/>Create room</Link>
            <button className="mh-btn" onClick={()=>setShowJoinModal(true)}><Icon name="rooms"/>Join room</button>
            <Link to="/leaderboard" className="mh-btn"><Icon name="rank"/>Leaderboard</Link>
            <Link to="/rulebook" className="mh-btn"><Icon name="book"/>Rulebook</Link>
          </div>
        </section>
        <section className="mh-paper directory">
          <h2>Live arena rooms · {filteredRooms.length}</h2>
          <input type="search" placeholder="Search room names" aria-label="Search room names" value={query} onChange={e=>setQuery(e.target.value)}/>
          <div className="mh-options">{(['all','waiting','live'] as const).map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div>
          <div className="room-list">{error?<button className="mh-btn" onClick={refetch}>Couldn’t load rooms · Retry</button>:isLoading?<p>Scanning active arenas…</p>:showEmptyState?<EmptyRoomsState/>:
            filteredRooms.map(room=><Link key={room.id} to={'/rooms/'+room.id}>
              <RoomCard name={room.name} mode={room.gameMode==='classic'?'Classic':'Progression'} rounds={room.roundCount?room.roundCount+' rounds':'Infinite'} status={room.status==='waiting'?'Waiting':'Live'} players={room.playerCount+' / '+room.maxPlayers}/>
            </Link>)}</div>
        </section>
      </main>

      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md" onClick={() => { setShowJoinModal(false); setJoinCode('') }}>
          <div className="w-full max-w-md rounded-3xl border border-w-border bg-w-surface p-6 shadow-tactile-lg relative animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => { setShowJoinModal(false); setJoinCode('') }}
              aria-label="Close join room" className="absolute top-5 right-5 text-w-text-3 hover:text-w-text transition-colors font-display text-sm font-black"
            >
              <Icon name="close"/>
            </button>

            <img src="/invitation.svg" alt="" className="h-28 mx-auto"/><h2 className="mb-1 font-display text-xl font-black">
              Join <span className="text-w-orange">Room</span>
            </h2>
            <p className="mb-5 text-xs text-w-text-2">
              Enter the room code shared by the host.
            </p>

            <div className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-w-text-2">Room Code</span>
                <input
                  name="roomCode"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="WHL-ABCD"
                  disabled={joinMutation.isPending}
                  className="w-full rounded-2xl border border-w-border bg-w-bg px-4 py-3 text-xs text-w-text outline-none focus:border-w-orange transition-colors placeholder:text-w-text-3 uppercase tracking-widest font-bold disabled:opacity-50"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && joinCode.trim().length > 0 && !joinMutation.isPending) {
                      joinMutation.mutate(joinCode.trim())
                    }
                  }}
                />
              </label>

              <button
                type="button"
                disabled={joinCode.trim().length === 0 || joinMutation.isPending}
                onClick={() => joinMutation.mutate(joinCode.trim())}
                className="w-full rounded-2xl bg-gradient-to-r from-w-orange to-w-yellow hover:from-w-orange/95 hover:to-w-yellow/95 px-4 py-3.5 font-display text-sm font-black text-w-surface shadow-tactile-md hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-w-orange transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {joinMutation.isPending ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-w-surface" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Joining…
                  </>
                ) : (
                  <>
                    <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                      <path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                    </svg>
                    Join Room
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="hidden md:block mt-12 text-center border-t border-w-border/40 py-6 text-xs text-w-text-3">
        <span>© 2026 Wahala Entertainment. All rights reserved.</span>
      </footer>
    </div>
  )
}
