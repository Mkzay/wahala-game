import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useOverlayBack } from '../../hooks/useOverlayBack'

interface ConfirmModalProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'danger' | 'warning'
  onConfirm: () => void
  onCancel: () => void
  busy?: boolean
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
  busy = false,
}: ConfirmModalProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const messageId = useId()
  useOverlayBack(open, () => { if (!busy) onCancel() })
  useEffect(() => {
    const element = dialog.current
    if (!open || !element) return
    if (typeof element.showModal === 'function') element.showModal()
    else element.setAttribute('open', '')
    return () => { if (element.open && typeof element.close === 'function') element.close() }
  }, [open])
  if (!open) return null

  const isDanger = variant === 'danger'

  return createPortal(
    <dialog ref={dialog} className="confirmation-dialog" aria-labelledby={titleId} aria-describedby={messageId}
      onCancel={event => { event.preventDefault(); if (!busy) onCancel() }}
      onClick={event => { if (!busy && event.target === event.currentTarget) onCancel() }} aria-busy={busy}>
        <div className="w-full max-w-xs animate-pop-in">
          <div className="rounded-[22px] border-2 border-w-border bg-w-surface p-5 text-center shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl">
            <div
              className={`mx-auto grid h-12 w-12 place-items-center rounded-2xl text-xl ${
                isDanger
                  ? 'bg-w-danger/15 text-w-danger'
                  : 'bg-w-orange/15 text-w-orange'
              }`}
            >
              {isDanger ? '!' : '?'}
            </div>
            <h3 id={titleId} className="mt-3 font-display text-base font-black text-w-text">
              {title}
            </h3>
            <p id={messageId} className="mt-1.5 text-xs leading-relaxed text-w-text-2">
              {message}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                disabled={busy}
                className="min-h-11 rounded-xl border border-w-border bg-w-surface px-3 py-2.5 text-xs font-bold text-w-text-2 transition hover:border-w-text-2 hover:text-w-text active:scale-[0.97]"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={busy}
                className={`min-h-11 rounded-xl px-3 py-2.5 text-xs font-black text-[#fffdf8] transition hover:scale-[1.02] active:scale-[0.97] ${
                  isDanger
                    ? 'bg-w-danger shadow-[0_4px_0_#7f1d1d]'
                    : 'bg-w-orange shadow-[0_4px_0_#a43f2d]'
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
    </dialog>, document.body
  )
}
