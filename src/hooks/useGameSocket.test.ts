// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { useGameSocket } from './useGameSocket'
import { useGameStore } from '../store/gameStore'
import { useAuthStore } from '../store/authStore'
import { useToastStore } from '../store/toastStore'
import type { GameState } from '../types/game'
const dep=vi.hoisted(()=>({profile:vi.fn(),connect:vi.fn(),disconnect:vi.fn(),on:vi.fn(),off:vi.fn(),emit:vi.fn(),isConnected:vi.fn(()=>false)}))
vi.mock('../services/profileService',()=>({profileService:{getMyProfile:dep.profile}}))
vi.mock('../services/socketService',()=>({socketService:dep}))
afterEach(()=>{cleanup();vi.clearAllMocks();vi.unstubAllGlobals();useToastStore.getState().clearToasts();useGameStore.getState().resetGame()})
it('checks the existing API session before opening a fresh authenticated socket',async()=>{
  let finish!:()=>void
  dep.profile.mockImplementation(()=>new Promise<void>(resolve=>{finish=resolve}))
  renderHook(()=>useGameSocket({gameId:'g'}))
  expect(dep.profile).toHaveBeenCalledOnce()
  expect(dep.connect).not.toHaveBeenCalled()
  await act(async()=>{finish();await Promise.resolve()})
  expect(dep.connect).toHaveBeenCalledWith('g')
})
it('announces peer departure and return without changing their active status', () => {
  dep.isConnected.mockReturnValue(true)
  useAuthStore.setState({ user: { id:'me', username:'Me', email:'me@example.com' } })
  const state: GameState = { gameId:'g',roomId:'r',mode:'classic',round:1,totalRounds:null,phase:'roundActive',
    turnPhase:'awaitingPlay',status:'active',currentTurnPlayerId:'other',turnOrder:['me','other'],isClockwise:true,
    players:[{userId:'other',username:'Tobi',cardCount:4,status:'active',class:'wall',previousClass:null,
      abilityUsed:false,activeShield:false,comboBoostActive:false,cardValueSum:20,cumulativeScore:0}],
    playerHands:{},market:[],discardPile:[],activeCard:null,declaredSuit:null,activeRules:[],reactionWindow:null,timerSeconds:null,winnerId:null }
  useGameStore.getState().setGameState(state)
  renderHook(()=>useGameSocket({gameId:'g'}))
  const disconnect = dep.on.mock.calls.find(([name])=>name==='player:disconnected')![1]
  const reconnect = dep.on.mock.calls.find(([name])=>name==='player:reconnected')![1]
  act(()=>{disconnect({gameId:'other-game',playerId:'other'});disconnect({gameId:'g',playerId:'unknown'})})
  expect(useToastStore.getState().toasts).toHaveLength(0)
  act(()=>{disconnect({gameId:'g',playerId:'other'});disconnect({gameId:'g',playerId:'other'})})
  expect(useToastStore.getState().toasts).toHaveLength(1)
  expect(useToastStore.getState().toasts[0].message).toMatch(/60 seconds/i)
  expect(useGameStore.getState().gameState?.players[0]).toMatchObject({connected:false,status:'active',cardCount:4})
  act(()=>reconnect({gameId:'g',userId:'other'}))
  expect(useGameStore.getState().gameState?.players[0].connected).toBe(true)
  expect(useToastStore.getState().toasts).toHaveLength(2)
})
it('refreshes authoritative state on foreground without replaying moves and throttles rapid resumes', () => {
  dep.isConnected.mockReturnValue(true)
  Object.defineProperty(document,'visibilityState',{configurable:true,value:'visible'})
  const ui=renderHook(()=>useGameSocket({gameId:'g'}))
  dep.emit.mockClear()
  act(()=>{document.dispatchEvent(new Event('visibilitychange'));document.dispatchEvent(new Event('visibilitychange'))})
  expect(dep.emit.mock.calls).toEqual([['game:state:request',{gameId:'g'}]])
  ui.unmount(); dep.emit.mockClear()
  document.dispatchEvent(new Event('visibilitychange'))
  expect(dep.emit).not.toHaveBeenCalled()
})
it('announces an intentional departure once from authoritative snapshots', () => {
  dep.isConnected.mockReturnValue(true)
  useAuthStore.setState({ user: { id:'me',username:'Me',email:'me@example.com' } })
  const state: GameState = {gameId:'g',roomId:'r',mode:'classic',round:1,totalRounds:null,phase:'roundActive',turnPhase:'turnStart',status:'active',
    currentTurnPlayerId:'me',turnOrder:['me','other'],isClockwise:true,players:[{userId:'other',username:'Tobi',cardCount:2,status:'active',class:'wall',previousClass:null,abilityUsed:false,activeShield:false,comboBoostActive:false,cardValueSum:6,cumulativeScore:0}],
    playerHands:{},market:[],discardPile:[],activeCard:null,declaredSuit:null,activeRules:[],reactionWindow:null,timerSeconds:null,winnerId:null}
  useGameStore.getState().setGameState(state)
  renderHook(()=>useGameSocket({gameId:'g'}))
  const snapshot = dep.on.mock.calls.find(([name])=>name==='game:stateSnapshot')![1]
  const next={...state,players:state.players.map(p=>({...p,hasLeft:true,status:'eliminated',connected:false}))}
  act(()=>{snapshot(next);snapshot(next)})
  expect(useToastStore.getState().toasts).toHaveLength(1)
  expect(useToastStore.getState().toasts[0].message).toMatch(/Tobi.*left/i)
  useGameStore.getState().resetGame();useToastStore.getState().clearToasts()
  act(()=>snapshot(next))
  expect(useToastStore.getState().toasts).toHaveLength(0)
})
