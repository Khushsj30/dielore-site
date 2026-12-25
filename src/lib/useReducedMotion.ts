import {useSyncExternalStore} from 'react'
export function useMedia(query:string,server=false){
 const m=typeof matchMedia==='function'?matchMedia(query):null
 return useSyncExternalStore(fn=>{m?.addEventListener('change',fn);return()=>m?.removeEventListener('change',fn)},()=>m?.matches??server,()=>server)
}
export const useReducedMotion=()=>useMedia('(prefers-reduced-motion: reduce)')
