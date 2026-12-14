import { useRef, useState } from 'react'
import { roomService } from '../services/roomService'

export function useLeaveTable(roomId: string): { isLeaving: boolean; leaveTable: () => Promise<void> } {
  const pending = useRef<Promise<void> | null>(null)
  const [isLeaving, setIsLeaving] = useState(false)
  const leaveTable = (): Promise<void> => {
    if (pending.current) return pending.current
    setIsLeaving(true)
    const operation = roomService.leaveRoom(roomId).finally(() => { pending.current = null; setIsLeaving(false) })
    pending.current = operation
    return operation
  }
  return { isLeaving, leaveTable }
}
