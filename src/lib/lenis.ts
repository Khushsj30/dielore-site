import Lenis from 'lenis'
import {gsap,ScrollTrigger} from './gsap'
export function smoothScroll(){
 const scroller=new Lenis({autoRaf:false,lerp:.115,smoothWheel:true,syncTouch:false,prevent:node=>node.tagName==='VIDEO'})
 const onFrame=(seconds:number)=>scroller.raf(seconds*1000)
 scroller.on('scroll',ScrollTrigger.update)
 gsap.ticker.add(onFrame)
 const stay=()=>scroller.scrollTo(window.scrollY,{immediate:true,force:true})
 window.addEventListener('dielore-jump',stay)
 return {go:(target:number)=>scroller.scrollTo(target,{duration:.87,lerp:undefined,easing:x=>1-(1-x)**4}),
  destroy:()=>{window.removeEventListener('dielore-jump',stay);gsap.ticker.remove(onFrame);scroller.destroy()}}
}
