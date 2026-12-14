import { useEffect } from 'react'
import { socketService } from '../services/socketService'
import { useGameState } from './useGameState'
import { devLog } from '../store/devLogStore'
import { toast } from '../store/toastStore'
import { useGameStore } from '../store/gameStore'
import { useAuthStore } from '../store/authStore'
import { profileService } from '../services/profileService'
import type { GameState } from '../types/game'

let disconnectTimer:ReturnType<typeof setTimeout>|null=null

interface UseGameSocketOptions {
  gameId: string
  enabled?: boolean
}

interface UseGameSocketResult {
  isConnected: boolean
}

export function useGameSocket({
  gameId,
  enabled = true,
}: UseGameSocketOptions): UseGameSocketResult {
  const {
    isConnected,
    setConnected,
    applyStateSnapshot,
    onCardPlayed,
  } = useGameState()

  useEffect(() => {
    if (!enabled || gameId.length === 0) {
      return
    }

    if(disconnectTimer){clearTimeout(disconnectTimer);disconnectTimer=null}
    let disposed=false

    const requestStateSnapshot = () => {
      socketService.emit('game:state:request', { gameId })
    }
    let lastForegroundSync = 0
    const handleForeground = () => {
      if (document.visibilityState !== 'visible' || !socketService.isConnected() || Date.now() - lastForegroundSync < 4000) return
      lastForegroundSync = Date.now()
      requestStateSnapshot()
    }
    document.addEventListener('visibilitychange', handleForeground)

    const handleConnect = () => {
      setConnected(true)
      devLog.socket(`Socket connected to gameId: ${gameId}`)
      requestStateSnapshot()
    }

    const handleDisconnect = () => {
      setConnected(false)
      devLog.socket(`Socket disconnected from gameId: ${gameId}`)
    }

    const handleGameError = (payload: { message: string }) => {
      devLog.socket(`[WS Error] ${payload?.message ?? 'Game error'}`)
      if (payload?.message) {
        toast.error(payload.message, 'Move Rejected')
      }
    }
    const handleReward=(payload:{gameId:string;userId:string;xp:number;coins:number})=>{
      if(payload.gameId===gameId && payload.userId===useAuthStore.getState().user?.id)useGameStore.getState().recordRoundReward(payload)
    }
    const handleSnapshot = (payload: GameState | { game: GameState }) => {
      const next = 'game' in payload ? payload.game : payload
      if (next.gameId !== gameId) return
      const previous = useGameStore.getState().gameState
      if (previous?.gameId === gameId) {
        for (const player of next.players ?? []) {
          if (player.hasLeft && player.userId !== useAuthStore.getState().user?.id && previous.players.some(p => p.userId === player.userId && !p.hasLeft)) {
            toast.info(`${player.username} left the match.`, 'Player left')
          }
        }
      }
      applyStateSnapshot(payload)
    }
    const handlePlayerDisconnected = (payload: { gameId: string; playerId: string }) => {
      const state = useGameStore.getState().gameState
      if (payload.gameId !== gameId || state?.gameId !== gameId || payload.playerId === useAuthStore.getState().user?.id) return
      const player = state.players.find(p => p.userId === payload.playerId)
      if (!player || player.connected === false) return
      useGameStore.getState().onPlayerDisconnected(payload)
      toast.warning(`${player.username} lost connection. They have 60 seconds to reconnect before forfeiting.`, 'Player disconnected')
    }
    const handlePlayerReconnected = (payload: { gameId: string; userId: string }) => {
      const store = useGameStore.getState()
      const state = store.gameState
      if (payload.gameId !== gameId || state?.gameId !== gameId) return
      const player = state.players.find(p => p.userId === payload.userId)
      if (!player || player.connected !== false) return
      store.setGameState({ ...state, players: state.players.map(p => p.userId === payload.userId ? { ...p, connected: true, reconnectUntilMs: null } : p) })
      if (payload.userId !== useAuthStore.getState().user?.id) toast.info(`${player.username} is back at the table.`, 'Player reconnected')
    }

    const start=()=>{
    if(disposed)return
    socketService.connect(gameId)
    socketService.on('connect', handleConnect)
    socketService.on('disconnect', handleDisconnect)
    socketService.on('game:stateSnapshot', handleSnapshot)
    socketService.on('game:card:played', onCardPlayed)
    socketService.on('game:error', handleGameError)
    socketService.on('round:xp:awarded',handleReward)
    socketService.on('player:disconnected', handlePlayerDisconnected)
    socketService.on('player:reconnected', handlePlayerReconnected)

    if (socketService.isConnected()) {
      handleConnect()
    }
    }
    // The existing HTTP interceptor refreshes expired sessions. No token/password
    // rules are duplicated in the socket layer.
    if(socketService.isConnected())start()
    else void profileService.getMyProfile().then(start).catch(()=>{
      if(!disposed){setConnected(false);toast.error('Unable to restore the session. Retry from the table or sign in again.','Connection unavailable')}
    })

    return () => {
      disposed=true
      document.removeEventListener('visibilitychange', handleForeground)
      socketService.off('connect', handleConnect)
      socketService.off('disconnect', handleDisconnect)
      socketService.off('game:stateSnapshot', handleSnapshot)
      socketService.off('game:card:played', onCardPlayed)
      socketService.off('game:error', handleGameError)
      socketService.off('round:xp:awarded',handleReward)
      socketService.off('player:disconnected', handlePlayerDisconnected)
      socketService.off('player:reconnected', handlePlayerReconnected)
      // A phase change remounts the hook in the same React commit. Keep that
      // authenticated connection; disconnect only if no next phase takes it over.
      disconnectTimer=setTimeout(()=>{socketService.disconnect();disconnectTimer=null},0)
    }
  }, [
    enabled,
    gameId,
    setConnected,
    applyStateSnapshot,
    onCardPlayed,
  ])

  return { isConnected }
}
