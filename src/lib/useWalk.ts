import {useCallback,useEffect,useState} from 'react'
import {plain} from '../content/plain'
const hash='#'+plain.id
/** The walkthrough lives at #plain-words on the home page, so it can be shared and Back closes it. */
export function useWalk(){
 const [open,set]=useState(()=>location.hash===hash)
 useEffect(()=>{
  const sync=()=>set(location.hash===hash)
  window.addEventListener('popstate',sync);window.addEventListener('hashchange',sync)
  return()=>{window.removeEventListener('popstate',sync);window.removeEventListener('hashchange',sync)}
 },[])
 const start=useCallback(()=>{try{history.pushState({walk:true},'',hash)}catch{/* Some embedded views block this. It still opens. */}set(true)},[])
 const close=useCallback(()=>{
  if(location.hash!==hash)return set(false)
  // Opened here: step back to where they were. Opened from a shared link: there's no earlier step, so drop the hash.
  if(history.state?.walk)history.back()
  else{history.replaceState(null,'',location.pathname+location.search);set(false)}
 },[])
 return {open,start,close}
}
