import {useCallback,useLayoutEffect,useRef,useState,type RefObject} from 'react'
import type {ScrollTrigger} from './gsap'
import {rig} from './quality'
const IDLE=180
export function useScrollProgress(root:RefObject<HTMLElement|null>,compact:boolean){
 const [index,setIndex]=useState(0)
 const [state]=useState(rig)
 const jump=useRef<(i:number)=>void>(()=>{})
 useLayoutEffect(()=>{
  const el=root.current!
  const pages=Array.from(el.querySelectorAll<HTMLElement>('[data-step]'))
  const n=pages.length-1
  state.touch=compact
  state.p=state.goal=0
  if(compact){
   setIndex(0)
   jump.current=()=>pages[0]?.scrollIntoView({behavior:'instant'})
   return
  }
  let last=-1
  function update(p:number){
   state.p=p
   const i=Math.round(p*n)
   if(last!==i){last=i;setIndex(i)}
   el.style.setProperty('--progress',String(p))
   state.frame()
  }
  // Until the animation code arrives, CSS shows the one step that belongs to this scroll position.
  update(Math.min(1,Math.max(0,-el.getBoundingClientRect().top/(el.offsetHeight-innerHeight))))
  let active=true
  let dispose:undefined|(()=>void)
  void Promise.all([import('./gsap'),import('./lenis')]).then(([{gsap,ScrollTrigger},{smoothScroll}])=>{
  if(!active)return
  const smooth=smoothScroll()
  const tl=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}})
  pages.forEach((page,i)=>{
   if(i)tl.fromTo(page,{autoAlpha:0,y:38},{autoAlpha:1,y:0,duration:.29},i-.55)
   if(i===0)tl.fromTo(page,{autoAlpha:1,y:0},{autoAlpha:0,y:-33,duration:.29},.26)
   else if(i<n)tl.to(page,{autoAlpha:0,y:-33,duration:.29},i+.26)
  })
  tl.to({v:0},{v:1,duration:n,ease:'none'},0)
  let moved=0,shift=0
  const sync=(st:ScrollTrigger)=>{moved=performance.now();tl.progress(st.progress+shift);update(st.progress)}
  const trigger=ScrollTrigger.create({trigger:el,start:'top top',end:'bottom bottom',onUpdate:sync,onRefresh:sync,invalidateOnRefresh:true})
  sync(trigger)
  // If a scroll stops between two steps, the words of the nearest step finish coming in. The page itself doesn't move.
  const settle=(_:number,ms:number)=>{
   const p=trigger.progress,rest=performance.now()-moved>IDLE?Math.round(p*n)/n-p:0
   if(Math.abs(rest-shift)<.0005){if(shift!==rest){shift=rest;tl.progress(p+shift)}return}
   shift+=(rest-shift)*(1-Math.exp(-ms/90));tl.progress(p+shift)
  }
  gsap.ticker.add(settle)
  jump.current=i=>smooth.go(trigger.start+(trigger.end-trigger.start)*Math.min(n,Math.max(0,i))/n)
  dispose=()=>{gsap.ticker.remove(settle);trigger.kill();tl.revert();smooth.destroy()}
  })
  return()=>{active=false;dispose?.()}
 },[compact,root,state])
 return {index,state,go:useCallback((i:number)=>jump.current(i),[])}
}
