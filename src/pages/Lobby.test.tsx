// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { describe, it, expect, afterEach, vi } from 'vitest'
import { renderHook, act, cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Lobby from './Lobby'
import { roomService } from '../services/roomService'
import { useAuthStore } from '../store/authStore'
import { useLobbyStore } from '../store/lobbyStore'

vi.mock('../services/socketService', () => ({ socketService: { connect: vi.fn(), on: vi.fn(), off: vi.fn() } }))
vi.mock('../lib/sound', async (importOriginal) => ({ ...await importOriginal<typeof import('../lib/sound')>(), playUiSound: vi.fn(), startLobbyMusic: vi.fn(), stopLobbyMusic: vi.fn(), toggleLobbyMusic: vi.fn(), isLobbyMusicPlaying: () => false }))
afterEach(() => { cleanup(); vi.restoreAllMocks(); useAuthStore.setState({ user: null, isAuthenticated: false }) })

describe('Lobby start requirements', () => {
  it.each([
    { count: 1, allReady: true, enabled: false },
    { count: 2, allReady: false, enabled: false },
    { count: 2, allReady: true, enabled: true },
  ])('gates start for $count seated players, allReady=$allReady', async ({ count, allReady, enabled }) => {
    useAuthStore.setState({ user: { id: 'host', username: 'Host', email: 'host@example.com' }, isAuthenticated: true })
    vi.spyOn(roomService, 'getRoom').mockResolvedValue({ id: 'room', code: 'WHL-TEST', name: 'Test table', hostId: 'host', hostUsername: 'Host', gameMode: 'classic', visibility: 'private', maxPlayers: 4, playerCount: count, roundCount: null, timerEnabled: false, status: 'waiting' })
    vi.spyOn(roomService, 'getReadyState').mockResolvedValue({ roomId: 'room', allReady, players: Array.from({ length: count }, (_, i) => ({ userId: i === 0 ? 'host' : 'guest', username: i === 0 ? 'Host' : 'Guest', isReady: i === 0 || allReady, joinedAt: '2026-12-14T00:00:00Z' })) })
    const start = vi.spyOn(roomService, 'startGame').mockResolvedValue({ gameId: 'game' })
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
    render(<QueryClientProvider client={client}><MemoryRouter initialEntries={['/rooms/room']}><Routes><Route path="/rooms/:roomId" element={<Lobby />} /><Route path="/game/:gameId/class-selection" element={<p>Class selection</p>} /></Routes></MemoryRouter></QueryClientProvider>)
    const button = await screen.findByRole('button', { name: /Start Wahala Match/ })
    await screen.findByText('Host', { selector: 'p' })
    if (enabled) {
      expect(button).toBeEnabled()
      fireEvent.click(button)
      await waitFor(() => expect(start).toHaveBeenCalledWith('room'))
    } else {
      expect(button).toBeDisabled()
      fireEvent.click(button)
      expect(start).not.toHaveBeenCalled()
      if (count === 1) {
        expect(screen.getByText(/at least 2 players/i)).toBeInTheDocument()
        expect(screen.queryByText(/All players ready!/)).not.toBeInTheDocument()
      }
    }
    client.clear()
  })
})

describe('LobbyStore & Lobby integration', () => {
  it('manages lobby members and ready state correctly', () => {
    const { result } = renderHook(() => useLobbyStore())

    expect(result.current.isReady).toBe(false)

    act(() => {
      result.current.toggleReady()
    })

    expect(result.current.isReady).toBe(true)

    act(() => {
      result.current.setMembers([
        { id: 'm1', username: 'Mkzay', isHost: true, isReady: true },
        { id: 'm2', username: 'Esther', isHost: false, isReady: false },
      ])
    })

    expect(result.current.members).toHaveLength(2)
    expect(result.current.members[0].username).toBe('Mkzay')
  })
})
