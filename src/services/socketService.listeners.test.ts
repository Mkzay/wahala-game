// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
const transport=vi.hoisted(()=>({on:vi.fn(),off:vi.fn(),emit:vi.fn(),disconnect:vi.fn(),connected:true}))
vi.mock('socket.io-client',()=>({io:()=>transport}))
import { socketService } from './socketService'
afterEach(()=>{socketService.disconnect();vi.clearAllMocks()})
it('attaches subscriptions made while session verification is still pending',()=>{
  const listener=vi.fn()
  socketService.on('game:card:played',listener)
  socketService.connect('g')
  const receive=transport.on.mock.calls.find(([name])=>name==='game:card:played')![1]
  receive({gameId:'g'})
  expect(listener).toHaveBeenCalledWith({gameId:'g'})
})
