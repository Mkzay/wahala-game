// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { api } from '../services/api'
import { useAuthStore } from '../store/authStore'
import Profile from './Profile'

afterEach(() => { cleanup(); vi.restoreAllMocks() })
function showProfile(id = 'me') {
  useAuthStore.setState({ user: { id: 'self', username: 'Account', email: 'self@example.com' } })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={['/profile/' + id]}><Routes><Route path="/profile/:userId" element={<Profile />} /></Routes></MemoryRouter></QueryClientProvider>)
}
it('renders server account progression without invented class XP or achievements', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ data: { id: 'self', username: 'Verified', email: 'self@example.com', overallLevel: 7, totalXp: 321, coins: 29, title: 'Newcomer', createdAt: '2026-01-01' } })
  showProfile()
  expect(await screen.findByRole('heading', { name: 'Verified' })).toBeTruthy()
  expect(screen.getByText('321 XP')).toBeTruthy()
  expect(screen.getByText('29 Cowries')).toBeTruthy()
  expect(screen.getByText('Level 7')).toBeTruthy()
  expect(screen.queryByText('750 / 1000 XP')).toBeNull()
  expect(screen.queryByText('Chaos King')).toBeNull()
})
it('shows a loading state while account progression is pending', () => {
  vi.spyOn(api, 'get').mockImplementation(() => new Promise(() => {}))
  showProfile()
  expect(screen.getByRole('status').textContent).toMatch(/loading/i)
})
it('shows a meaningful error instead of fake progression when profile fails', async () => {
  vi.spyOn(api, 'get').mockRejectedValue({ message: 'Profile offline', code: 503 })
  showProfile()
  expect((await screen.findByRole('alert')).textContent).toMatch(/Profile offline/i)
  expect(screen.queryByText('Level 4')).toBeNull()
})
it('never substitutes your own statistics for another player', () => {
  showProfile('other-player')
  expect(screen.getByRole('status').textContent).toMatch(/public profile.*unavailable/i)
  expect(screen.queryByText('Level 4')).toBeNull()
})
