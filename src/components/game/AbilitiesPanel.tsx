import { useRef, useState, type MouseEvent } from 'react'
import type { IconName } from '../ui/Icon'
import { Icon } from '../ui/Icon'
import { playUiSound } from '../../lib/sound'
import { useOverlayBack } from '../../hooks/useOverlayBack'

export type ClassName = 'joker' | 'wall' | 'striker' | 'mastermind'

interface AbilitiesPanelProps {
  classNameType: ClassName
  onActivateAbility: (abilityId: string, target?: string) => void
  isMyTurn: boolean
  abilityUsed?: boolean
  pending?: boolean
  feedback?: string | null
  opponents?: Array<{userId:string;username:string}>
  hand?: Array<{id:string;suit:string;value:number}>
}

export interface ClassAbilityInfo {
  id: string
  name: string
  desc: string
  icon: IconName
}

export interface ClassSetup {
  title: string
  passive: string
  passiveDesc: string
  badgeBg: string
  textColor: string
  borderColor: string
  glowClass: string
  abilities: ClassAbilityInfo[]
}

const classDetails: Record<ClassName, ClassSetup> = {
  joker: {
    title: 'The Joker',
    passive: 'Chaos Aura',
    passiveDesc: 'Rule shifts & wildcard plays occur with elevated speed.',
    badgeBg: 'bg-amber-500/15',
    textColor: 'text-amber-400',
    borderColor: 'border-amber-500/40',
    glowClass: 'shadow-[0_0_20px_rgba(217,119,6,0.35)]',
    abilities: [
      {
        id: 'mirror_play',
        name: 'Mirror Play',
        desc: 'Raise a shield against the next penalty.',
        icon: 'spark',
      },
      {
        id: 'rule_twist',
        name: 'Rule Twist',
        desc: 'Override demanded suit condition to disrupt opponents.',
        icon: 'zap',
      },
    ],
  },
  wall: {
    title: 'The Wall',
    passive: 'Fortress',
    passiveDesc: 'Passively absorbs 1 card from heavy incoming forced draw penalties.',
    badgeBg: 'bg-emerald-500/15',
    textColor: 'text-emerald-400',
    borderColor: 'border-emerald-500/40',
    glowClass: 'shadow-[0_0_20px_rgba(5,150,105,0.35)]',
    abilities: [
      {
        id: 'block',
        name: 'Iron Block',
        desc: 'Raise an impenetrable shield that absorbs the next penalty completely.',
        icon: 'shield',
      },
      {
        id: 'hold_ground',
        name: 'Hold Ground',
        desc: 'Take a steadfast defensive stance to halve forced draw penalties.',
        icon: 'lock',
      },
    ],
  },
  striker: {
    title: 'The Striker',
    passive: 'Fury',
    passiveDesc: 'Aggressive momentum empowers combo plays and multi-card chains.',
    badgeBg: 'bg-red-500/15',
    textColor: 'text-red-400',
    borderColor: 'border-red-500/40',
    glowClass: 'shadow-[0_0_20px_rgba(220,38,38,0.35)]',
    abilities: [
      {
        id: 'double_down',
        name: 'Double Strike',
        desc: 'Double the penalty of your next attack card (Pick 2 -> 4, Pick 3 -> 6).',
        icon: 'sword',
      },
      {
        id: 'relentless',
        name: 'Relentless',
        desc: 'Immediately chain another valid card after landing an attack.',
        icon: 'flame',
      },
    ],
  },
  mastermind: {
    title: 'The Mastermind',
    passive: 'Prescience',
    passiveDesc: 'Look into the market deck — the top card is revealed on your table.',
    badgeBg: 'bg-indigo-500/15',
    textColor: 'text-indigo-400',
    borderColor: 'border-indigo-500/40',
    glowClass: 'shadow-[0_0_20px_rgba(79,70,229,0.35)]',
    abilities: [
      {
        id: 'mind_read',
        name: 'Mind Read',
        desc: 'Clairvoyance: peek at an opponent\'s secret hand cards.',
        icon: 'brain',
      },
      {
        id: 'perfect_setup',
        name: 'Perfect Setup',
        desc: 'Swap one card in hand with the top card of the market deck.',
        icon: 'shuffle',
      },
    ],
  },
}

