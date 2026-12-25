import {useLayoutEffect,useRef,useState,type RefObject} from 'react'
import type {ScrollTrigger} from './gsap'

import {rig} from './quality'
export function useScrollProgress(root:RefObject<HTMLElement|null>,compact:boolean){
 const [index,setIndex]=useState(0)
 const state=useRef(rig()).current
 const jump=useRef<(i:number)=>void>(()=>{})
 useLayoutEffect(()=>{
  const el=root.current!
  const pages=Array.from(el.querySelectorAll<HTMLElement>('[data-step]'))
  const n=pages.length-1
  let last=-1
  function update(p:number){
   state.p=p
   const i=Math.round(p*n)
   if(last!==i){last=i;setIndex(i)}
   el.style.setProperty('--progress',String(p))
   state.frame()
  }
  if(compact){
   state.p=0;setIndex(0)
   jump.current=i=>pages[i]?.scrollIntoView({behavior:'instant'})
   return
  }
  let active=true
  let dispose:undefined|(()=>void)
  void Promise.all([import('./gsap'),import('./lenis')]).then(([{gsap,ScrollTrigger},{smoothScroll}])=>{
  if(!active)return
  const smooth=smoothScroll()
  const tl=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}})
  pages.forEach((page,i)=>{
   if(i)tl.fromTo(page,{autoAlpha:0,y:38},{autoAlpha:1,y:0,duration:.29},i-.55)
   if(i<n)tl.to(page,{autoAlpha:0,y:-33,duration:.29},i+.26)
  })
  tl.to({v:0},{v:1,duration:n,ease:'none'},0)
  const sync=(st:ScrollTrigger)=>{tl.progress(st.progress);update(st.progress)}
  const trigger=ScrollTrigger.create({trigger:el,start:'top top',end:'bottom bottom',onUpdate:sync,onRefresh:sync,invalidateOnRefresh:true})
  sync(trigger)
  jump.current=i=>smooth.go(trigger.start+(trigger.end-trigger.start)*Math.min(n,Math.max(0,i))/n)
  const observer=new IntersectionObserver(([entry])=>{state.visible=entry.isIntersecting;if(state.visible)state.frame()})
  observer.observe(el)
  dispose=()=>{observer.disconnect();state.visible=false;trigger.kill();tl.revert();smooth.destroy()}
  })
  return()=>{active=false;dispose?.()}
 },[compact,root,state])
 return {index,state,go:(i:number)=>jump.current(i)}
}
