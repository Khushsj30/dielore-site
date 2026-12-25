import {tab} from '../components/Links'
import {Component,Suspense,lazy,useCallback,useEffect,useRef,useState,type ReactNode,type PointerEvent} from 'react'
import {ArrowDown,ArrowRight,ArrowLeft,ArrowUpRight,Play,Layers,Minus,Plus} from 'lucide-react'
import {Label,Counts} from '../components/ui'
import {site,href,counts,review} from '../content/site'
import {useMedia,useReducedMotion} from '../lib/useReducedMotion'
import {useScrollProgress} from '../lib/useScrollProgress'
import {quality,type Quality,type Rig} from '../lib/quality'
import {asset} from '../lib/assets'
const Scene=lazy(()=>import('../three/Scene'))
class Guard extends Component<{children:ReactNode;failed:()=>void}>{
 state={error:false}
 static getDerivedStateFromError(){return {error:true}}
 componentDidCatch(){this.props.failed()}
 render(){return this.state.error?null:this.props.children}
}
const parts=['shadow','substrate','routing','silicon']
export function Reading(){return <div className="reading">
 <code>{site.signal}</code><div><span>{site.pass} <strong>0</strong></span><span>{site.fail} <strong>1</strong></span></div>
</div>}
export function RTL(){return <div className="rtl"><code>{site.file}</code><pre>{site.prefix}{'\n'}  {'{'}<mark>{site.value}</mark>{site.suffix}</pre></div>}
function Still({index}:{index:number}){
 return <img className="still" alt="" draggable={false} loading="lazy" src={asset('posters/chapter-'+index+'.webp')}/>
}
function Illustration({state,index,tier}:{state:Rig;index:number;tier:Quality}){
 const [layer,selectLayer]=useState(0)
 const [spread,toggle]=useState(false),[live,show]=useState(false)
 const [unavailable,disable]=useState(false)
 const ready=useCallback(()=>show(true),[])
 const failed=useCallback(()=>{show(false);disable(true)},[])
 useEffect(()=>{state.spread=Number(spread&&!index);state.frame()},[spread,state,index])
 const stage=useRef<HTMLDivElement>(null)
 function move(e:PointerEvent<HTMLDivElement>){
  if(spread||e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const node=e.currentTarget,box=node.getBoundingClientRect()
  state.dx=(e.clientX-box.left)/box.width-.5;state.dy=(e.clientY-box.top)/box.height-.5
  node.style.setProperty('--dx',String(state.dx));node.style.setProperty('--dy',String(state.dy))
 }
 function reset(){state.dx=state.dy=0;stage.current?.style.removeProperty('--dx');stage.current?.style.removeProperty('--dy')}
 const first=index===0
 useEffect(()=>{if(!first)toggle(false)},[first])
 function explore(){
  if(!spread){reset();selectLayer(0)}
  toggle(!spread)
 }
 return <figure className={'figure '+(spread&&first?'spread ':'')+(live?'live ':'')+(first?'':'chapter-figure')} data-tier={tier} data-selected={layer}>
 <div className="stage" data-scene={index} ref={stage} onPointerMove={move} onPointerLeave={reset}>
  <div className="poster-layer" aria-hidden="true">
  {first?<span className="drift">{parts.map(part=><img key={part} className={part} fetchPriority={part==='substrate'?'high':'auto'} src={asset('posters/'+part+(window.innerWidth<=800?'-sm':'')+'.webp')} alt="" width="1470" height="1260" draggable={false}/>)}</span>:!live&&<Still index={index}/>}
  </div>
  {!unavailable&&tier!=='low'&&<div className="viewport" aria-hidden="true">
    <Guard failed={failed}><Suspense fallback={null}><Scene state={state} quality={tier} ready={ready} failed={failed}/></Suspense></Guard>
  </div>}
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
function Groups({state}:{state:Rig}){
 const [pick,select]=useState(0)
 const dialog=useRef<HTMLDialogElement>(null)
 function choose(index:number){select(index);state.selection=index;state.frame()}
 return <div className="counts"><Label>{site.groupNote}</Label>
 <div>{counts.map((n,j)=><button key={j} onClick={()=>choose(j)} aria-pressed={pick===j} aria-label={site.group+' '+(j+1)+', '+n} title={site.samples[j][0]}>{n}</button>)}</div>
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
export function Hero({watch}:{watch:()=>void}){
 const root=useRef<HTMLElement>(null)
 const compact=useMedia('(max-width:800px), (max-height:560px)',true),reduced=useReducedMotion()
 const [tier,choose]=useState<Quality|null>(null)
 useEffect(()=>{if(!compact&&!reduced){const id=setTimeout(()=>choose(quality()),330);return()=>clearTimeout(id)}},[compact,reduced])
 const simple=compact||reduced||tier==='low'
 const {index,state,go}=useScrollProgress(root,simple)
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
   <div className="copy" data-step="" inert={!simple&&index!==0}>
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
   {simple&&<Illustration state={state} index={0} tier="low"/>}
   {site.steps.map((item,i)=>simple&&[0,1,3,4].includes(i)?null:<article className="copy chapter" data-step="" key={item.tag} inert={!simple&&index!==i+1}>
    <div className="kicker"><i/><Label>{item.tag}</Label></div>
    <h2>{item.title}<br/><em>{item.em}</em></h2>
    <p>{item.copy}</p>
    {i===2&&<Groups state={state}/>}
    {i===3&&<Reading/>}{i===4&&<><RTL/><a className="inline-link" {...tab()} href={href('how')}>{site.see}<ArrowRight/></a></>}
    {simple&&<figure><Still index={i+1}/><figcaption><Label>{item.caption}</Label></figcaption></figure>}
   </article>)}
  </div>
  {!simple&&<Illustration state={state} index={index} tier={tier??"low"}/>}
 </div>
 {!simple&&<div className="baseline">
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
