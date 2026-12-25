import {useSyncExternalStore} from 'react'
export function useMedia(query:string){
 const m=typeof matchMedia==='function'?matchMedia(query):null
 return useSyncExternalStore(fn=>{m?.addEventListener('change',fn);return()=>m?.removeEventListener('change',fn)},()=>m?.matches??false,()=>m?.matches??false)
}
export const useReducedMotion=()=>useMedia('(prefers-reduced-motion: reduce)')
