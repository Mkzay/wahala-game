// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'
import RoundEnd from './RoundEnd'
import { useAuthStore } from '../store/authStore'

// External socket/WebMCP lifecycles are outside this result-rendering regression.
vi.mock('../hooks/useGameSocket', () => ({ useGameSocket: () => ({ isConnected: false }) }))
vi.mock('../hooks/useWebMcp', () => ({ useWebMcp: () => {} }))
vi.mock('../hooks/useGamePhaseRouting', () => ({ useGamePhaseRouting: () => {} }))
afterEach(() => { cleanup(); useGameStore.getState().resetGame() })
it('shows pending rewards instead of granting the same XP and coins to everyone', () => {
  render(<MemoryRouter><RoundEnd /></MemoryRouter>)
  expect(screen.getByRole('status').textContent).toMatch(/reward.*pending/i)
  expect(screen.queryByText('+100 XP · 50 Cowries')).toBeNull()
})
it('presents the confirmed reward for this user, game and round',()=>{
  useAuthStore.setState({user:{id:'me',username:'Me',email:'me@example.com'}})
  useGameStore.setState({gameState:{gameId:'g',round:2,players:[],mode:'progression'} as never,roundReward:{gameId:'g',userId:'me',round:2,xp:65,coins:20}})
  render(<MemoryRouter><RoundEnd/></MemoryRouter>)
  expect(screen.getByText('+65 XP · 20 coins')).toBeTruthy()
})
