// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import GameEnd from './GameEnd'
import { useGameStore } from '../store/gameStore'
import type { GameState } from '../types/game'
vi.mock('../hooks/useGameSocket',()=>({useGameSocket:()=>({isConnected:true})}))
vi.mock('../hooks/useGamePhaseRouting',()=>({useGamePhaseRouting:()=>{}}))
vi.mock('../hooks/useWebMcp',()=>({useWebMcp:()=>{}}))
vi.mock('../lib/sound',()=>({playUiSound:vi.fn()}))
afterEach(()=>{cleanup();useGameStore.getState().resetGame()})
it('waits for finalized server results rather than displaying a provisional zero-score champion',()=>{
  const state={phase:'gameEnded',status:'active',players:[],winnerId:null} as unknown as GameState
  useGameStore.setState({gameState:state})
  render(<MemoryRouter><GameEnd/></MemoryRouter>)
  expect(screen.getByRole('status').textContent).toMatch(/finaliz/i)
  expect(screen.queryByText('Tournament Final Standings')).toBeNull()
  act(()=>useGameStore.setState({gameState:{...state,status:'finished'}}))
  expect(screen.getByText('Tournament Final Standings')).toBeTruthy()
})
it('ranks the last remaining player first even when a departed player has fewer points',()=>{
  const state={phase:'gameEnded',status:'finished',winnerId:'b',endReason:'last_player_remaining',players:[
    {userId:'a',username:'Departed',status:'eliminated',hasLeft:true,cumulativeScore:0,class:'wall'},
    {userId:'b',username:'Survivor',status:'active',cumulativeScore:50,class:'joker'},
  ]} as unknown as GameState
  useGameStore.setState({gameState:state})
  render(<MemoryRouter><GameEnd/></MemoryRouter>)
  expect(screen.getAllByText(/last remaining player/i).length).toBeGreaterThan(0)
  const list=screen.getByRole('heading',{name:'Tournament Final Standings'}).parentElement!
  expect(within(list).getAllByRole('article')[0].textContent).toContain('Survivor')
  expect(screen.getByText(/Status: Left match/i)).toBeTruthy()
})
