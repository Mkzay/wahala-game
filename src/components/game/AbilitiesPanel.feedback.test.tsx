// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { AbilitiesPanel } from './AbilitiesPanel'
vi.mock('../../lib/sound',()=>({playUiSound:vi.fn()}))
beforeEach(()=>{
  Object.defineProperty(HTMLDialogElement.prototype,'showModal',{configurable:true,value:function(){this.setAttribute('open','')}})
  Object.defineProperty(HTMLDialogElement.prototype,'close',{configurable:true,value:function(){this.removeAttribute('open')}})
})
afterEach(cleanup)
it('passes a selected opponent for Mind Read instead of silently choosing one',()=>{
  const cast=vi.fn()
  render(<AbilitiesPanel classNameType="mastermind" isMyTurn onActivateAbility={cast} opponents={[{userId:'t',username:'Tobi'}]}/>)
  fireEvent.click(screen.getByRole('button',{name:/mastermind powers/i}))
  fireEvent.click(screen.getByRole('button',{name:/^Mind Read/}))
  expect(cast).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button',{name:'Reveal Tobi'}))
  expect(cast).toHaveBeenCalledWith('mind_read','t')
})
it('keeps the spent status on the compact power opener',()=>{
  render(<AbilitiesPanel classNameType="wall" isMyTurn abilityUsed onActivateAbility={()=>{}}/>)
  expect(screen.getByRole('button',{name:/wall powers.*spent/i})).toBeTruthy()
})
it('uses the server existing target field for shape and card choices',()=>{
  const cast=vi.fn()
  const ui=render(<AbilitiesPanel classNameType="joker" isMyTurn onActivateAbility={cast}/>)
  fireEvent.click(screen.getByRole('button',{name:/joker powers/i}))
  fireEvent.click(screen.getByRole('button',{name:/^Rule Twist/}))
  fireEvent.click(screen.getByRole('button',{name:'Call Star'}))
  expect(cast).toHaveBeenCalledWith('rule_twist','Star')
  ui.rerender(<AbilitiesPanel classNameType="mastermind" isMyTurn onActivateAbility={cast} hand={[{id:'chosen',suit:'circle',value:3}]}/>)
  fireEvent.click(screen.getByRole('button',{name:/mastermind powers/i}))
  fireEvent.click(screen.getByRole('button',{name:/^Perfect Setup/}))
  fireEvent.click(screen.getByRole('button',{name:'Swap circle 3'}))
  expect(cast).toHaveBeenCalledWith('perfect_setup','chosen')
})
