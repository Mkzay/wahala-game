// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Auth from './Auth'

vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ isAuthenticated: false, loginWithPassword: vi.fn(), signupWithEmail: vi.fn() }) }))
afterEach(cleanup)

it('explains unavailable password recovery when requested without submitting credentials', () => {
  render(<MemoryRouter><Auth /></MemoryRouter>)
  fireEvent.click(screen.getByRole('button', { name: /Forgot password/i }))
  expect(screen.getByRole('status')).toHaveTextContent(/password recovery.*unavailable/i)
  expect(screen.getByRole('status')).toHaveTextContent(/no reset email/i)
  expect(screen.getByRole('button', { name: 'Sign In to Account' })).toBeEnabled()
})
