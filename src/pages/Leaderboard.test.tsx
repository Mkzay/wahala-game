// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Leaderboard from './Leaderboard'

afterEach(cleanup)
it('does not present sample players as ranked champions', () => {
  render(<MemoryRouter><Leaderboard /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: /rankings are coming soon/i })).toBeTruthy()
  expect(screen.queryByText(/Mkzay/)).toBeNull()
  expect(screen.queryByRole('textbox')).toBeNull()
})