export function AbilitiesPanel({
  classNameType,
  onActivateAbility,
  isMyTurn,
  abilityUsed = false,
  pending = false,
  feedback = null,
  opponents = [],
  hand = [],
}: AbilitiesPanelProps) {
  const modal = useRef<HTMLDialogElement>(null)
  const [choosing, setChoosing] = useState<ClassAbilityInfo | null>(null)
  const [open, setOpen] = useState(false)
  useOverlayBack(open, () => { modal.current?.close(); setOpen(false) })

  const details = classDetails[classNameType] ?? classDetails.joker
  const ready = isMyTurn && !abilityUsed && !pending
  const status = pending ? 'Awaiting confirmation' : abilityUsed ? 'Spent this round' : feedback || 'One power per round'
  const cast = (abilityId:string,target?:string) => {
    if (!ready) return
    modal.current?.close()
    setOpen(false)
    setChoosing(null)
    playUiSound('tap')
    onActivateAbility(abilityId,target)
  }
  const handleCast = (ability:ClassAbilityInfo) => {
    if (!ready) return
    if (['mind_read','rule_twist','perfect_setup'].includes(ability.id)) setChoosing(ability)
    else cast(ability.id)
  }
  const selectTarget=(event:MouseEvent<HTMLButtonElement>)=>{
    const {ability,target}=event.currentTarget.dataset
    if(ability)cast(ability,target)
  }

  return <footer className="powers">
    <img alt="" src={'/class-'+classNameType+'.svg'}/>
    <strong>{details.title}</strong>
    <small role="status">{status}</small>
    <button className="mh-btn" onClick={()=>{setChoosing(null);setOpen(true);modal.current?.showModal()}}><Icon name="spark"/>{classNameType} powers
      <span className="power-status">{pending?'Pending':abilityUsed?'Spent':feedback?'Review':''}</span></button>
    <dialog ref={modal} aria-label={details.title+' powers'} className="mh-dialog power-dialog" onClose={()=>setOpen(false)} onCancel={()=>setOpen(false)}>
      <button className="mh-btn dialog-close" aria-label="Close powers" onClick={()=>{modal.current?.close();setOpen(false)}}><Icon name="close"/></button>
      <h2>{details.title}</h2>
      <p>Choose one power on your turn.</p>
      {feedback && <p role="status">{feedback}</p>}
      {!choosing && details.abilities.map(a=><button className="mh-btn ability" key={a.id} disabled={!ready} onClick={()=>handleCast(a)}>
        <Icon name={a.icon}/><span>{a.name}<small>{a.desc}</small></span>
      </button>)}
      {choosing && <div className="power-targets"><h3>{choosing.name} · Choose {choosing.id==='rule_twist'?'a shape':choosing.id==='perfect_setup'?'your card':'an opponent'}</h3>
        {choosing.id==='mind_read' && opponents.map(p=><button className="mh-btn ability" disabled={!ready} key={p.userId} data-ability="mind_read" data-target={p.userId} onClick={selectTarget}>Reveal {p.username}</button>)}
        {choosing.id==='rule_twist' && ['Circle','Triangle','Square','Cross','Star'].map(shape=><button className="mh-btn ability" disabled={!ready} key={shape} data-ability="rule_twist" data-target={shape} onClick={selectTarget}>Call {shape}</button>)}
        {choosing.id==='perfect_setup' && hand.map(c=><button className="mh-btn ability" disabled={!ready} key={c.id} data-ability="perfect_setup" data-target={c.id} onClick={selectTarget}>Swap {c.suit} {c.value}</button>)}
        <button className="mh-btn" onClick={()=>setChoosing(null)}>Choose another power</button>
      </div>}
      {!ready && <p>{pending?'Waiting for the server':abilityUsed?'Power spent this round':'Available on your turn'}</p>}
    </dialog>
  </footer>
}
