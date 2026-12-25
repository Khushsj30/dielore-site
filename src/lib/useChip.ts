import {useEffect,type RefObject} from 'react'
import {asset} from './assets'
import {progress,sceneReader} from './scene'
// The chip film: frames of the 3D model, rendered once and packed into one file, so no 3D runs on the visitor's device.
// The file is WebP pictures end to end, widest spacing first. Each one's own header says how long it is.
const SCENES=5,GAP=24,COARSE=31
const order=[24,8,4,2,1].reduce<number[]>((all,gap)=>{
 for(let i=0;i<=SCENES*GAP;i+=gap)if(!all.includes(i))all.push(i)
 return all
},[])
type Net=Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}
export function useChip(track:RefObject<HTMLElement|null>,canvas:RefObject<HTMLCanvasElement|null>,film:'wide'|'phone'|null,onScene?:(i:number)=>void){
 useEffect(()=>{
  const el=track.current,view=canvas.current,pen=view?.getContext('2d')
  if(!film||!el||!view||!pen)return
  const stage=view.parentElement!.parentElement!
  const net=(navigator as Net).connection
  const frames=new Map<number,Blob>(),ready=new Map<number,ImageBitmap>(),busy=new Set<number>()
  const stop=new AbortController()
  let at=progress(el)*SCENES*GAP,shown=-1,tick=0,last=0,moved=0,scene=-1,want=at,speed=0
  const read=sceneReader(SCENES)
  // The chip follows the scroll, then glides on to the full scene. It never moves against the scroll.
  function goal(now:number){
   const x=progress(el!)*SCENES,{scene:next,way}=read(x)
   if(next!==scene){scene=next;onScene?.(next)}
   if(now-moved>140)return want=next*GAP
   const f=Math.min(1,Math.max(0,(x%1-.1)/.8)),here=(Math.floor(x)+f*f*(3-2*f))*GAP
   return want=way<0?Math.min(want,here):way?Math.max(want,here):next*GAP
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
   decode(nearest(at))
   let low=-1,high=-1
   for(const k of ready.keys()){
    if(k<=at&&k>low)low=k
    if(k>=at&&(high<0||k<high))high=k
   }
   if(low<0&&high<0)return
   // Between two frames, one melts into the other, so slow motion stays smooth.
   const mix=low>=0&&high>low&&high-low<=4
   const best=mix?at:low<0||(high>=0&&high-at<at-low)?high:low
   // While moving, a frame that would step back is skipped.
   if(best!==shown&&(shown<0||(best-shown)*(want-at)>=0)){
    const map=ready.get(mix?low:best)!
    // Drawn at the exact screen size, because Safari's engine leaves jagged edges when it scales a canvas itself.
    const w=Math.round(Math.min(map.width,view!.clientWidth*devicePixelRatio)),h=Math.round(w*map.height/map.width)
    if(view!.width!==w||view!.height!==h){view!.width=w;view!.height=h}
    const part=mix?(at-low)/(high-low):0
    pen!.imageSmoothingQuality='high'
    pen!.clearRect(0,0,w,h)
    pen!.globalAlpha=1-part;pen!.drawImage(map,0,0,w,h)
    if(part){
     pen!.globalCompositeOperation='lighter';pen!.globalAlpha=part;pen!.drawImage(ready.get(high)!,0,0,w,h)
     pen!.globalCompositeOperation='source-over'
    }
    shown=best
   }
   // At the top of the page the sharper still picture shows. It is the same picture as the first frame.
   if(stage.hasAttribute('data-chip')?at<=.5&&best<=1:at>.5&&Math.abs(best-at)<3)stage.toggleAttribute('data-chip')
   // From here on the film alone decides what shows, so no other still can flash in between.
   if(at<=.5||stage.hasAttribute('data-chip'))stage.setAttribute('data-film','')
  }
  function run(now:number){
   const to=goal(now),dt=Math.min(64,now-last);last=now
   // Soft start, steady middle, soft stop: about a second and a half per scene, quicker over a long scroll.
   const gap=to-at,top=Math.max(20,Math.abs(gap)*1.1)
   speed+=(Math.sign(gap)*Math.min(top,Math.abs(gap)*5)-speed)*(1-Math.exp(-dt/160))
   const next=at+speed*dt/1000
   if(Math.abs(gap)<.04||(to-next)*gap<=0){at=to;speed=0}else at=next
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
   const res=await fetch(asset('chip/'+film+'.webp'),{signal:stop.signal,priority:'low'})
   if(!res.ok||!res.body)return
   const reader=res.body.getReader()
   let held=new Uint8Array(0),count=0
   for(;;){
    const {done,value}=await reader.read()
    if(done)break
    const next=new Uint8Array(held.length+value.length);next.set(held);next.set(value,held.length);held=next
    const bytes=new DataView(held.buffer)
    let from=0
    while(held.length-from>=8){
     const size=bytes.getUint32(from+4,true)+8
     if(held.length-from<size)break
     const k=order[count++]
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
  return()=>{stop.abort();cancelAnimationFrame(tick);ready.forEach(map=>map.close());stage.removeAttribute('data-chip');stage.removeAttribute('data-film')}
 },[track,canvas,film,onScene])
}
