import {tab} from '../components/Links'
import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Menu,X} from 'lucide-react'
import {site,href,type Page} from '../content/site'
import {Brand} from '../components/ui'
export function Nav({page}:{page:Page}){
 const [open,setOpen]=useState(false),[solid,setSolid]=useState(false)
 const bar=useRef<HTMLElement>(null)
 const line=useRef<HTMLSpanElement>(null)
 const toggle=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  const scroll=()=>{
   setSolid(window.scrollY>12)
   const room=document.documentElement.scrollHeight-window.innerHeight
   if(line.current)line.current.style.transform='scaleX('+(room>0?Math.min(1,window.scrollY/room):0)+')'
  }
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&open){setOpen(false);toggle.current?.focus()}}
  const mq=matchMedia('(min-width: 981px)'),close=()=>setOpen(false)
  scroll();window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('keydown',key);mq.addEventListener('change',close)
  return ()=>{window.removeEventListener('scroll',scroll);window.removeEventListener('keydown',key);mq.removeEventListener('change',close)}
 },[open])
 useEffect(()=>setOpen(false),[page])
 // A press outside closes the menu. Losing focus alone must not: iPhones drop it when a link is tapped,
 // and the menu would vanish before the tap reached the link.
 useEffect(()=>{
  if(!open)return
  const press=(e:PointerEvent)=>{if(!bar.current?.contains(e.target as Node))setOpen(false)}
  document.addEventListener('pointerdown',press)
  return()=>document.removeEventListener('pointerdown',press)
 },[open])
 return <header className={solid||open?'solid':''}>
  <nav className="bound" aria-label={site.navigation} ref={bar} onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setOpen(false)}} onClick={e=>{
   const a=(e.target as HTMLElement).closest('a')
   if(a){setOpen(false);if(a.href===location.href)window.dispatchEvent(new Event('dielore-top'))}
  }}>
   <Brand/>
   <div id="links" className={'links '+(open?'opened':'')}>{site.nav.map(([id,text])=><a key={id} {...tab()} href={href(id)} aria-current={id===page?'page':undefined}>{text}</a>)}</div>
   {page!=='partner'&&<a {...tab()} href={href('partner')} className="action nav-action">{site.partners}<ArrowUpRight/></a>}
   <button ref={toggle} className="menu" aria-expanded={open} aria-controls="links" aria-label={open?site.close:site.menu} onClick={()=>{if(!open)requestAnimationFrame(()=>document.querySelector<HTMLAnchorElement>('#links a')?.focus());setOpen(!open)}}>{open?<X/>:<Menu/>}</button>
  </nav>
  <span ref={line} className="progress" aria-hidden="true"/>
 </header>
}
