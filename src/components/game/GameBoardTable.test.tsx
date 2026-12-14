// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { GameBoardTable } from './GameBoardTable'
import type { GamePlayer } from '../../types/game'

const players: GamePlayer[] = ['Striker', 'Host'].map((username, index) => ({
  userId: `p${index + 1}`, username, cardCount: 5, status: 'active', class: 'striker',
  previousClass: null, abilityUsed: false, activeShield: false, comboBoostActive: false,
  cardValueSum: 20, cumulativeScore: 0,
}))

function tableProps() {
  return {
    latest: 'Striker played circle 5', penalty: 6, players,
    currentTurnPlayerId: 'p1', activeCard: null, marketCount: 40,
    reactionWindowEndsAtMs: Date.now() + 5000, reactionWindowTargetId: 'p2',
    reactionWindowAttackerId: 'p1', localUserId: 'p1',
    onDrawCard: vi.fn(), onReactionResponse: vi.fn(),
  }
}

afterEach(() => { cleanup(); vi.useRealTimers() })

describe('GameBoardTable reaction feedback', () => {
  it('names the reaction target instead of prompting the attacker to take a turn', () => {
    render(<GameBoardTable {...tableProps()} />)
    expect(screen.getByText('Waiting for Host to respond')).toBeDefined()
    expect(screen.queryByText('Your turn')).toBeNull()
  })

  it('blocks manual Market draws until the server clears the reaction, including after its countdown', () => {
    vi.useFakeTimers()
    const props = tableProps()
    const view = render(<GameBoardTable {...props} />)
    const market = screen.getByRole('button', { name: /Draw from Market/ })
    expect(market.hasAttribute('disabled')).toBe(true)
    fireEvent.click(market)
    expect(props.onDrawCard).not.toHaveBeenCalled()
    act(() => { vi.advanceTimersByTime(6000) })
    expect(market.hasAttribute('disabled')).toBe(true)
    view.rerender(<GameBoardTable {...props} reactionWindowEndsAtMs={null} />)
    expect(market.hasAttribute('disabled')).toBe(false)
    fireEvent.click(market)
    expect(props.onDrawCard).toHaveBeenCalledTimes(1)
  })

  it('retains both defensive responses for the target without enabling Market draws', () => {
    const props = { ...tableProps(), localUserId: 'p2', currentTurnPlayerId: 'p2' }
    render(<GameBoardTable {...props} />)
    expect(screen.queryByText('Your turn')).toBeNull()
    expect(screen.getByRole('button', { name: /Draw from Market/ }).hasAttribute('disabled')).toBe(true)
    const counter = within(screen.getByRole('alert'))
    fireEvent.click(counter.getByRole('button', { name: 'Reflect / Counter' }))
    fireEvent.click(counter.getByRole('button', { name: 'Absorb penalty' }))
    expect(props.onReactionResponse.mock.calls).toEqual([[true], [false]])
  })

  it('does not expose reaction actions or enable draws for spectators', () => {
    render(<GameBoardTable {...tableProps()} localUserId="p2" isSpectator />)
    expect(screen.queryByRole('button', { name: 'Reflect / Counter' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Absorb penalty' })).toBeNull()
    expect(screen.getByRole('button', { name: /Draw from Market/ }).hasAttribute('disabled')).toBe(true)
  })

  it('retains the ordinary turn prompt when there is no reaction', () => {
    render(<GameBoardTable {...tableProps()} penalty={0} reactionWindowEndsAtMs={null} />)
    expect(screen.getByText('Your turn')).toBeDefined()
    expect(screen.getByRole('button', { name: /Draw from Market/ }).hasAttribute('disabled')).toBe(false)
  })
})
