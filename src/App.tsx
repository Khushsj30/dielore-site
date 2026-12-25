import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {X} from 'lucide-react'
import {Nav} from './sections/Nav'
import {Hero} from './sections/Hero'
import {Pages} from './sections/Pages'
import {Film} from './sections/Replay'
import {Story,Footer} from './sections/Sections'
import {site,readPage} from './content/site'
function Player({close}:{close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const el=ref.current!;el.showModal()
  const old=document.body.style.overflow;document.body.style.overflow='hidden'
  return ()=>{el.close();document.body.style.overflow=old}
 },[])
 return <dialog ref={ref} data-lenis-prevent="" className="cinema" aria-label={site.filmTitle} onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close()}}>
 <div className="sheet"><button className="dismiss" aria-label={site.close} onClick={close}><X/></button><Film/></div></dialog>
}
export default function App(){
 const [page,setPage]=useState(readPage),[watch,play]=useState(false)
 const main=useRef<HTMLElement>(null)
 useLayoutEffect(()=>{
  document.getElementById('root')?.removeAttribute('data-static')
  const change=()=>{play(false);setPage(readPage());window.scrollTo({top:0,behavior:'instant'});main.current?.focus({preventScroll:true})}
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
 {page==='home'?<><Hero watch={()=>play(true)}/><Story/></>:<Pages key={page} id={page}/>}
 </main><Footer/>{watch&&<Player close={()=>play(false)}/>}</div>
}
