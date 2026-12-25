import {tab} from '../components/Links'
import {useEffect,useRef,useState,type CSSProperties,type RefObject} from 'react'
import {ArrowDown,ArrowRight,ArrowLeft,Play,Layers,Minus,Plus} from 'lucide-react'
import {Label,Counts} from '../components/ui'
import {site,href,counts,review} from '../content/site'
import {useMedia,useReducedMotion} from '../lib/useReducedMotion'
import {useScrollProgress} from '../lib/useScrollProgress'
import {useChip} from '../lib/useChip'
import {asset} from '../lib/assets'
const parts=['substrate','routing','silicon']
export function Reading(){return <div className="reading">
 <code>{site.signal}</code><div><span>{site.pass} <strong>0</strong></span><span>{site.fail} <strong>1</strong></span></div>
</div>}
export function RTL(){return <div className="rtl"><code>{site.file}</code><pre>{site.prefix}{'\n'}  {'{'}<mark>{site.value}</mark>{site.suffix}</pre></div>}
function Still({index}:{index:number}){
 return <img className="still" width="685" height="587" alt="" draggable={false} loading="lazy" src={asset('posters/chapter-'+index+'.webp')}/>
}
function Illustration({index=0,track,film,onScene}:{index?:number;track:RefObject<HTMLElement|null>;film:'wide'|'phone'|null;onScene?:(i:number)=>void}){
 const canvas=useRef<HTMLCanvasElement>(null)
 useChip(track,canvas,film,onScene)
 const [layer,selectLayer]=useState(0),[spread,toggle]=useState(false)
 const [ready,load]=useState(false)
 const first=index===0
 useEffect(()=>{if(!first)toggle(false)},[first])
 // Fetch the later pictures once the first screen is done, so none of them pops in while scrolling.
 useEffect(()=>{
  if(!film)return
  const start=()=>load(true)
  if(document.readyState==='complete'){start();return}
  window.addEventListener('load',start)
  return()=>window.removeEventListener('load',start)
 },[film])
 function explore(){if(!spread)selectLayer(0);toggle(!spread)}
 return <figure className={'figure '+(spread&&first?'spread ':'')+(first?'':'chapter-figure')} data-selected={layer}>
 <div className="stage" data-scene={index}>
  <div className="poster-layer" aria-hidden="true">
  <picture className="ground" data-on={first||undefined}>
   <source media="(max-width:800px)" srcSet={asset('posters/shadow-sm.webp')}/>
   <img className="shadow" src={asset('posters/shadow.webp')} alt="" width="1470" height="1260" draggable={false}/></picture>
  <span className="drift" data-on={first||undefined}>{parts.map(part=><picture key={part}>
   <source media="(max-width:800px)" srcSet={asset('posters/'+part+'-sm.webp')}/>
   <img className={part} decoding="sync" fetchPriority={part==='substrate'?'high':'auto'} src={asset('posters/'+part+'.webp')} alt="" width="1470" height="1260" draggable={false}/></picture>)}</span>
  {(ready||!first)&&site.steps.map((step,i)=><img key={step.short} className="still" data-on={index===i+1||undefined} alt="" draggable={false} src={asset('posters/chapter-'+(i+1)+'.webp')}/>)}
  <canvas ref={canvas} className="chip"/>
  </div>
  {first&&<><button className="touch" type="button" aria-label={site.toggle} aria-describedby="die-label" aria-pressed={spread} onClick={explore}/>
  <span id="die-label" className="sr-only">{site.die}</span>
  <span className="leader" aria-hidden="true"><span/><Label>{site.layers[0]}</Label></span></>}
 </div>
 {first&&spread&&<div className="guide-layers">
 <div role="group" aria-label={site.layerGuide} className="layer-choices">
 {site.layers.map((name,i)=><button type="button" key={name} onClick={()=>selectLayer(i)} aria-pressed={layer===i}>
 <span aria-hidden="true">0{i+1}</span>{name}</button>)}
 </div>
 <div className="layer-note" aria-live="polite" aria-atomic="true">
 <strong>{site.layers[layer]}</strong><p key={layer}>{site.layerNotes[layer]}</p>
 </div></div>}
 <figcaption>{first?<button className="layer-control" aria-pressed={spread} onClick={explore}><Layers/><Label>{spread?site.assemble:site.explode}</Label>{spread?<Minus/>:<Plus/>}</button>:<Label>{site.steps[index-1].caption}</Label>}</figcaption>
 </figure>
}
function Groups(){
 const [pick,select]=useState(0)
 const dialog=useRef<HTMLDialogElement>(null)
 return <div className="counts"><Label>{site.groupNote}</Label>
 <div>{counts.map((n,j)=><button key={j} onClick={()=>select(j)} aria-pressed={pick===j} aria-label={site.group+' '+(j+1)+', '+n} title={site.samples[j][0]}>{n}</button>)}</div>
 <dl aria-live="polite"><div><dt>{site.sample}</dt><dd>{site.samples[pick][0]}</dd></div>
 <div><dt>{site.suspect}</dt><dd>{site.samples[pick][1]}</dd></div></dl>
 <button className="inline-link group-more" onClick={()=>dialog.current?.showModal()}>{review.details}<ArrowRight/></button>
 <dialog ref={dialog} className="group-dialog" aria-labelledby="group-name" data-lenis-prevent="" onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}>
 <div className="sheet"><Label>{site.example} · {site.group} {pick+1}</Label>
 <h2 id="group-name">{site.samples[pick][0]}</h2>
 <code>{site.samples[pick][1]}</code><p>{review.groupNotes[pick]}</p>
 <Label>{review.groupTitle}</Label><p>{counts[pick]===1?review.single:review.groupText}</p>
 {(pick===0||pick===4||pick===1||pick===7)&&<p>{review.same}</p>}
 <button className="action" onClick={()=>dialog.current?.close()}>{review.close}</button></div></dialog></div>
}
// On phones the chip stays on screen for a short stretch and moves through the same five scenes.
function PhoneChip({film}:{film:'phone'|null}){
 const track=useRef<HTMLDivElement>(null),[scene,setScene]=useState(0)
 const step=site.steps[scene-1]
 return <div className="chip-run" ref={track}><div className="chip-hold">
  <Illustration index={scene} track={track} film={film} onScene={setScene}/>
  <div className="chip-line">{step&&<div key={scene}><Label>{step.tag}</Label><strong>{step.title} {step.em}</strong></div>}</div>
 </div></div>
}
export function Hero({watch}:{watch:()=>void}){
 const root=useRef<HTMLElement>(null)
 const compact=useMedia('(max-width:800px), (max-height:560px)'),reduced=useReducedMotion()
 const simple=compact||reduced
 const {index,go}=useScrollProgress(root,simple)
 const chapters=[site.start,...site.steps.map(item=>item.short)]
 useEffect(()=>{
  const top=()=>go(0)
  window.addEventListener('dielore-top',top)
  return ()=>window.removeEventListener('dielore-top',top)
 },[go])
 return <section ref={root} className={'journey '+(simple?'simple':'cinematic')} aria-labelledby="promise">
 <div className="hero bound">
 <a href="#after-journey" className="skip" onClick={e=>{e.preventDefault();document.getElementById('after-journey')?.focus()}}>{site.skipStory}</a>
 <div className="main-grid">
  <div className="slides">
   <div className="copy" data-step="" data-on={index===0||undefined} inert={!simple&&index!==0}>
    <div className="kicker"><i aria-hidden="true"/><Label>{site.label}</Label></div>
    <h1 id="promise">{site.heading[0]}<br/>{site.heading[1]} <em>{site.heading[2]}</em></h1>
    <p>{site.sub}</p>
    <div className="actions">
     <button className="action" onClick={watch}><Play fill="currentColor"/>{site.watch}</button>
     <a className="inline-link hero-pilot" {...tab()} href={href('partner')}>{site.cta}<ArrowRight/></a>
    </div>
    <small className="stage-note"><strong>{review.stage}</strong><br/>{review.runs}</small>
    <div className="proof"><Label>{site.proof.label}</Label><Counts/>
     <small>{site.proof.text} <a {...tab()} href={href('bench')}>{site.proof.link}</a></small></div>
   </div>
   {simple&&<PhoneChip film={compact&&!reduced?'phone':null}/>}
   {site.steps.map((item,i)=>simple&&[0,1,3,4].includes(i)?null:<article className="copy chapter" data-step="" data-on={index===i+1||undefined} key={item.tag} inert={!simple&&index!==i+1}>
    <div className="kicker"><i/><Label>{item.tag}</Label></div>
    <h2>{item.title}<br/><em>{item.em}</em></h2>
    <p>{item.copy}</p>
    {i===2&&<Groups/>}
    {i===3&&<Reading/>}{i===4&&<><RTL/><a className="inline-link" {...tab()} href={href('how')}>{site.see}<ArrowRight/></a></>}
    {simple&&<figure><Still index={i+1}/><figcaption><Label>{item.caption}</Label></figcaption></figure>}
   </article>)}
  </div>
  {!simple&&<Illustration index={index} track={root} film="wide"/>}
 </div>
 {!simple&&<div className="baseline" style={{'--progress':index/5} as CSSProperties}>
  <button className="next" onClick={()=>index===5?document.getElementById('after-journey')?.scrollIntoView():go(index+1)}><ArrowDown/><Label>{index?site.jump:site.scroll}</Label></button>
  <div className="rail" role="group" aria-label={site.chapters}>
   {chapters.map((word,i)=><button key={word} aria-label={word} aria-current={i===index?'step':undefined} onClick={()=>go(i)}><Label>{String(i+1).padStart(2,'0')}</Label>{i===index&&<Label>{word}</Label>}</button>)}
  </div>
  <div className="arrows"><button disabled={!index} aria-label={site.previous} onClick={()=>go(index-1)}><ArrowLeft/></button>
  <button aria-label={index===5?site.reset:site.jump} onClick={()=>go(index===5?0:index+1)}>{index===5?<Label>{site.reset}</Label>:<ArrowRight/>}</button></div>
 </div>}
 </div>
 </section>
}
