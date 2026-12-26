import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight} from 'lucide-react'
import {plain} from '../content/plain'
import {Label} from '../components/ui'
import {useCompact} from '../lib/useCompact'
import {useReducedMotion} from '../lib/useReducedMotion'
import {City} from './City'
const last=plain.steps.length-1
function Words({i}:{i:number}){
 const step=plain.steps[i]
 return <><h2>{step.title} <em>{step.em}</em></h2><p>{step.copy}</p>
 {i===last&&<dl className="why">{plain.why.map(([simple,term])=><div key={term}><dt>{simple}</dt><dd>{term}</dd></div>)}</dl>}</>
}
// Laptops: the picture holds still while a short scroll moves the story. Phones and tablets: swipe the cards or tap Next.
export function Plain(){
 const root=useRef<HTMLDivElement>(null),track=useRef<HTMLDivElement>(null)
 const compact=useCompact(),reduced=useReducedMotion(),cards=compact||reduced
 const [index,setIndex]=useState(0),[seen,setSeen]=useState(false)
 useEffect(()=>{
  const watch=new IntersectionObserver(([entry])=>setSeen(entry.isIntersecting))
  watch.observe(root.current!)
  return()=>watch.disconnect()
 },[])
 useEffect(()=>{
  if(cards){setIndex(0);return}
  const sync=()=>{
   const el=root.current!,p=-el.getBoundingClientRect().top/(el.offsetHeight-innerHeight)
   setIndex(Math.min(last,Math.max(0,Math.floor(p*(last+1)))))
  }
  sync();window.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync)
  return()=>{window.removeEventListener('scroll',sync);window.removeEventListener('resize',sync)}
 },[cards])
 function go(i:number){
  if(cards){track.current!.scrollTo({left:i*track.current!.clientWidth});return}
  const el=root.current!
  window.scrollTo({top:el.getBoundingClientRect().top+scrollY+(el.offsetHeight-innerHeight)*(i+.5)/(last+1),behavior:'instant'})
 }
 const swiped=()=>{const el=track.current!;setIndex(Math.min(last,Math.round(el.scrollLeft/(el.clientWidth||1))))}
 return <section id={plain.id} tabIndex={-1} className={'plain '+(cards?'by-card':'by-scroll')+(seen?' seen':'')} aria-label={plain.group}>
 <div className="plain-run" ref={root}><div className="plain-view"><div className="bound plain-grid">
  <Label>{plain.label}</Label>
  <City step={index}/>
  {cards?<div className="cards" ref={track} onScroll={swiped} role="group" aria-label={plain.group} tabIndex={0}>{plain.steps.map((step,i)=><article className="card-step" key={step.title}><Words i={i}/></article>)}</div>:
  <div className="plain-words">{plain.steps.map((step,i)=><article key={step.title} data-on={i===index||undefined} inert={i!==index}><Words i={i}/></article>)}</div>}
  <div className="pager">
   <button aria-label={plain.previous} disabled={!index} onClick={()=>go(index-1)}><ArrowLeft/></button>
   <div className="dots" role="img" aria-label={plain.step+' '+(index+1)+' / '+(last+1)}>{plain.steps.map((step,i)=><i key={step.title} data-on={i===index||undefined}/>)}</div>
   <button className="onwards" onClick={()=>go(index===last?0:index+1)}>{index===last?plain.again:plain.next}<ArrowRight/></button>
  </div>
 </div></div></div></section>
}
