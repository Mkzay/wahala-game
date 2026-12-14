import { useEffect, useState, useRef } from 'react'
import type { GamePlayer } from '../../types/game'
import type { CardType } from './GameCard'
import { GameCard } from './GameCard'
import { playUiSound } from '../../lib/sound'

interface GameBoardTableProps {
  latest: string
  penalty: number
  players: GamePlayer[]
  currentTurnPlayerId: string | null
  activeCard: CardType | null
  marketCount: number
  reactionWindowEndsAtMs: number | null
  reactionWindowTargetId?: string | null
  reactionWindowAttackerId?: string | null
  onDrawCard: () => void
  onReactionResponse: (agree: boolean) => void
  localUserId: string
  declaredSuit?: string | null
  turnTimerSeconds?: number | null
  marketTopCard?: CardType | null
  isSpectator?: boolean
}

export function GameBoardTable({
  latest, penalty,
  players,
  currentTurnPlayerId,
  activeCard,
  marketCount,
  reactionWindowEndsAtMs,
  reactionWindowTargetId = null,
  reactionWindowAttackerId = null,
  onDrawCard,
  onReactionResponse,
  localUserId,
  declaredSuit = null,
  turnTimerSeconds = null,
  marketTopCard = null,
  isSpectator = false,
}: GameBoardTableProps) {
  const [timeLeft, setTimeLeft] = useState(0)
  const [turnSecondsLeft, setTurnSecondsLeft] = useState<number>(turnTimerSeconds ?? 20)
  const lastActiveCardId = useRef<string | null>(null)
  const [slamActive, setSlamActive] = useState(false)
  const opponents = players.filter((player) => player.userId !== localUserId)
  const isMyTurn = currentTurnPlayerId === localUserId
  // Pending state is cleared by the server, not by the visual countdown.
  const isReactionPending = Boolean(reactionWindowEndsAtMs)
  const reactionTarget = players.find(player => player.userId === reactionWindowTargetId)
  const hasAutoDrawn = useRef(false)
  const prevCheckUpUserId = useRef<string | null>(null)
  const [reconnectClock, setReconnectClock] = useState(Date.now)
  const hasReconnectWindow = players.some(p => p.connected === false && Boolean(p.reconnectUntilMs) && !p.hasLeft)
  useEffect(() => {
    if (!hasReconnectWindow) return
    setReconnectClock(Date.now())
    const timer = window.setInterval(() => setReconnectClock(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [hasReconnectWindow])

  // Check-Up Tension: detect when any active player drops to 1 card
  const checkUpPlayer = players.find((p) => p.status === 'active' && p.cardCount === 1)
  const isMyCheckUp = checkUpPlayer?.userId === localUserId

  // Check-Up heartbeat audio tension loop (Recommendation #2)
  useEffect(() => {
    if (checkUpPlayer) {
      if (prevCheckUpUserId.current !== checkUpPlayer.userId) {
        prevCheckUpUserId.current = checkUpPlayer.userId
        playUiSound('heartbeat')
      }
      const heartbeatInterval = window.setInterval(() => {
        playUiSound('heartbeat')
      }, 3600)
      return () => window.clearInterval(heartbeatInterval)
    } else {
      prevCheckUpUserId.current = null
    }
  }, [checkUpPlayer?.userId])

  // Turn timer countdown and auto-draw trigger
  useEffect(() => {
    if (!turnTimerSeconds) return
    setTurnSecondsLeft(turnTimerSeconds)
    hasAutoDrawn.current = false

    const interval = window.setInterval(() => {
      setTurnSecondsLeft((prev) => {
        if (prev <= 0) {
          return 0
        }
        const next = prev - 1
        if (next <= 5 && next > 0) {
          playUiSound('tick')
        }
        if (next === 0 && isMyTurn && !hasAutoDrawn.current) {
          hasAutoDrawn.current = true
          onDrawCard()
        }
        return next
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [turnTimerSeconds, currentTurnPlayerId, isMyTurn, onDrawCard])

  // Card slam impact trigger when activeCard updates
  useEffect(() => {
    if (activeCard && activeCard.id !== lastActiveCardId.current) {
      lastActiveCardId.current = activeCard.id
      setSlamActive(true)
      playUiSound('thud')
      const timer = window.setTimeout(() => setSlamActive(false), 320)
      return () => window.clearTimeout(timer)
    }
  }, [activeCard?.id])

  // Reaction countdown timer with mechanical tension tick audio
  useEffect(() => {
    if (!reactionWindowEndsAtMs) {
      setTimeLeft(0)
      return
    }
    const updateTimer = () => {
      const remaining = Math.max(0, reactionWindowEndsAtMs - Date.now())
      setTimeLeft(remaining)
      if (
        remaining > 0 &&
        remaining <= 5000 &&
        Math.floor(remaining / 1000) !== Math.floor((remaining - 80) / 1000)
      ) {
        playUiSound('tick')
      }
    }
    updateTimer()
    const interval = window.setInterval(updateTimer, 80)
    return () => window.clearInterval(interval)
  }, [reactionWindowEndsAtMs])

  const turn = players.find(p=>p.userId===currentTurnPlayerId)
  const crowded = opponents.length > (isSpectator ? 4 : 3)
  const target = declaredSuit || (activeCard ? activeCard.suit+' or '+activeCard.value : '')
  return (
    <section className="pitch" aria-label="Whot table">
      <div className="felt"/>
      <div className={crowded?'seats crowded':'seats'} data-count={opponents.length}>
        {opponents.map(p=><div key={p.userId} className={'rival'+(turn===p?' current':'')}>
          <div className="backs" aria-hidden="true">{Array.from({length:Math.min(6,p.cardCount)},(_,i)=>
            <i key={i} style={{transform:'rotate('+((i-(Math.min(p.cardCount,6)-1)/2)*9)+'deg)'}}/>)}</div>
          <div className="nameplate">
            {p.class && <img alt="" src={'/class-'+p.class.toLowerCase()+'.svg'}/>}
            <span title={p.username}><strong>{p.username}</strong>{p.status==='active'?p.class:p.status}
              {p.hasLeft ? <small className="seat-offline">Left match</small> : p.connected === false && <small className="seat-offline">
                {p.reconnectUntilMs ? `Reconnect · ${Math.max(0,Math.min(60,Math.ceil((p.reconnectUntilMs-reconnectClock)/1000)))}s` : 'Disconnected'}
              </small>}</span>
            <b>{p.cardCount}<small>cards</small></b>
          </div>
          {turn===p && <em>Playing</em>}
        </div>)}
      </div>
      <p className="latest" role="status">{latest}</p>
      <div className="piles">
        <div><button type="button" disabled={!isMyTurn || isSpectator || isReactionPending} onClick={onDrawCard} aria-label={'Draw from Market · '+marketCount}>
          {marketTopCard?<GameCard card={marketTopCard} isPlayable={false}/>:<span className="back">W</span>}
        </button><b>Market · {marketCount}</b></div>
        <div>{activeCard?<div className={slamActive?'animate-card-slam':''}><GameCard card={activeCard} isPlayable={false}/></div>:<span>Dealing…</span>}
          <b>{declaredSuit?'Called '+declaredSuit:activeCard?.suit+' '+(activeCard?.value??'')}</b></div>
      </div>
      <div className="signal" role="status">
        <strong>{isReactionPending
          ? !isSpectator && reactionWindowTargetId === localUserId ? 'Your response' : 'Waiting for '+(reactionTarget?.username || 'player')+' to respond'
          : isMyTurn?'Your turn':turn?turn.username+'’s turn':'Waiting'}</strong>
        <span>{penalty?'Penalty · '+penalty:isSpectator?'Spectating':isMyTurn?'Match '+target+' or draw':'Waiting for play'}</span>
        {!!turnTimerSeconds && <b>{turnSecondsLeft}s</b>}
      </div>
      {checkUpPlayer && <div className="last-card">{isMyCheckUp?'You':checkUpPlayer.username} · Last card!</div>}
      {!!reactionWindowEndsAtMs && timeLeft>0 && <section className="counter" role="alert">
        <h2>Penalty · {penalty} cards · {Math.ceil(timeLeft/1000)}s</h2>
        <p>{players.find(p=>p.userId===reactionWindowAttackerId)?.username} → {players.find(p=>p.userId===reactionWindowTargetId)?.username}</p>
        {!isSpectator && reactionWindowTargetId===localUserId && <>
          <button className="mh-btn" onClick={()=>onReactionResponse(true)}>Reflect / Counter</button>
          <button className="mh-btn" onClick={()=>onReactionResponse(false)}>Absorb penalty</button></>}
      </section>}
    </section>
  )
}
