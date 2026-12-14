import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useGameSocket } from '../hooks/useGameSocket'
import { useGamePhaseRouting } from '../hooks/useGamePhaseRouting'
import { useGameStore } from '../store/gameStore'
import { useAuthStore } from '../store/authStore'
import { socketService } from '../services/socketService'
import { toast } from '../store/toastStore'
import { playUiSound } from '../lib/sound'
import { useWebMcp } from '../hooks/useWebMcp'

type ClassName = 'The Joker' | 'The Wall' | 'The Striker' | 'The Mastermind'

interface ClassDetail {
  id: ClassName
  shortName: string
  lore: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  chaosLevel: number

}

const classIdMap: Record<ClassName, string> = {
  'The Joker': 'joker',
  'The Wall': 'wall',
  'The Striker': 'striker',
  'The Mastermind': 'mastermind',
}

export default function ClassSelection() {
  const { gameId = '' } = useParams()

  useGameSocket({ gameId, enabled: gameId.length > 0 })
  useGamePhaseRouting()
  useWebMcp({ gameId, enabled: gameId.length > 0 })

  const gameState = useGameStore((s) => s.gameState)
  const user = useAuthStore((s) => s.user)

  const myPlayer = gameState?.players?.find((p) => p.userId === user?.id)
  const isSpectator = !myPlayer
  const currentSelected = myPlayer?.class

  const [selected, setSelected] = useState<ClassName | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSelectClass = (id: ClassName) => {
    setSelected(id)
    playUiSound('slide')
  }

  const handleLockIn = () => {
    if (!selected || !gameId) return
    setIsSubmitting(true)
    playUiSound('power')

    const className = classIdMap[selected]
    socketService.emit('round:class:select', { gameId, className })
    toast.success('Waiting for confirmation…', 'Class submitted')

    setTimeout(() => setIsSubmitting(false), 2000)
  }

  const classDetails: ClassDetail[] = [
    {
      id: 'The Joker',
      shortName: 'Chaos Trickster',
      lore: 'The agent of sheer unpredictability. Rules warp and twist under their presence.',
      difficulty: 'Medium',
      chaosLevel: 5,

    },
    {
      id: 'The Wall',
      shortName: 'Iron Fortress',
      lore: 'Unmovable defensive bastion. They absorb penalties and redirect trouble back to opponents.',
      difficulty: 'Easy',
      chaosLevel: 1,

    },
    {
      id: 'The Striker',
      shortName: 'Relentless Blade',
      lore: 'Aggressive card offensive. Rapid blitz of matching numbers to empty hands before opponents blink.',
      difficulty: 'Hard',
      chaosLevel: 4,

    },
    {
      id: 'The Mastermind',
      shortName: 'Grand Tactician',
      lore: 'Scholar who plays with perfect prescience. Sees deck trajectories before cards arrive on the felt.',
      difficulty: 'Medium',
      chaosLevel: 3,

    },
  ]

  const choice = classDetails.find(c=>selected ? c.id===selected : classIdMap[c.id]===currentSelected)
  return <main className="mh-draft">
    <section className="mh-paper">
      <h1>Choose your class</h1>
      <p>Round {gameState?.round ?? 1} · {choice?.shortName ?? 'Choose a contender'}</p>
      <img src={choice?'/class-'+classIdMap[choice.id]+'.svg':'/scenes/roster.svg'} alt=""/>
      {choice && <h2>{choice.id} · {choice.difficulty} · Chaos {choice.chaosLevel}/5</h2>}
    </section>
    <section className="mh-paper">
      <div className="mh-options">{classDetails.map(c=><button key={c.id} aria-pressed={choice===c} aria-label={'Select '+c.id+' class'} onClick={()=>handleSelectClass(c.id)}>
        <img src={'/class-'+classIdMap[c.id]+'.svg'} alt=""/>{c.id.slice(4)}
      </button>)}</div>
      {choice && <div><p>{choice.lore}</p><h2>Class powers</h2><p>{{'The Joker':'Mirror Play · Rule Twist','The Wall':'Iron Block · Hold Ground','The Striker':'Double Strike · Relentless','The Mastermind':'Mind Read · Perfect Setup'}[choice.id]}</p></div>}
      {isSpectator || currentSelected ? <div className="draft-list"><h2>Waiting for players</h2>{gameState?.players.map(p=><p key={p.userId}>{p.username} · {p.class || 'Choosing…'}</p>)}</div>:null}
      {!isSpectator && !currentSelected && <button className="mh-btn w-full" disabled={!selected||isSubmitting} onClick={handleLockIn}>{isSubmitting?'Submitting…':selected?'Lock In '+selected:'Select a class'}</button>}
    </section>
  </main>
}
