// @vitest-environment jsdom
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'
import { useAuthStore } from '../store/authStore'
import GameBoard from './GameBoard'
import type { GameState } from '../types/game'
const wire = vi.hoisted(()=>({emit:vi.fn(),on:vi.fn(),off:vi.fn()}))
vi.mock('../services/socketService',()=>({socketService:wire}))
vi.mock('../hooks/useGameSocket',()=>({useGameSocket:()=>({isConnected:true})}))
vi.mock('../hooks/useGamePhaseRouting',()=>({useGamePhaseRouting:()=>{}}))
vi.mock('../hooks/useWebMcp',()=>({useWebMcp:()=>{}}))
vi.mock('../lib/sound',()=>({playUiSound:vi.fn()}))
let state: GameState
const card={id:'c',number:6,suit:'Triangle',type:'normal'}
function board(){return render(<MemoryRouter initialEntries={['/game/g/board']}><Routes><Route path="/game/:gameId/board" element={<GameBoard/>}/></Routes></MemoryRouter>)}
beforeEach(()=>{
  wire.emit.mockClear()
  wire.on.mockClear()
  sessionStorage.clear()
  Object.defineProperty(HTMLDialogElement.prototype,'showModal',{configurable:true,value:function(){this.setAttribute('open','')}})
  Object.defineProperty(HTMLDialogElement.prototype,'close',{configurable:true,value:function(){this.removeAttribute('open')}})
  useAuthStore.setState({user:{id:'me',username:'Me',email:'me@example.com'}})
  state={gameId:'g',roomId:'r',mode:'progression',round:1,totalRounds:3,phase:'roundActive',turnPhase:'awaitingPlay',status:'active',currentTurnPlayerId:'me',turnOrder:['me','other'],isClockwise:true,
    players:['me','other'].map(userId=>({userId,username:userId==='me'?'Me':'Tobi',cardCount:1,status:'active',class:'mastermind',previousClass:null,abilityUsed:false,activeShield:false,comboBoostActive:false,cardValueSum:6,cumulativeScore:0})),
    playerHands:{me:[{...card,id:'mine'}],other:[card]},market:[],discardPile:[card],activeCard:card,declaredSuit:null,activeRules:[],reactionWindow:null,timerSeconds:null,winnerId:null}
  useGameStore.setState({gameState:state,isConnected:true})
})
afterEach(cleanup)
it('presents only opponent cards actually revealed in the authorized snapshot',()=>{
  const ui=board()
  expect(within(screen.getByRole('region',{name:/revealed hands/i})).getByLabelText('Triangle 6')).toBeTruthy()
  act(()=>useGameStore.setState({gameState:{...state,playerHands:{me:[card],other:[{id:'hidden',number:0,suit:'Hidden',type:'normal'}]}}}))
  expect(screen.queryByRole('region',{name:/revealed hands/i})).toBeNull()
  ui.unmount()
})
it('does not offer a play while another player is responding to a penalty',()=>{
  useGameStore.setState({gameState:{...state,reactionWindow:{targetUserId:'other',attackerUserId:'me',penaltyType:'pick_3',penaltyAmount:3,expiresAtMs:Date.now()+5000}}})
  board()
  fireEvent.click(screen.getByRole('button',{name:'Triangle 6'}))
  expect(screen.queryByRole('button',{name:'Play triangle 6'})).toBeNull()
  expect(wire.emit).not.toHaveBeenCalledWith('game:card:play',expect.anything())
})
it('retains observed public move attribution after remount',()=>{
  const ui=board()
  const callback=wire.on.mock.calls.find(([name])=>name==='game:card:played')![1]
  act(()=>callback({gameId:'g',playedBy:'other',card}))
  expect(screen.getAllByText(/Tobi played triangle 6/).length).toBeGreaterThan(0)
  ui.unmount()
  board()
  expect(screen.getAllByText(/Tobi played triangle 6/).length).toBeGreaterThan(0)
})
it('offers public history from a labeled control on the table',()=>{
  board()
  fireEvent.click(screen.getByRole('button',{name:/open move history/i}))
  expect(screen.getByRole('dialog',{name:/public move history/i})).toBeTruthy()
})
it('clears a pending power on server rejection without consuming it or a fake cooldown',()=>{
  board()
  fireEvent.click(screen.getByRole('button',{name:/mastermind powers/i}))
  fireEvent.click(screen.getByRole('button',{name:/^Mind Read/}))
  fireEvent.click(screen.getByRole('button',{name:'Reveal Tobi'}))
  expect(wire.emit).toHaveBeenCalledWith('game:ability:use',{gameId:'g',abilityId:'mind_read',targetId:'other'})
  expect(screen.getByRole('button',{name:/mastermind powers.*pending/i})).toBeTruthy()
  const reject=wire.on.mock.calls.find(([name])=>name==='game:error')![1]
  act(()=>reject({message:'Not your turn'}))
  fireEvent.click(screen.getByRole('button',{name:/mastermind powers/i}))
  expect(screen.getByRole('button',{name:/^Mind Read/}).hasAttribute('disabled')).toBe(false)
  expect(screen.getAllByText('Not your turn').length).toBeGreaterThan(0)
})
