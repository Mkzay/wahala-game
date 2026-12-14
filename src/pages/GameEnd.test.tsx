// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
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
