import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'

export type CardSuit = 'circle' | 'triangle' | 'star' | 'cross' | 'square' | 'whot'

const faces: Record<CardSuit, string> = {
  circle: 'M50 7a43 43 0 1 1-.1 0Z',
  triangle: 'M50 6 96 90H4Z',
  star: 'm50 3 14 29 32 6-23 23 5 33-28-15-29 15 5-33L4 38l32-6Z',
  square: 'M10 10h80v80H10z',
  cross: 'M34 6h32v28h28v32H66v28H34V66H6V34h28z',
  whot: 'M50 3 95 50 50 97 5 50Z',
}

function Face({suit, detail=false}: {suit: CardSuit; detail?: boolean}) {
  return <svg viewBox="0 0 100 100" aria-hidden="true">
    <path fill="currentColor" d={faces[suit]}/>
    {detail && <>
      <path fill="none" stroke="#fff3cf" strokeWidth="3" transform="translate(15 15) scale(.7)" d={faces[suit]}/>
      <path fill="#ffd77a" d="M50 32Q51 47 67 50 51 53 50 68 47 53 33 50 47 47 50 32Z"/>
    </>}
  </svg>
}
export interface CardType { id: string; suit: CardSuit; value: number }

interface GameCardProps extends HTMLAttributes<HTMLDivElement> {
  card: CardType
  isPlayable?: boolean
  isSelected?: boolean
  isShaking?: boolean
  isFlipped?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function CircleSuitGlyph({ size = 42, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="19" stroke="currentColor" strokeWidth="3" />
      <circle cx="24" cy="24" r="13" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" opacity="0.85" />
      <circle cx="24" cy="24" r="7" fill="currentColor" />
    </svg>
  )
}

export function TriangleSuitGlyph({ size = 42, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <polygon points="24,5 44,41 4,41" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <polygon points="24,17 36,36 12,36" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" opacity="0.85" />
      <circle cx="24" cy="28" r="4" fill="currentColor" />
    </svg>
  )
}

export function CrossSuitGlyph({ size = 42, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path d="M17 4h14v13h13v14H31v13H17V31H4V17h13V4Z" fill="currentColor" opacity="0.95" />
      <circle cx="24" cy="24" r="3.5" fill="#fffdf8" />
    </svg>
  )
}

export function SquareSuitGlyph({ size = 42, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="38" height="38" rx="5" stroke="currentColor" strokeWidth="3" />
      <rect x="13" y="13" width="22" height="22" rx="3" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" opacity="0.85" />
      <rect x="19" y="19" width="10" height="10" rx="1.5" fill="currentColor" />
    </svg>
  )
}

export function StarSuitGlyph({ size = 42, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M24 2l5.2 14.8L45 18.5l-12.2 11.5 3.5 16L24 37.6 11.7 46l3.5-16L3 18.5l15.8-1.7L24 2Z"
        fill="currentColor"
        opacity="0.95"
      />
      <circle cx="24" cy="25" r="4" fill="#fffdf8" />
    </svg>
  )
}

export function WhotSuitGlyph({ size = 42, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M6 14l6 21h24l6-21-9 8-9-17-9 17-9-8Z"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.25"
      />
      <circle cx="6" cy="14" r="3" fill="currentColor" />
      <circle cx="24" cy="6" r="3" fill="currentColor" />
      <circle cx="42" cy="14" r="3" fill="currentColor" />
      <path
        d="M16 23l2.8 10 5.2-6.5 5.2 6.5 2.8-10"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  )
}

export const suitMeta: Record<
  CardSuit,
  { label: string; glyph: (size?: number, className?: string) => ReactNode; color: string; css: string }
> = {
  circle: { label: 'Circle', glyph: (s, c) => <CircleSuitGlyph size={s} className={c} />, color: '#17674a', css: 'card-circle' },
  triangle: { label: 'Triangle', glyph: (s, c) => <TriangleSuitGlyph size={s} className={c} />, color: '#174fc2', css: 'card-triangle' },
  cross: { label: 'Cross', glyph: (s, c) => <CrossSuitGlyph size={s} className={c} />, color: '#8c431f', css: 'card-cross' },
  square: { label: 'Square', glyph: (s, c) => <SquareSuitGlyph size={s} className={c} />, color: '#67409b', css: 'card-square' },
  star: { label: 'Star', glyph: (s, c) => <StarSuitGlyph size={s} className={c} />, color: '#bf3021', css: 'card-star' },
  whot: { label: 'Whot', glyph: (s, c) => <WhotSuitGlyph size={s} className={c} />, color: '#85283d', css: 'card-whot' },
}

export function getCardActionCaption(suit: CardSuit, value: number): string {
  if (suit === 'whot' || value >= 20) return 'WHOT · WILD'
  if (value === 1) return 'HOLD ON'
  if (value === 2) return 'PICK TWO'
  if (value === 5) return 'PICK THREE'
  if (value === 8) return 'SUSPENSION'
  if (value === 14) return 'GEN MARKET'
  return `REALM ${String(value).padStart(2, '0')}`
}

export function GameCard({
  card,
  isPlayable = true,
  isSelected = false,
  isShaking = false,
  isFlipped = false,
  size = 'md',
  className = '',
  onClick,
  ...props
}: GameCardProps) {
  const meta = suitMeta[card.suit] ?? suitMeta.whot
  const valueLabel = card.suit === 'whot' || card.value >= 20 ? 'W' : String(card.value)
  const sizeClass = { sm: 'game-card-sm', md: 'game-card-md', lg: 'game-card-lg' }[size]
  const actionCaption = getCardActionCaption(card.suit, card.value)

  if (isFlipped) {
    return (
      <div
        className={`game-card game-card-back ${sizeClass} ${className}`}
        aria-label="Face-down market card"
        {...props}
      >
        <div className="card-back-sigil">
          <span>W</span>
        </div>
        <div className="card-back-label">WAHALA</div>
        <div className="card-back-corner">✦</div>
      </div>
    )
  }

  return (
    <div
      role={onClick?'button':'img'}
      aria-pressed={onClick?isSelected:undefined}
      aria-disabled={onClick?!isPlayable:undefined}
      tabIndex={onClick?0:undefined}
      aria-label={`${meta.label} ${card.value}`}
      className={`game-card ${meta.css} ${sizeClass} ${isPlayable ? 'is-playable' : 'is-not-playable'} ${
        isSelected ? 'is-selected' : ''
      } ${isShaking ? 'animate-nod-shake' : ''} ${className}`}
      style={{ '--suit-color': meta.color } as CSSProperties}
      onClick={(event) => {
        if (!onClick)return
        if (!isPlayable) {
          const target = event.currentTarget
          target.classList.remove('animate-nod-shake')
          void target.offsetWidth
          target.classList.add('animate-nod-shake')
          window.setTimeout(() => target.classList.remove('animate-nod-shake'), 450)
          onClick(event)
          return
        }
        onClick?.(event)
      }}
      onKeyDown={(event) => {
        if ((event.key === 'Enter' || event.key === ' ') && onClick) {
          event.preventDefault()
          event.currentTarget.click()
        }
      }}
      {...props}
    >
      <div className="card-corner card-corner-top">
        <strong>{valueLabel}</strong>
        <span><Face suit={card.suit}/></span>
      </div>

      <div className="card-art">
        <span className="card-glyph"><Face suit={card.suit} detail/></span>
        <span className="card-suit-name">{meta.label}</span>
      </div>

      <div className="card-caption">
        <span className="sr-only">{actionCaption}</span>
        <span aria-hidden="true">{card.suit==='whot'?'Wild':({1:'Hold on',2:'Pick 2',5:'Pick 3',8:'Skip',14:'Market'} as Record<number,string>)[card.value]??meta.label}</span>
      </div>

      <div className="card-corner card-corner-bottom">
        <strong>{valueLabel}</strong>
        <span><Face suit={card.suit}/></span>
      </div>
    </div>
  )
}
