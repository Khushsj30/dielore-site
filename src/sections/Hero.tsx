import {Component,Suspense,lazy,useCallback,useEffect,useRef,useState,type MouseEvent,type PointerEvent,type ReactNode} from 'react'
import {ArrowDown,ArrowRight,ArrowLeft,Play,Layers,Minus,Plus} from 'lucide-react'
import {Label} from '../components/ui'
import {site,review,release,href} from '../content/site'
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
// Phones and tablets get the swipe story. Laptops always scroll, also in a small window or with a touch screen,
// which can report itself as touch-first. Keep this in step with .static-wide in trust.css.
const laptop=typeof navigator!=='undefined'&&/Windows NT|CrOS/.test(navigator.userAgent)
const NARROW='(max-width:540px)',TOUCH='(hover:none) and (pointer:coarse)',MOUSE='(any-pointer:fine)'
function useCompact(){
 const narrow=useMedia(NARROW),touch=useMedia(TOUCH),mouse=useMedia(MOUSE)
 return narrow||touch&&!mouse&&!laptop
}
const parts=['substrate','routing','silicon']
export function Reading(){return <div className="reading">
 <code>{site.signal}</code><div><span>{site.pass} <strong>0</strong></span><span>{site.fail} <strong>1</strong></span></div>
</div>}
export function RTL(){return <div className="rtl"><code>{site.file}</code><pre>{site.prefix}{'\n'}  {'{'}<mark>{site.value}</mark>{site.suffix}</pre></div>}
// The 3D chip loads once the page itself has finished, so the first screen stays fast. Until then, stills of the same model show.
function useTier(touch:boolean){
 const [tier,choose]=useState<Quality|null>(null)
 useEffect(()=>{
  let id=0
  const start=()=>{id=window.setTimeout(()=>choose(quality(touch)),330)}
  if(document.readyState==='complete')start()
  else window.addEventListener('load',start,{once:true})
  return()=>{clearTimeout(id);window.removeEventListener('load',start)}
 },[touch])
 return tier
}
function Illustration({state,index}:{state:Rig;index:number}){
 const tier=useTier(state.touch)
 const [layer,selectLayer]=useState(0),[spread,toggle]=useState(false)
 const [live,show]=useState(false),[unavailable,disable]=useState(false)
 const ready=useCallback(()=>show(true),[])
 const failed=useCallback(()=>{show(false);disable(true)},[])
 const stage=useRef<HTMLDivElement>(null),drag=useRef({id:-1,x:0,y:0,far:false})
 const first=index===0
 useEffect(()=>{if(!first)toggle(false)},[first])
 useEffect(()=>{state.spread=Number(spread&&first);state.frame()},[spread,first,state])
 useEffect(()=>{
  const watch=new IntersectionObserver(([entry])=>{state.visible=entry.isIntersecting;state.frame()})
  watch.observe(stage.current!)
  return()=>{watch.disconnect();state.visible=false}
 },[state])
 function explore(){if(!spread)selectLayer(0);toggle(!spread)}
 // A press that moves turns the chip. A press that stays put is a click, and opens or closes the layers.
 function down(e:PointerEvent<HTMLDivElement>){
  if(e.button||drag.current.id>=0)return
  drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,far:false}
 }
 function move(e:PointerEvent<HTMLDivElement>){
  const d=drag.current
  if(d.id!==e.pointerId||!live)return
  if(!d.far){
   if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return
   d.far=state.held=true;e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.dataset.held=''
  }
  state.turnX+=e.clientX-d.x;state.turnY+=e.clientY-d.y
  d.x=e.clientX;d.y=e.clientY
  state.frame()
 }
 function up(e:PointerEvent<HTMLDivElement>){
  if(drag.current.id!==e.pointerId)return
  drag.current.id=-1;state.held=false
  delete e.currentTarget.dataset.held
  state.frame()
 }
 function click(e:MouseEvent){if(drag.current.far&&e.detail){drag.current.far=false;e.stopPropagation();e.preventDefault()}}
 return <figure className={'figure '+(spread&&first?'spread ':'')+(live?'live ':'')+(first?'':'chapter-figure')} data-selected={layer}>
 <div className="stage" data-scene={index} ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClickCapture={click}>
  <div className="poster-layer" aria-hidden="true">
  <picture className="ground">
   <source media="(max-width:800px)" srcSet={asset('posters/shadow-sm.webp')}/>
   <img className="shadow" src={asset('posters/shadow.webp')} alt="" width="1470" height="1260" draggable={false}/></picture>
  <span className="drift" data-on={first||undefined}>{parts.map(part=><picture key={part}>
   <source media="(max-width:800px)" srcSet={asset('posters/'+part+'-sm.webp')}/>
   <img className={part} decoding="sync" fetchPriority={part==='substrate'?'high':'auto'} src={asset('posters/'+part+'.webp')} alt="" width="1470" height="1260" draggable={false}/></picture>)}</span>
  {(tier&&!live||!first&&!live)&&site.steps.map((step,i)=><img key={step.short} className="still" data-on={index===i+1||undefined} alt="" draggable={false} src={asset('posters/chapter-'+(i+1)+'.webp')}/>)}
  </div>
  {tier&&tier!=='low'&&!unavailable&&<div className="viewport" aria-hidden="true">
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
 <figcaption>{first?<>{live&&!spread&&<span className="hint">{site.turn}</span>}<button className="layer-control" aria-pressed={spread} onClick={explore}><Layers/><Label>{spread?site.assemble:site.explode}</Label>{spread?<Minus/>:<Plus/>}</button></>:<Label>{site.steps[index-1].caption}</Label>}</figcaption>
 </figure>
}
function Step({item,i}:{item:(typeof site.steps)[number];i:number}){
 return <><div className="kicker"><i/><Label>{item.tag}</Label></div>
 <h2>{item.title}<br/><em>{item.em}</em></h2>
 <p>{item.copy}</p>
 {i===3&&<Reading/>}{i===4&&<RTL/>}</>
}
// Phones and tablets: the chip stays put, and swiping the cards below it moves it through the same five scenes.
function Swipe({state}:{state:Rig}){
 const track=useRef<HTMLDivElement>(null),[index,setIndex]=useState(0)
 const last=site.steps.length
 function sync(){
  const el=track.current!,p=Math.min(1,Math.max(0,el.scrollLeft/(el.scrollWidth-el.clientWidth||1)))
  state.goal=p;state.frame();setIndex(Math.round(p*last))
 }
 const go=(i:number)=>track.current!.scrollTo({left:i*track.current!.clientWidth})
 return <div className="swipe">
  <Illustration state={state} index={index}/>
  <div className="pager">
   <button aria-label={site.previous} disabled={!index} onClick={()=>go(index-1)}><ArrowLeft/></button>
   <div className="dots" aria-hidden="true">{[site.intro,...site.steps].map((item,i)=><i key={item.tag} data-on={i===index||undefined}/>)}</div>
   <button className="forward" aria-label={index===last?site.reset:site.jump} onClick={()=>go(index===last?0:index+1)}>{index===last?site.reset:site.next}<ArrowRight/></button>
  </div>
  <div className="cards" ref={track} onScroll={sync} role="group" aria-label={site.chapters} tabIndex={0}>
   <article className="card-step"><div className="kicker"><i/><Label>{site.intro.tag}</Label></div><h2>{site.intro.title}<br/><em>{site.intro.em}</em></h2><p>{site.intro.copy}</p></article>
   {site.steps.map((item,i)=><article className="card-step" key={item.tag}><Step item={item} i={i}/></article>)}
  </div>
 </div>
}
export function Hero({watch}:{watch:()=>void}){
 const root=useRef<HTMLElement>(null)
 const compact=useCompact(),reduced=useReducedMotion()
 const simple=compact||reduced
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
   <div className="copy" data-step="" data-on={index===0||undefined} inert={!simple&&index!==0}>
    <div className="kicker"><i aria-hidden="true"/><Label>{site.label}</Label></div>
    <h1 id="promise">{site.heading[0]} <br/>{site.heading[1]} <em>{site.heading[2]}</em></h1>
    <p>{site.sub}</p>
    <div className="actions">
     {release.film?<button className="action" onClick={watch}><Play fill="currentColor"/>{site.watch}</button>:<a className="action" href={href('film')}>{site.tryDemo}<ArrowRight/></a>}
    </div>
    <small className="stage-note">{review.runs}</small>
   </div>
   {simple&&<Swipe state={state}/>}
   {!simple&&site.steps.map((item,i)=><article className="copy chapter" data-step="" data-on={index===i+1||undefined} key={item.tag} inert={index!==i+1}><Step item={item} i={i}/></article>)}
  </div>
  {!simple&&<Illustration state={state} index={index}/>}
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
