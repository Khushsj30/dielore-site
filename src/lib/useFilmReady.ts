import {useEffect,useState} from 'react'
/** True shortly after the page has loaded, so the film can load in the background without slowing the page. */
export function useFilmReady(on:boolean){
 const [ready,set]=useState(false)
 useEffect(()=>{
  if(!on)return
  let timer=0
  const start=()=>{timer=window.setTimeout(()=>set(true),1200)}
  if(document.readyState==='complete')start()
  else window.addEventListener('load',start,{once:true})
  return ()=>{clearTimeout(timer);window.removeEventListener('load',start)}
 },[on])
 return ready
}
