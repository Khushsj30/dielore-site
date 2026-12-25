import {type ReactNode} from 'react'

const warmed=new Set<string>()
function warm(event:{currentTarget:HTMLAnchorElement}){
 const url=new URL(event.currentTarget.href)
 if(!/^https?:$/.test(url.protocol)||url.origin!==location.origin||url.hash||warmed.has(url.href))return
 const network=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection
 if(network?.saveData)return
 warmed.add(url.href)
 const hint=document.createElement('link')
 hint.rel='prefetch'
 hint.as='document'
 hint.href=url.href
 document.head.appendChild(hint)
}
export const tab=()=>({onPointerEnter:warm,onFocus:warm})

export function destination(value:string){
 try{
  const url=new URL(value)
  return url.protocol==='https:'&&!url.username&&!url.password?url:null
 }catch{return null}
}

export function External({url,children,className}:{url:string,children:ReactNode,className?:string}){
 const target=destination(url)
 return target?<a className={className} rel="noreferrer" href={target.href}>{children}</a>:null
}
