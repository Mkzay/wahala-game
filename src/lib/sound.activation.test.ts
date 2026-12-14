// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { playUiSound } from './sound'
it('does not create an audio context before browser user activation',()=>{
  const Audio=vi.fn()
  Object.defineProperty(window,'AudioContext',{configurable:true,value:Audio})
  Object.defineProperty(navigator,'userActivation',{configurable:true,value:{hasBeenActive:false}})
  playUiSound('tap')
  expect(Audio).not.toHaveBeenCalled()
})
