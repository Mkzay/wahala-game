import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

interface HandBrowserProps {
  children: ReactNode
  cardCount: number
}

/** Presentation only: never reorders cards or submits a game action. */
export function HandBrowser({ children, cardCount }: HandBrowserProps) {
  const track = useRef<HTMLDivElement>(null)
  const id = useId()
  const [position, setPosition] = useState({ before: false, after: false, first: 0, last: 0 })

  useEffect(() => {
    const element = track.current
    if (!element) return
    const update = () => {
      const bounds = element.getBoundingClientRect()
      const cards = Array.from(element.querySelectorAll('.game-card'))
      const visible = cards.flatMap((card, index) => {
        const rect = card.getBoundingClientRect()
        return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1 ? [index + 1] : []
      })
      const next = { before: element.scrollLeft > 2,
        after: element.scrollLeft + element.clientWidth < element.scrollWidth - 2,
        first: visible[0] ?? 0, last: visible.at(-1) ?? 0 }
      setPosition(previous => Object.keys(next).every(key =>
        previous[key as keyof typeof next] === next[key as keyof typeof next]) ? previous : next)
    }
    update()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(element)
    for (const child of element.children) observer?.observe(child)
    window.addEventListener('resize', update)
    element.addEventListener('scroll', update, { passive: true })
    // Convert a mouse wheel into hand browsing only while it can move in that direction.
    const wheel = (event: WheelEvent) => {
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      const canMove = event.deltaY > 0
        ? element.scrollLeft + element.clientWidth < element.scrollWidth - 2
        : element.scrollLeft > 2
      if (!canMove) return
      event.preventDefault()
      element.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientWidth : 1)
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => { observer?.disconnect(); window.removeEventListener('resize', update); element.removeEventListener('scroll', update); element.removeEventListener('wheel', wheel) }
  }, [cardCount])

  const browse = (direction: number) => {
    const element = track.current
    if (!element) return
    const card = element.querySelector('.game-card')
    element.scrollBy({ left: direction * Math.max(44, element.clientWidth - (card?.getBoundingClientRect().width ?? 60)),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    const cards = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('.game-card[role="button"]'))
    if (!cards.length) return
    const index = cards.indexOf(document.activeElement as HTMLElement)
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? cards.length - 1
      : Math.min(cards.length - 1, Math.max(0, index + (event.key === 'ArrowRight' ? 1 : -1)))
    event.preventDefault()
    cards[next].focus({ preventScroll: true })
    cards[next].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  }

  const overflow = position.before || position.after
  return <div className="hand-browser" data-overflow={overflow}>
    <div className="hand-navigation">
      <button type="button" className="hand-arrow" aria-label="Previous cards" aria-controls={id}
        disabled={!position.before} onClick={() => browse(-1)}><Chevron previous /></button>
      <span className="hand-range">{overflow ? `${position.first}–${position.last} of ${cardCount}` : `${cardCount} cards`}
        {overflow && <small><span className="hand-mouse-hint">Scroll or use arrows</span><span className="hand-touch-hint">Swipe to browse</span></small>}</span>
      <button type="button" className="hand-arrow" aria-label="Next cards" aria-controls={id}
        disabled={!position.after} onClick={() => browse(1)}><Chevron /></button>
    </div>
    <div id={id} ref={track} className="hand" role="group" aria-label="Your hand" onKeyDown={onKeyDown}
      onFocusCapture={event => {
        if (event.target.matches('.game-card')) event.target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
      }}>{children}</div>
  </div>
}

function Chevron({ previous = false }: { previous?: boolean }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d={previous ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7'} stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}
