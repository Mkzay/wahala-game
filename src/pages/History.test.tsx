// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import History from './History'

afterEach(cleanup)
it('shows unavailable history rather than fabricated matches or career totals', () => {
  render(<MemoryRouter><History /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: /history is coming soon/i })).toBeTruthy()
  expect(screen.queryByText('Lagosians only')).toBeNull()
  expect(screen.queryByText('42 Games')).toBeNull()
  expect(screen.queryByRole('button', { name: /Victories/i })).toBeNull()
  expect(screen.getByRole('link', { name: /Find a table/i }).getAttribute('href')).toBe('/rooms')
})
