// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { useGameSocket } from './useGameSocket'
const dep=vi.hoisted(()=>({profile:vi.fn(),connect:vi.fn(),disconnect:vi.fn(),on:vi.fn(),off:vi.fn(),emit:vi.fn(),isConnected:vi.fn(()=>false)}))
vi.mock('../services/profileService',()=>({profileService:{getMyProfile:dep.profile}}))
vi.mock('../services/socketService',()=>({socketService:dep}))
afterEach(()=>{cleanup();vi.clearAllMocks()})
it('checks the existing API session before opening a fresh authenticated socket',async()=>{
  let finish!:()=>void
  dep.profile.mockImplementation(()=>new Promise<void>(resolve=>{finish=resolve}))
  renderHook(()=>useGameSocket({gameId:'g'}))
  expect(dep.profile).toHaveBeenCalledOnce()
  expect(dep.connect).not.toHaveBeenCalled()
  await act(async()=>{finish();await Promise.resolve()})
  expect(dep.connect).toHaveBeenCalledWith('g')
})
