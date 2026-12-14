import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

export function Dropdown({label, value, children}: {label:string; value:string; children:ReactNode}) {
  const [open,setOpen] = useState(false)
  const [above,setAbove] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  const expand = () => {
    const rect = trigger.current!.getBoundingClientRect()
    setAbove(rect.bottom + 205 > window.innerHeight && rect.top > 150)
    setOpen(true)
  }
  const close = () => { setOpen(false); trigger.current?.focus() }
  useEffect(() => {
    if (!open) return
    const menu = root.current!
    const reposition = () => {
      const rect = trigger.current!.getBoundingClientRect()
      setAbove(rect.bottom + 205 > window.innerHeight && rect.top > 150)
    }
    window.addEventListener('resize',reposition)
    window.addEventListener('scroll',reposition,true)
    const items = Array.from(menu.querySelectorAll<HTMLElement>('[data-options] :is(button,a)'))
    items[0]?.focus({preventScroll:true})
    const outside = (e:PointerEvent) => {
      if (!menu.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown',outside)
    return () => {
      document.removeEventListener('pointerdown',outside)
      window.removeEventListener('resize',reposition)
      window.removeEventListener('scroll',reposition,true)
    }
  }, [open])
  return <div className="mh-drop" ref={root}
    onBlur={e=>{if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))setOpen(false)}}
    onKeyDown={e=>{
      if(e.key==='Escape' && open){e.preventDefault();close()}
      if(e.key!=='ArrowDown' && e.key!=='ArrowUp')return
      e.preventDefault()
      if(!open){expand();return}
      const items=Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[data-options] :is(button,a)'))
      items[(items.indexOf(e.target as HTMLElement)+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus()
    }}>
    <button type="button" aria-expanded={open} aria-controls={id} ref={trigger} aria-label={label+': '+value} onClick={()=>open?close():expand()}>
      {value}<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18l-9 11Z" fill="#ffd43f" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/></svg>
    </button>
    <div data-options className={above?'above':undefined} id={id} hidden={!open} onClick={e=>{if((e.target as Element).closest('button,a'))close()}}>{children}</div>
  </div>
}
