import { useEffect, useId, useRef } from 'react'

/** Browser Back dismisses an overlay before leaving the current route. */
export function useOverlayBack(open: boolean, onDismiss: () => void): void {
  const id = useId()
  const dismiss = useRef(onDismiss)
  useEffect(() => { dismiss.current = onDismiss }, [onDismiss])
  useEffect(() => {
    if (!open) return
    let ownsEntry = false
    try {
      window.history.pushState({ ...window.history.state, wahalaOverlay: id }, '')
      ownsEntry = true
    } catch { /* Restricted webviews still retain explicit Close and Escape. */ }
    const pop = () => {
      if (window.history.state?.wahalaOverlay === id) return
      ownsEntry = false
      dismiss.current()
    }
    window.addEventListener('popstate', pop)
    return () => {
      window.removeEventListener('popstate', pop)
      // Never pop a new route created by a confirmed action.
      if (ownsEntry && window.history.state?.wahalaOverlay === id) window.history.back()
    }
  }, [open, id])
}
