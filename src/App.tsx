import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {X} from 'lucide-react'
import {Nav} from './sections/Nav'
import {Hero} from './sections/Hero'
import {Pages} from './sections/Pages'
import {Film} from './sections/Replay'
import {Story,Footer} from './sections/Sections'
import {Plain} from './sections/Plain'
import {useWalk} from './lib/useWalk'
import {useFilmReady} from './lib/useFilmReady'
import {site,release,readPage} from './content/site'
function Player({open,close}:{open:boolean;close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 useLayoutEffect(()=>{
  if(!open)return
  const el=ref.current!;el.showModal()
  const old=document.body.style.overflow;document.body.style.overflow='hidden'
  return ()=>{el.close();document.body.style.overflow=old}
 },[open])
 return <dialog ref={ref} data-lenis-prevent="" className="cinema" aria-label={site.filmTitle} onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close()}}>
 <div className="sheet"><button className="dismiss" aria-label={site.close} onClick={close}><X/></button><Film active={open}/></div></dialog>
}
export default function App(){
 const [page,setPage]=useState(readPage),[watch,play]=useState(false)
 const ready=useFilmReady(release.film&&page==='home')
 const main=useRef<HTMLElement>(null),shown=useRef(page),walk=useWalk()
 useLayoutEffect(()=>{
  const change=()=>{
   const next=readPage()
   // Opening and closing the walkthrough changes the address too, but not the page.
   if(next===shown.current)return
   shown.current=next;play(false);setPage(next);window.scrollTo({top:0,behavior:'instant'});main.current?.focus({preventScroll:true})}
  window.addEventListener('hashchange',change)
  return ()=>window.removeEventListener('hashchange',change)
 },[])
 useEffect(()=>{
  document.title=page==='home'?site.homeTitle:(page==='partner'?site.partners:site.nav.find(([id])=>id===page)?.[1])+' — Dielore'
  const top=()=>{if(page!=='home')window.scrollTo({top:0})}
  window.addEventListener('dielore-top',top)
  return ()=>window.removeEventListener('dielore-top',top)
 },[page])
 return <div id="top">
 <a className="skip" href="#main" onClick={e=>{e.preventDefault();main.current?.focus()}}>{site.skip}</a>
 <Nav page={page}/><main tabIndex={-1} ref={main} id="main">
 {page==='home'?<><Hero watch={()=>play(true)} explain={walk.start}/><Story/></>:<Pages key={page} id={page}/>}
 </main><Footer/>{(watch||ready)&&<Player open={watch} close={()=>play(false)}/>}
 {page==='home'&&walk.open&&<Plain close={walk.close}/>}</div>
}
