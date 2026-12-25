import {useEffect,type RefObject} from 'react'
import {asset} from './assets'
// The chip film: frames of the 3D model, rendered once and packed into one file, so no 3D runs on the visitor's device.
// File layout: frame count, then (frame number, byte length) pairs, then the WebP pictures, widest spacing first.
const SCENES=5,GAP=24,COARSE=31
type Net=Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}
export function progress(el:HTMLElement){
 return Math.min(1,Math.max(0,-el.getBoundingClientRect().top/(el.offsetHeight-window.innerHeight)))
}
export function useChip(track:RefObject<HTMLElement|null>,canvas:RefObject<HTMLCanvasElement|null>,film:'wide'|'phone'|null,onScene?:(i:number)=>void){
 useEffect(()=>{
  const el=track.current,view=canvas.current,pen=view?.getContext('2d')
  if(!film||!el||!view||!pen)return
  const stage=view.parentElement!.parentElement!
  const net=(navigator as Net).connection
  const frames=new Map<number,Blob>(),ready=new Map<number,ImageBitmap>(),busy=new Set<number>()
  const stop=new AbortController()
  let at=progress(el)*SCENES*GAP,shown=-1,tick=0,last=0,moved=0,scene=-1
  // Each scene holds for a moment, and the chip moves between holds.
  function goal(now:number){
   const x=progress(el!)*SCENES,near=Math.round(x)
   if(near!==scene){scene=near;onScene?.(near)}
   if(now-moved>140)return near*GAP
   const f=Math.min(1,Math.max(0,(x%1-.1)/.8))
   return (Math.floor(x)+f*f*(3-2*f))*GAP
  }
  function nearest(n:number){
   let best=-1
   for(const k of frames.keys())if(best<0||Math.abs(k-n)<Math.abs(best-n))best=k
   return best
  }
  function decode(k:number){
   if(k<0||ready.has(k)||busy.has(k)||busy.size>3)return
   busy.add(k)
   createImageBitmap(frames.get(k)!).then(map=>{
    if(stop.signal.aborted){map.close();return}
    ready.set(k,map)
    if(ready.size>16){
     const far=[...ready.keys()].reduce((a,b)=>Math.abs(b-at)>Math.abs(a-at)?b:a)
     ready.get(far)!.close();ready.delete(far)
    }
    draw()
   }).catch(()=>frames.delete(k)).finally(()=>busy.delete(k))
  }
  function draw(){
   if(frames.size<COARSE)return
   const want=nearest(at)
   decode(want)
   let best=-1
   for(const k of ready.keys())if(best<0||Math.abs(k-at)<Math.abs(best-at))best=k
   if(best<0)return
   if(best!==shown){
    const map=ready.get(best)!
    // Drawn at the exact screen size, because Safari's engine leaves jagged edges when it scales a canvas itself.
    const w=Math.round(Math.min(map.width,view!.clientWidth*devicePixelRatio)),h=Math.round(w*map.height/map.width)
    if(view!.width!==w||view!.height!==h){view!.width=w;view!.height=h}
    pen!.imageSmoothingQuality='high'
    pen!.clearRect(0,0,w,h);pen!.drawImage(map,0,0,w,h);shown=best
   }
   // The first frames start at the size and place of the still picture, so the hand-over doesn't jump.
   const k=1-Math.min(1,at/14)
   view!.style.transform=k?`translate(${1.6*k}%,${-1.4*k}%) scale(${1+.035*k})`:''
   // At the top of the page the sharper still picture stays in place.
   stage.toggleAttribute('data-chip',at>.5&&Math.abs(best-at)<GAP/2)
  }
  function run(now:number){
   const to=goal(now),dt=Math.min(64,now-last);last=now
   at+=(to-at)*(1-Math.exp(-dt/85))
   if(Math.abs(to-at)<.04)at=to
   draw()
   if(frames.size>=COARSE&&to!==at)for(let i=1;i<4;i++)decode(nearest(at+Math.sign(to-at)*i*2))
   tick=at===to&&now-moved>140?0:requestAnimationFrame(run)
  }
  function wake(){
   moved=performance.now()
   if(!tick){last=moved;tick=requestAnimationFrame(run)}
  }
  async function load(){
   if(net?.saveData||/2g/.test(net?.effectiveType??''))return
   const res=await fetch(asset('chip/'+film+'.bin'),{signal:stop.signal,priority:'low'})
   if(!res.ok||!res.body)return
   const reader=res.body.getReader()
   let held=new Uint8Array(0),list:[number,number][]|null=null
   for(;;){
    const {done,value}=await reader.read()
    if(done)break
    const next=new Uint8Array(held.length+value.length);next.set(held);next.set(value,held.length);held=next
    const read=new DataView(held.buffer)
    let from=0
    if(!list){
     if(held.length<4)continue
     const n=read.getUint32(0,true)
     if(held.length<4+n*8)continue
     list=Array.from({length:n},(_,i)=>[read.getUint32(4+i*8,true),read.getUint32(8+i*8,true)])
     from=4+n*8
    }
    while(list.length&&held.length-from>=list[0][1]){
     const [k,size]=list.shift()!
     frames.set(k,new Blob([held.slice(from,from+size)],{type:'image/webp'}));from+=size
     if(frames.size===COARSE)wake()
    }
    held=held.slice(from)
   }
   wake()
  }
  // Nothing here starts until the page itself has finished loading.
  const start=()=>void load().catch(()=>{})
  if(document.readyState==='complete')start()
  else window.addEventListener('load',start,{once:true,signal:stop.signal})
  wake()
  window.addEventListener('scroll',wake,{passive:true,signal:stop.signal})
  window.addEventListener('resize',()=>{shown=-1;wake()},{signal:stop.signal})
  return()=>{stop.abort();cancelAnimationFrame(tick);ready.forEach(map=>map.close());stage.removeAttribute('data-chip')}
 },[track,canvas,film,onScene])
}
