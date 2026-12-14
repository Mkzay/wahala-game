import { Icon } from '../components/ui/Icon'
import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useGameSocket } from '../hooks/useGameSocket'
import { useGamePhaseRouting } from '../hooks/useGamePhaseRouting'
import { useGameStore } from '../store/gameStore'
import { useAuthStore } from '../store/authStore'
import { socketService } from '../services/socketService'
import { mapCard, suitMap } from '../utils/cardMapper'
import {
  GameCard,
  CircleSuitGlyph,
  TriangleSuitGlyph,
  CrossSuitGlyph,
  SquareSuitGlyph,
  StarSuitGlyph,
} from '../components/game/GameCard'
import { GameBoardTable } from '../components/game/GameBoardTable'
import { HandBrowser } from '../components/game/HandBrowser'
import { AbilitiesPanel } from '../components/game/AbilitiesPanel'
import { ConfirmModal } from '../components/ui/ConfirmModal'
import type { CardType } from '../components/game/GameCard'
import { toast } from '../store/toastStore'
import { playUiSound } from '../lib/sound'
import type { ClassName } from '../components/game/AbilitiesPanel'
import { useWebMcp } from '../hooks/useWebMcp'
import { profileService } from '../services/profileService'
import { useLeaveTable } from '../hooks/useLeaveTable'

