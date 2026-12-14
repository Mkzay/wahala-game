import { io, type Socket } from 'socket.io-client'
import type { ISocketService } from '../types/socket'
import { mockSocketService } from './socketService.mock'
import { getAccessToken } from './api'

class LiveSocketService implements ISocketService {
  private socket: Socket | null = null
  private listeners = new Map<string,Array<{original:unknown;receive:(data:unknown)=>void}>>()

  public connect(gameId?: string, roomId?: string): Socket | null {
    if (this.socket) {
      if (gameId) {
        this.socket.emit('game:join', { gameId })
        this.socket.emit('game:state:request', { gameId })
      }
      if (roomId) {
        this.socket.emit('room:join', { roomId })
      }
      return this.socket
    }

    const rawWsUrl = import.meta.env.VITE_WS_URL || import.meta.env.VITE_API_URL || 'http://localhost:3001'
    const wsUrl = rawWsUrl.replace(/\/v1\/?$/, '').replace(/\/$/, '')

    const query: Record<string, string> = {}
    if (gameId) {
      query.gameId = gameId
    }
    if (roomId) {
      query.roomId = roomId
    }

    this.socket = io(wsUrl, {
      autoConnect: true,
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      query,
      auth: { token: getAccessToken() },
    })
    for(const [event,entries] of this.listeners)for(const entry of entries)this.socket.on(event,entry.receive)

    return this.socket
  }

  public disconnect(): void {
    this.listeners.clear()
    if (!this.socket) {
      return
    }

    this.socket.disconnect()
    this.socket = null
  }

  public getSocket(): Socket | null {
    return this.socket
  }

  public isConnected(): boolean {
    return this.socket?.connected ?? false
  }

  public emit<T = unknown>(event: string, data?: T): void {
    if (this.socket) {
      this.socket.emit(event, data)
    }
  }

  public on<T = unknown>(event: string, callback: (data: T) => void): void {
    const entries=this.listeners.get(event)||[]
    if(entries.some(entry=>entry.original===callback))return
    const entry={original:callback,receive:(data:unknown)=>callback(data as T)}
    entries.push(entry)
    this.listeners.set(event,entries)
    this.socket?.on(event,entry.receive)
  }

  public off(event: string, callback?: (...args: any[]) => void): void {
    const entries=this.listeners.get(event)||[]
    for(const entry of entries)if(!callback||entry.original===callback)this.socket?.off(event,entry.receive)
    if(callback)this.listeners.set(event,entries.filter(entry=>entry.original!==callback))
    else this.listeners.delete(event)
    if (this.socket) {
      this.socket.off(event, callback)
    }
  }
}

const useMock = import.meta.env.VITE_USE_MOCK_SOCKET === 'true'
export const socketService: ISocketService = useMock ? mockSocketService : new LiveSocketService()
