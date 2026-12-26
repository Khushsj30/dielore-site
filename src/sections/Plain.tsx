import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight} from 'lucide-react'
import {plain} from '../content/plain'
import {href} from '../content/site'
import {asset} from '../lib/assets'
import {quality} from '../lib/quality'
import {tab} from '../components/Links'
import {Label} from '../components/ui'
import {useCompact} from '../lib/useCompact'
import {useReducedMotion} from '../lib/useReducedMotion'
import type {City} from '../three/city'
const last=plain.steps.length-1
function Words({i}:{i:number}){
 const step=plain.steps[i]
 return <><h2>{step.title} <em>{step.em}</em></h2><p>{step.copy}</p>
 {i===3&&<><dl className="why">{plain.why.map(([simple,term])=><div key={term}><dt>{simple}</dt><dd>{term}</dd></div>)}</dl><p className="unsure">{plain.unsure}</p></>}
 {i===last&&<a className="inline-link" {...tab()} href={href('film')}>{plain.more}<ArrowRight/></a>}</>
}
// A still of the current step shows first, and stays for reduced motion or without WebGL. The moving city loads as it gets close.
function Picture({index,touch,beside}:{index:number;touch:boolean;beside:boolean}){
 const box=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),tag=useRef<HTMLSpanElement>(null)
 const city=useRef<City|null>(null),step=useRef(index)
 const [live,setLive]=useState(false)
 useEffect(()=>{step.current=index;city.current?.step(index)},[index])
 useEffect(()=>{
  let gone=false,asked=false,seen=false
  const stop=()=>{city.current?.dispose();city.current=null;if(!gone)setLive(false)}
  const start=()=>{
   asked=true
   const tier=quality(touch)
   if(tier==='low')return
   void import('../three/city').then(({createCity})=>{
    if(gone)return
    const weak=tier==='economy'
    city.current=createCity(canvas.current!,tag.current!,{beside,dpr:weak?1:touch?2:1.5,fps:weak?12:60,failed:stop})
    city.current.step(step.current);city.current.show(seen);setLive(true)
   }).catch(()=>{})
  }
  const near=new IntersectionObserver(([entry])=>{if(entry.isIntersecting&&!asked)start()},{rootMargin:'900px'})
  const inside=new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;city.current?.show(seen)})
  near.observe(box.current!);inside.observe(box.current!)
  return()=>{gone=true;near.disconnect();inside.disconnect();stop()}
 },[touch,beside])
 return <div className="city" data-live={live||undefined} ref={box} role="img" aria-label={plain.steps[index].alt}>
  <img src={asset('posters/city-'+(index+1)+(beside?'':'-sm')+'.webp')} alt="" loading="lazy" decoding="async"/>
  <canvas ref={canvas}/><span className="city-tag" ref={tag} aria-hidden="true">{plain.mark}</span>
 </div>
}
// Laptops: the picture holds still while a short scroll moves the story. Phones and tablets: swipe the cards or tap Next.
export function Plain(){
 const root=useRef<HTMLDivElement>(null),track=useRef<HTMLDivElement>(null)
 const compact=useCompact(),reduced=useReducedMotion(),cards=compact||reduced
 const [index,setIndex]=useState(0)
 useEffect(()=>{if(location.hash==='#'+plain.id)document.getElementById(plain.id)?.scrollIntoView({behavior:'instant'})},[])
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
 return <section id={plain.id} tabIndex={-1} className={'plain '+(cards?'by-card':'by-scroll')} aria-label={plain.group}>
 <div className="plain-run" ref={root}><div className="plain-view">
  <Picture index={index} touch={compact} beside={!cards}/>
  <div className="bound plain-grid">
  <Label>{plain.label}</Label>
  {cards?<div className="cards" ref={track} onScroll={swiped} role="group" aria-label={plain.group} tabIndex={0}>{plain.steps.map((step,i)=><article className="card-step" key={step.title}><Words i={i}/></article>)}</div>:
  <div className="plain-words">{plain.steps.map((step,i)=><article key={step.title} data-on={i===index||undefined} inert={i!==index}><Words i={i}/></article>)}</div>}
  <div className="pager">
   <button aria-label={plain.previous} disabled={!index} onClick={()=>go(index-1)}><ArrowLeft/></button>
   <div className="dots" role="img" aria-label={plain.step+' '+(index+1)+' / '+(last+1)}>{plain.steps.map((step,i)=><i key={step.title} data-on={i===index||undefined}/>)}</div>
   <button className="onwards" onClick={()=>go(index===last?0:index+1)}>{index===last?plain.again:plain.next}<ArrowRight/></button>
  </div></div>
 </div></div></section>
}
