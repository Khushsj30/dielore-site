import {progress,sceneReader} from './scene'
import {useCallback,useLayoutEffect,useRef,useState,type RefObject} from 'react'

// Scrolling picks a step, and CSS fades between steps. Nothing is tied to the exact scroll position,
// so wherever a scroll stops, one complete step is on screen.
export function useScrollProgress(root:RefObject<HTMLElement|null>,compact:boolean){
 const [index,setIndex]=useState(0)
 const jump=useRef<(i:number)=>void>(()=>{})
 useLayoutEffect(()=>{
  const el=root.current!
  const steps=Array.from(el.querySelectorAll<HTMLElement>('[data-step]'))
  if(compact){
   setIndex(0)
   jump.current=i=>steps[i]?.scrollIntoView({behavior:'instant'})
   return
  }
  const last=steps.length-1
  const range=()=>el.offsetHeight-window.innerHeight
  const read=sceneReader(last)
  const sync=()=>setIndex(read(progress(el)*last).scene)
  jump.current=i=>window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top+range()*Math.min(last,Math.max(0,i))/last,behavior:'smooth'})
  sync()
  window.addEventListener('scroll',sync,{passive:true})
  window.addEventListener('resize',sync)
  return()=>{window.removeEventListener('scroll',sync);window.removeEventListener('resize',sync)}
 },[compact,root])
 return {index,go:useCallback((i:number)=>jump.current(i),[])}
}
