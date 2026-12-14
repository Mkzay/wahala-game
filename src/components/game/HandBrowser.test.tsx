// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { HandBrowser } from './HandBrowser'
import { GameCard } from './GameCard'

const scrollBy = vi.fn()
const scrollIntoView = vi.fn()
beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  Object.defineProperty(HTMLElement.prototype, 'scrollBy', { configurable: true, value: scrollBy })
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: scrollIntoView })
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); scrollBy.mockClear(); scrollIntoView.mockClear() })
function show() {
  const play = vi.fn()
  render(<HandBrowser cardCount={3}>{[1, 2, 3].map(value => <GameCard key={value}
    card={{ id: String(value), suit: 'circle', value }} onClick={play} />)}</HandBrowser>)
  return play
}
it('browses cards with arrow keys and Home/End without playing them', () => {
  const play = show()
  screen.getByRole('button', { name: 'Circle 1' }).focus()
  fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' })
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Circle 2' }))
  fireEvent.keyDown(document.activeElement!, { key: 'End' })
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Circle 3' }))
  fireEvent.keyDown(document.activeElement!, { key: 'Home' })
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Circle 1' }))
  expect(play).not.toHaveBeenCalled()
  expect(scrollIntoView).toHaveBeenCalled()
})
it('disables arrows when every card fits', () => {
  show()
  expect(screen.getByRole('button', { name: 'Previous cards' }).hasAttribute('disabled')).toBe(true)
  expect(screen.getByRole('button', { name: 'Next cards' }).hasAttribute('disabled')).toBe(true)
})
it('enables paging only in available directions', () => {
  show()
  const hand = screen.getByRole('group', { name: 'Your hand' })
  Object.defineProperty(hand, 'clientWidth', { configurable: true, value: 150 })
  Object.defineProperty(hand, 'scrollWidth', { configurable: true, value: 400 })
  fireEvent.scroll(hand)
  fireEvent.click(screen.getByRole('button', { name: 'Next cards' }))
  expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ left: 150 }))
  hand.scrollLeft = 250
  fireEvent.scroll(hand)
  expect(screen.getByRole('button', { name: 'Next cards' }).hasAttribute('disabled')).toBe(true)
  expect(screen.getByRole('button', { name: 'Previous cards' }).hasAttribute('disabled')).toBe(false)
})
