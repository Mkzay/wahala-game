// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import History from './History'

afterEach(cleanup)
it('shows unavailable history rather than fabricated matches or career totals', () => {
  render(<MemoryRouter><History /></MemoryRouter>)
  expect(screen.getByRole('status').textContent).toMatch(/history.*unavailable/i)
  expect(screen.queryByText('Lagosians only')).toBeNull()
  expect(screen.queryByText('42 Games')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: /Victories/i }))
  expect(screen.getByRole('status').textContent).toMatch(/unavailable/i)
})