export default function GameBoard() {
  const { gameId = '' } = useParams()
  useGameSocket({ gameId, enabled: gameId.length > 0 })
  useGamePhaseRouting()
  useWebMcp({ gameId, enabled: gameId.length > 0 })
  const gameState = useGameStore((s) => s.gameState)
  const { isLeaving, leaveTable } = useLeaveTable(gameState?.roomId ?? '')
  const isConnected = useGameStore((s) => s.isConnected)
  const user = useAuthStore((s) => s.user)
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [pendingWhotCard, setPendingWhotCard] = useState<CardType | null>(null)
  const [shakingCardId, setShakingCardId] = useState<string | null>(null)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const navigate = useNavigate()
  const userId = user?.id ?? ''
  const players = gameState?.players ?? []
  const activeCard = gameState?.activeCard ? mapCard(gameState.activeCard) : null
  const myHand: CardType[] = (gameState?.playerHands?.[userId] ?? []).map(mapCard)
  const currentTurnPlayerId = gameState?.currentTurnPlayerId ?? null
  const isMyTurn = currentTurnPlayerId === userId
  const reactionPending = Boolean(gameState?.reactionWindow)
  const canAct = isMyTurn && !reactionPending && isConnected && !isLeaving
  const myPlayer = players.find((p) => p.userId === userId)
  const isSpectator = !myPlayer
  const roundLabel = gameState?.totalRounds
    ? `${gameState.round} / ${gameState.totalRounds}`
    : `${gameState?.round ?? 1}`

  const rules = useRef<HTMLDialogElement>(null)
  const activity = useRef<HTMLDialogElement>(null)
  const pendingTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [powerPending,setPowerPending] = useState(false)
  const [powerFeedback,setPowerFeedback] = useState<string|null>(null)
  const actorKey = 'wahala-public-actors:'+gameId
  const [actorState,setActorState] = useState<{gameId:string;names:Record<string,string>}>(()=>({gameId,names:readActors(actorKey)}))
  const actors = actorState.gameId===gameId?actorState.names:readActors(actorKey)
  useEffect(()=>{
    const reject = (payload:{message?:string})=>{
      if (!pendingTimer.current) return
      clearTimeout(pendingTimer.current)
      pendingTimer.current=null
      setPowerPending(false)
      setPowerFeedback(payload.message || 'Power was not accepted. Try again on your turn.')
    }
    const confirm=(payload:{game?:{gameId:string;players:Array<{userId:string;abilityUsed:boolean}>}})=>{
      if (!pendingTimer.current || payload.game?.gameId!==gameId || !payload.game.players.some(p=>p.userId===userId && p.abilityUsed)) return
      clearTimeout(pendingTimer.current)
      pendingTimer.current=null
      setPowerPending(false)
      setPowerFeedback('Power confirmed')
      playUiSound('power')
    }
    socketService.on('game:error',reject)
    socketService.on('game:stateSnapshot',confirm)
    return ()=>{socketService.off('game:error',reject);socketService.off('game:stateSnapshot',confirm);if(pendingTimer.current)clearTimeout(pendingTimer.current)}
  },[gameId,userId])
  useEffect(()=>{
    const remember = (event:{gameId?:string;playedBy?:string;card?:{id:string}})=>{
      if(event.gameId && event.gameId!==gameId)return
      const name = useGameStore.getState().gameState?.players.find(p=>p.userId===event.playedBy)?.username
      const id = event.card?.id
      if(id && name)setActorState(old=>{
        const names={...(old.gameId===gameId?old.names:readActors(actorKey)),[id]:name}
        const bounded=Object.fromEntries(Object.entries(names).slice(-300))
        try{sessionStorage.setItem(actorKey,JSON.stringify(bounded))}catch{/* Optional public history cache. */}
        return {gameId,names:bounded}
      })
    }
    socketService.on('game:card:played',remember)
    return ()=>socketService.off('game:card:played',remember)
  },[gameId,actorKey])

  const requestState = () => socketService.emit('game:state:request', { gameId })

  const isPlayable = (card: CardType) => {
    if (!canAct) return false
    if (
      (gameState?.pendingPenalty ?? 0) > 0 &&
      card.value !== (gameState?.pendingPenaltyType === 'pick_2' ? 2 : 5)
    ) {
      return false
    }
    if (!activeCard) return true
    const currentSuit = gameState?.declaredSuit
      ? suitMap[gameState.declaredSuit] ?? gameState.declaredSuit.toLowerCase()
      : activeCard.suit
    return (
      card.suit === 'whot' ||
      card.value >= 20 ||
      card.suit === currentSuit ||
      card.value === activeCard.value
    )
  }

  const handlePlayCard = (card: CardType) => {
    if (!canAct) {
      playUiSound('error')
      toast.warning(reactionPending?'Waiting for the penalty response.':'The table is waiting on another contender.', 'Action unavailable')
      return
    }
    if (!isPlayable(card)) {
      playUiSound('error')
      setShakingCardId(card.id)
      window.setTimeout(() => setShakingCardId(null), 450)
      toast.error(
        `Match ${activeCard?.suit ?? 'the active suit'} or ${activeCard?.value ?? 'the active value'} to play this card.`,
        'Move Rejected'
      )
      return
    }
    if (card.suit === 'whot' || card.value >= 20) {
      playUiSound('tap')
      setPendingWhotCard(card)
      return
    }
    playUiSound('thud')
    socketService.emit('game:card:play', { gameId, cardId: card.id })
    setSelectedCardId(null)
    window.setTimeout(requestState, 250)
  }

  const handleSelectDeclaredSuit = (suit: string) => {
    if (!pendingWhotCard) return
    playUiSound('thud')
    socketService.emit('game:card:play', {
      gameId,
      cardId: pendingWhotCard.id,
      declaredSuit: suit,
    })
    setPendingWhotCard(null)
    setSelectedCardId(null)
    window.setTimeout(requestState, 250)
  }

  const handleDrawCard = () => {
    if (!canAct) return
    // Market riffle on draw
    playUiSound('riffle')
    socketService.emit('game:card:draw', { gameId })
    window.setTimeout(requestState, 250)
  }

  const handleActivateAbility = (abilityName: string, targetUserId?:string) => {
    if (!canAct || powerPending || myPlayer?.abilityUsed) return
    setPowerPending(true)
    setPowerFeedback('Power requested · waiting for confirmation')
    pendingTimer.current=setTimeout(()=>{
      pendingTimer.current=null
      setPowerPending(false)
      setPowerFeedback('Confirmation delayed. Check the table before retrying.')
      requestState()
    },8000)
    socketService.emit('game:ability:use', { gameId, abilityId: abilityName, ...(targetUserId?{targetId:targetUserId}:{}) })
    window.setTimeout(requestState, 250)
  }

  const handleReactionResponse = (agree: boolean) => {
    playUiSound(agree ? 'power' : 'tap')
    socketService.emit('game:reaction:respond', {
      gameId,
      action: agree ? 'reflect' : 'absorb',
    })
  }

  if (!gameState) {
    return (
      <div className="grid min-h-screen place-items-center bg-w-bg text-w-text">
        <div className="text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-w-orange to-w-yellow font-display text-2xl font-black text-[#fffdf8] shadow-glow-orange animate-pulse">
            W
          </div>
          <p className="mt-4 text-xs font-black uppercase tracking-[0.24em] text-w-text-3">
            Opening the Parlor
          </p>
          <p className="mt-2 text-xs text-w-text-2">Synchronising the table state…</p>
          <button className="mh-btn mt-4" onClick={()=>void profileService.getMyProfile().then(()=>window.location.reload()).catch(()=>toast.error('Could not restore this session. Return home or sign in again.'))}>Refresh session and reconnect</button>
          <button className="mh-btn mt-4" onClick={()=>navigate('/home')}>Return home</button>
        </div>
      </div>
    )
  }

  const selected = myHand.find(card => card.id === selectedCardId)
  const revealedHands = !isSpectator ? players.filter(p=>p.userId!==userId).map(p=>({
    player:p,cards:(gameState.playerHands[p.userId]??[]).filter(c=>c.suit.toLowerCase()!=='hidden' && c.number>0),
  })).filter(h=>h.cards.length>0) : []
  const moves = (gameState.discardPile ?? []).slice(-30).reverse().map(mapCard)
  const latest = activeCard ? (actors[activeCard.id] ? actors[activeCard.id]+' played ' : 'On top: ')+activeCard.suit+' '+activeCard.value : 'Dealing cards…'
  return (
    <main className={'match-view'+(isSpectator?' watching':'')}>
      <header className="match-hud">
        <button className="mh-btn" onClick={()=>setShowLeaveConfirm(true)} aria-label="Leave table"><Icon name="logout"/></button>
        <span className="mh-logo">WAHALA!</span>
        <span className="mode">{gameState.mode}</span>
        <span className="connection-status" data-connected={isConnected} role="status">{isConnected?'Connected':'Reconnecting'}</span>
        <b>Round {roundLabel}</b>
        <button className="mh-btn activity-button" aria-label="Open move history" onClick={()=>activity.current?.showModal()}><Icon name="history"/></button>
        <button className="mh-btn" aria-label="Table rules" onClick={()=>rules.current?.showModal()}><Icon name="book"/>{gameState.activeRules.length || ''}</button>
      </header>
      <div className="stage">
        <GameBoardTable
          latest={latest} penalty={gameState.pendingPenalty || gameState.reactionWindow?.penaltyAmount || 0}
          players={players} currentTurnPlayerId={currentTurnPlayerId} activeCard={activeCard}
          marketCount={gameState.market?.length ?? 0}
          reactionWindowEndsAtMs={gameState.reactionWindow?.expiresAtMs ?? null}
          reactionWindowTargetId={gameState.reactionWindow?.targetUserId ?? null}
          reactionWindowAttackerId={gameState.reactionWindow?.attackerUserId ?? null}
          onDrawCard={handleDrawCard} onReactionResponse={handleReactionResponse}
          localUserId={userId} declaredSuit={gameState.declaredSuit}
          turnTimerSeconds={gameState.timerSeconds}
          marketTopCard={!isSpectator && gameState.market?.[0] && gameState.market[0].suit.toLowerCase()!=='hidden' ? mapCard(gameState.market[0]):null}
          isSpectator={isSpectator}
        />
        <aside className="journal">
          <h2><Icon name="book"/>Move log</h2>
          <ol aria-label="Public plays, latest first">
            <li role="status"><b>Latest</b>{latest}</li>
            {moves.filter(card=>card.id!==activeCard?.id).map((card,i)=><li key={card.id}><b>#{moves.length-i-1}</b>
              {actors[card.id] ? actors[card.id]+' played ': 'Discard · '}{card.suit} {card.value}</li>)}
          </ol>
          {isSpectator ? <footer><strong>Watching live</strong><p>{players.length} players · {gameState.mode}</p>
            <button className="mh-btn" onClick={()=>navigate('/rooms')}>Find another room</button></footer> :
            <AbilitiesPanel classNameType={(myPlayer.class as ClassName|null)??'joker'} abilityUsed={myPlayer.abilityUsed}
              pending={powerPending} feedback={powerFeedback} opponents={players.filter(p=>p.userId!==userId && p.status==='active')}
              hand={myHand} onActivateAbility={handleActivateAbility} isMyTurn={canAct}/>}
        </aside>
        {!isSpectator && <section className="rack">
          <div><strong>{myPlayer.username}</strong><span>Your hand · {myHand.length}</span></div>
          <HandBrowser cardCount={myHand.length}>
            {myHand.map(card=><GameCard key={card.id} card={card} size="sm" isPlayable={isPlayable(card)}
              isSelected={selected===card} isShaking={shakingCardId===card.id}
              onClick={()=>{if(selected===card || !isPlayable(card))handlePlayCard(card)
                else {playUiSound('slide');setSelectedCardId(card.id)}}}/>)}
            {!myHand.length && <p>Hand empty · Round ending</p>}
          </HandBrowser>
          <div>{selected && isPlayable(selected) ?
            <button className="mh-btn" onClick={()=>handlePlayCard(selected)}>Play {selected.suit} {selected.value}</button> :
            <small>{reactionPending?'Waiting for penalty response':isMyTurn?'Select a card or draw one':'Opponent’s turn'}</small>}</div>
        </section>}
      </div>
      {revealedHands.length>0 && <section className="revealed-hands" aria-label="Revealed hands">
        <details open><summary>Revealed hands</summary><p>Cards shared with you by the current game state.</p>
        {revealedHands.map(h=><div className="revealed-hand" key={h.player.userId}><h3>{h.player.username}</h3>
          <div className="revealed-cards">{h.cards.map((c,i)=><GameCard key={c.id+'-'+i} card={mapCard(c)} size="sm" isPlayable={false}/>)}</div></div>)}
        </details>
      </section>}
      <dialog ref={activity} className="mh-dialog activity-dialog" aria-label="Public move history">
        <button className="mh-btn dialog-close" aria-label="Close move history" onClick={()=>activity.current?.close()}><Icon name="close"/></button>
        <h2>Public move history</h2><p>Observed plays are retained on this browser tab. Earlier unobserved plays show their card only.</p>
        <ol>{moves.map(card=><li key={card.id}>{actors[card.id]?actors[card.id]+' played ':'Discard · '}{card.suit} {card.value}</li>)}</ol>
      </dialog>
      <dialog ref={rules} className="mh-dialog" aria-label="Table rules">
        <button aria-label="Close" className="mh-btn float-right" onClick={()=>rules.current?.close()}><Icon name="close"/></button>
        <h2>Table rules</h2><p>Match the shape or number. Select twice to play, or draw from the Market.</p>
        <h3>Chaos laws · {gameState.activeRules.length}</h3>
        {gameState.activeRules.map(rule=><p key={rule.ruleId}><b>{rule.name}</b> · {rule.description}</p>)}
      </dialog>
      {/* Disconnect Reconnecting Modal */}
      {!isConnected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#022c25]/80 p-5 backdrop-blur-md">
          <div className="game-panel max-w-sm rounded-3xl p-6 text-center border-2 border-w-danger">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-w-danger/15 text-2xl text-w-danger">
              !
            </div>
            <h2 className="mt-4 font-display text-lg font-black">Link Interrupted</h2>
            <p className="mt-2 text-xs leading-relaxed text-w-text-2">
              The parlor is synchronising with the table. Your state will restore automatically.
            </p>
            <button
              type="button"
              onClick={() => {
                socketService.connect(gameId)
                window.setTimeout(requestState, 500)
              }}
              className="mt-5 w-full rounded-xl bg-w-orange px-4 py-3 font-display text-xs font-black text-[#fffdf8] shadow-glow-orange transition-transform duration-160 hover:scale-[1.02] active:scale-[0.97]"
            >
              Reconnect to Table
            </button>
          </div>
        </div>
      )}
      {/* Whot 20 Suit Declaration Modal - Non-blocking above visible hand */}
      {pendingWhotCard && (
        <>
          {/* Full-screen backdrop */}
          <div
            className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[3px] animate-fade-in"
            onClick={() => setPendingWhotCard(null)}
          />
          <div className="fixed inset-0 z-[60] grid place-items-center p-4 pointer-events-none">
            <div className="pointer-events-auto w-full max-w-sm animate-pop-in">
              <div className="rounded-[24px] border-2 border-w-yellow bg-[#064e43]/95 p-5 text-center shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-6">
                <span className="text-[10px] font-black uppercase tracking-[0.22em] text-w-yellow">
                  Wahala Wildcard
                </span>
                <h3 className="mt-1 font-display text-xl font-black text-[#fffdf8]">
                  Call a shape
                </h3>
                <p className="mt-1 text-xs text-[#ebd9b7]/80">
                  Choose the next shape.
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
                  {[
                    {
                      name: 'Circle',
                      glyph: <CircleSuitGlyph size={36} />,
                      bg: 'bg-[#059669]/20 border-[#059669] text-[#10b981] hover:bg-[#059669]/35 hover:border-[#34d399]',
                    },
                    {
                      name: 'Triangle',
                      glyph: <TriangleSuitGlyph size={36} />,
                      bg: 'bg-[#0284c7]/20 border-[#0284c7] text-[#38bdf8] hover:bg-[#0284c7]/35 hover:border-[#7dd3fc]',
                    },
                    {
                      name: 'Cross',
                      glyph: <CrossSuitGlyph size={36} />,
                      bg: 'bg-[#e11d48]/20 border-[#e11d48] text-[#fb7185] hover:bg-[#e11d48]/35 hover:border-[#fda4af]',
                    },
                    {
                      name: 'Square',
                      glyph: <SquareSuitGlyph size={36} />,
                      bg: 'bg-[#7c3aed]/20 border-[#7c3aed] text-[#a78bfa] hover:bg-[#7c3aed]/35 hover:border-[#c4b5fd]',
                    },
                    {
                      name: 'Star',
                      glyph: <StarSuitGlyph size={36} />,
                      bg: 'bg-[#d97706]/20 border-[#d97706] text-[#fbbf24] hover:bg-[#d97706]/35 hover:border-[#fde047]',
                    },
                  ].map((s) => (
                    <button
                      key={s.name}
                      type="button"
                      aria-label={`Demand ${s.name}`}
                      onClick={() => handleSelectDeclaredSuit(s.name)}
                      className={`flex flex-col h-16 items-center justify-center rounded-2xl border-2 ${s.bg} p-2 transition-all duration-160 hover:scale-110 active:scale-95 shadow-md sm:h-16`}
                    >
                      {s.glyph}{s.name}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setPendingWhotCard(null)}
                  className="mt-4 text-[10px] font-bold uppercase tracking-wider text-[#ebd9b7]/60 hover:text-[#ebd9b7]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </>
      )}
      {/* Leave Game Confirmation Modal */}
      <ConfirmModal
        open={showLeaveConfirm}
        title="Leave Table?"
        message={isSpectator ? 'Stop watching and return to Home?' : 'Leaving forfeits your place in this match. If only one player remains, they win. Otherwise, the others continue.'}
        confirmLabel={isLeaving ? 'Leaving…' : 'Leave'}
        busy={isLeaving}
        cancelLabel="Stay"
        variant="warning"
        onConfirm={async () => {
          if (isLeaving) return
          if (isSpectator) { navigate('/home'); return }
          try { await leaveTable(); navigate('/home') }
          catch (error) { toast.error(error instanceof Error ? error.message : 'Could not leave the match. Please retry.', 'Still at the table') }
        }}
        onCancel={() => setShowLeaveConfirm(false)}
      />
    </main>
  )
}

function readActors(key:string):Record<string,string>{
  try{
    const value:unknown=JSON.parse(sessionStorage.getItem(key)||'{}')
    if(!value || typeof value!=='object' || Array.isArray(value))return {}
    return Object.fromEntries(Object.entries(value).filter(([id,name])=>id.length<150 && typeof name==='string' && name.length<100).slice(-300))
  }catch{return {}}
}
