// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import CreateRoom from './CreateRoom'
import { roomService } from '../services/roomService'

afterEach(() => { cleanup(); vi.restoreAllMocks() })

describe('CreateRoom timer choice', () => {
  it.each([false, true])('submits the displayed public timer choice: %s', async (enabled) => {
    const create = vi.spyOn(roomService, 'createRoom').mockResolvedValue({ id: 'created', code: 'WHL-TEST', name: 'Test table', hostId: 'host', hostUsername: 'Host', gameMode: 'progression', visibility: 'public', maxPlayers: 4, playerCount: 1, roundCount: 5, timerEnabled: enabled, status: 'waiting' })
    render(<MemoryRouter><CreateRoom /></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: '4 Players' }))
    const timer = screen.getByRole('switch', { name: /20 second turn limit/i })
    expect(timer).toBeEnabled()
    expect(timer).toHaveAttribute('aria-checked', 'false')
    if (enabled) fireEvent.click(timer)
    expect(timer).toHaveAttribute('aria-checked', String(enabled))
    fireEvent.click(screen.getByRole('button', { name: /Create & Launch/ }))
    await waitFor(() => expect(create).toHaveBeenCalledWith(expect.objectContaining({ visibility: 'public', timerEnabled: enabled })))
  })
})
