// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Dropdown } from './Dropdown'

it('chooses by keyboard and restores focus on dismissal', async () => {
  const select = vi.fn()
  const user = userEvent.setup()
  render(<Dropdown label="Mode" value="Classic">
    <button>Classic</button><button onClick={select}>Progression</button>
  </Dropdown>)
  const trigger = screen.getByRole('button', {name: /Mode/})
  await user.click(trigger)
  await user.keyboard('{ArrowDown}{Enter}')
  expect(select).toHaveBeenCalledOnce()
  expect(document.activeElement).toBe(trigger)
  await user.click(trigger)
  await user.keyboard('{Escape}')
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
})
