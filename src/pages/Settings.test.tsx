// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Settings from './Settings'

afterEach(() => { cleanup(); localStorage.clear() })
it('disables unsupported gameplay, music and privacy switches with an explanation', () => {
  render(<MemoryRouter><Settings /></MemoryRouter>)
  for (const tab of ['Gameplay', 'Privacy', 'Audio']) {
    fireEvent.click(screen.getByRole('button', { name: new RegExp(tab) }))
    for (const control of screen.getAllByRole('switch')) {
      if (control.getAttribute('aria-label')?.includes('(SFX)')) continue
      expect(control.hasAttribute('disabled')).toBe(true)
      const description = document.getElementById(control.getAttribute('aria-describedby') ?? '')
      expect(description?.textContent).toMatch(/unavailable|room/i)
    }
  }
})
it('persists the supported SFX preference across remounts', () => {
  const view = render(<MemoryRouter><Settings /></MemoryRouter>)
  fireEvent.click(screen.getByRole('button', { name: /^Audio/ }))
  fireEvent.click(screen.getByRole('switch', { name: /SFX/ }))
  expect(localStorage.getItem('wahala-sound')).toBe('off')
  view.unmount()
  render(<MemoryRouter><Settings /></MemoryRouter>)
  fireEvent.click(screen.getByRole('button', { name: /^Audio/ }))
  expect(screen.getByRole('switch', { name: /SFX/ }).getAttribute('aria-checked')).toBe('false')
})
