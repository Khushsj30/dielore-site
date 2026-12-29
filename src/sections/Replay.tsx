import {Samples} from './Wave'
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ArrowRight,ChevronLeft,ChevronRight,Play,Pause,RotateCcw,SquareTerminal,Film as FilmIcon} from 'lucide-react'
import {site,release,href,review} from '../content/site'
import {asset} from '../lib/assets'
import {Label} from '../components/ui'
import {useFilmReady} from '../lib/useFilmReady'
import {useReducedMotion} from '../lib/useReducedMotion'
const r=release.replay
/** The player stays mounted while closed, so the poster and the first seconds are already here when someone clicks. */
export function Film({active}:{active:boolean}){
 const ref=useRef<HTMLVideoElement>(null)
 const tries=useRef(0),timer=useRef(0),[broken,setBroken]=useState(false)
 const [src]=useState(()=>asset(Math.min(window.innerWidth,window.innerHeight)<=600?'dielore-film-7b-phone.mp4':'dielore-film-7b.mp4'))
 const [saver]=useState(()=>Boolean((navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData))
 useLayoutEffect(()=>{
  const v=ref.current!
  if(!active)return
  // If the background load dropped, the player stays dead until it's asked to load again.
  tries.current=0;setBroken(false)
  if(v.error||v.networkState===HTMLMediaElement.NETWORK_NO_SOURCE)v.load()
  // Runs inside the click, which is what lets phones play with sound.
  v.play().catch(()=>{})
  return ()=>{clearTimeout(timer.current);v.pause();v.currentTime=0}
 },[active])
 function retry(){
  if(!active)return
  if(tries.current++>=2){setBroken(true);return}
  timer.current=window.setTimeout(()=>{const v=ref.current;if(v){v.load();v.play().catch(()=>{})}},700)
 }
 return <><div className="film-disclosure">{review.film}</div><video ref={ref} aria-label={site.filmTitle} playsInline controls preload={saver?'none':'auto'} poster={asset('film-poster-v7.webp')} src={src} onError={retry} onPlaying={()=>setBroken(false)}>
 <track kind="captions" src={asset('dielore-v7.vtt')} srcLang="en" label={site.captions}/>
 <a href={src}>{site.fallback}</a></video>
 <p className="film-help" role="status">{broken&&site.stuck+' '}<a href={src}>{site.fallback}</a></p></>
}

function Evidence({at}:{at:number}){
 const step=r.steps[at]
 return <article key={at} className="artifact">
 <Label>{step.caption}</Label><h3>{step.heading}</h3>
 {at===0?<div className="test-line"><code>{step.excerpt}</code><b>{site.fail}</b></div>:
 at===1?<Samples/>:at===2?<blockquote>“{site.how.spec}”<cite>{step.excerpt}</cite></blockquote>:
 <div className="source"><code>{step.excerpt}</code>
 <pre>{site.prefix}{'\n'}  {'{'}<mark>{site.value}</mark>{site.suffix}</pre>
 {at===4&&<><Label>{r.delta}</Label><pre>{site.prefix}{'\n'}  {'{'}<mark>1'b0</mark>{site.suffix}</pre></>}</div>}
 <p>{step.body}</p></article>
}
function Console(){
 const [at,select]=useState(0),[playing,play]=useState(false),[typed,type]=useState<number>(100)
 const reduced=useReducedMotion(),step=r.steps[at],last=at===r.steps.length-1
 const full=reduced||typed>=step.line.length
 useEffect(()=>{
  if(!playing)return
  const timer=setTimeout(()=>{
   if(!full){type(v=>v+2);return}
   if(last)play(false)
   else{select(at+1);type(0)}
  },full?(last?100:3200):42)
  return()=>clearTimeout(timer)
 },[playing,typed,at,full,last])
 useEffect(()=>{
  const hide=()=>{if(document.hidden)play(false)}
  document.addEventListener('visibilitychange',hide)
  return()=>document.removeEventListener('visibilitychange',hide)
 },[])
 function reveal(){
  if(matchMedia('(max-width:980px)').matches)requestAnimationFrame(()=>document.querySelector('.player-controls')?.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'}))
 }
 function goto(n:number){play(false);select(n);type(100);reveal()}
 function toggle(){
  if(playing){play(false);return}
  if(last&&full){select(0);type(0)}
  else if(!at&&full)type(0)
  play(true);reveal()
 }
 return <div className="console-grid">
  <div className="terminal">
   <div className="term-title"><SquareTerminal/><Label>{r.terminal}</Label><span>{String(at+1).padStart(2,'0')} / 05</span></div>
   <div className="log" role="group" aria-label={r.choose}>
    <code>$ {r.prompt}</code>
    {r.steps.map((s,i)=><button key={s.name} aria-current={at===i?'step':undefined} onClick={()=>goto(i)}>
     <span>{'0'+(i+1)}</span><code>{i>at?s.name:at===i&&!reduced?s.line.slice(0,typed):s.line}{i===at&&<i/>}</code>
    </button>)}
   </div>
   <div className="player-controls">
    <button onClick={toggle}>{playing?<Pause/>:<Play/>}{playing?r.pause:last&&full?r.restart:at||!full?r.resume:r.run}</button>
    <button aria-label={r.prev} disabled={!at} onClick={()=>goto(at-1)}><ChevronLeft/></button>
    <button aria-label={r.next} disabled={last} onClick={()=>goto(at+1)}><ChevronRight/></button>
    <button aria-label={r.restart} onClick={()=>goto(0)}><RotateCcw/></button>
   </div>
  </div>
  <div aria-live="polite" aria-atomic="true"><Evidence at={at}/></div>
 </div>
}
export function Replay({standalone=false}:{standalone?:boolean}){
 const ready=useFilmReady(release.film)
 const [movie,set]=useState(false),Title=standalone?'h1':'h2'
 return <section id="after-journey" tabIndex={-1} className="replay">
  <div className="bound">
   <div className="split-title"><div><Label>{r.tag}</Label><Title>{r.title} <em>{r.em}</em></Title></div>
    {release.film&&<button className="switcher" onClick={()=>set(!movie)}>{movie?<SquareTerminal/>:<FilmIcon/>}{movie?r.back:r.film}</button>}</div>
   <div className="replay-note"><Label>{movie?r.clip:site.synthetic}</Label><p>{movie?site.film.description:r.context}</p></div>
   {(movie||ready)&&<div className="screen" hidden={!movie}><Film active={movie}/></div>}
   {!movie&&<Console/>}
   <div className="under-console"><p>{movie?site.unknown:r.caveat}</p></div>
  </div>
 </section>
}
