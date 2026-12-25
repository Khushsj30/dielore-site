import {useId,useRef,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {ArrowUpRight,X} from 'lucide-react'
import {readPage,navigation} from '../content/site'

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
export function tab(){
 return readPage()==='home'?{target:'_blank',rel:'noopener noreferrer',title:navigation.newTab,onPointerEnter:warm,onFocus:warm}:{}
}

export function destination(value:string){
 try{
  const url=new URL(value)
  return url.protocol==='https:'&&!url.username&&!url.password?url:null
 }catch{return null}
}

export function External({url,children,className}:{url:string,children:ReactNode,className?:string}){
 const dialog=useRef<HTMLDialogElement>(null)
 const trigger=useRef<HTMLButtonElement>(null)
 const id=useId()
 const target=destination(url)
 if(!target)return null
 const close=()=>dialog.current?.close()
 return <>
  <button type="button" ref={trigger} className={'out-link '+(className||'')} aria-haspopup="dialog"
   onClick={()=>dialog.current?.showModal()}>{children}</button>
  {typeof document!=='undefined'&&createPortal(<dialog ref={dialog} data-lenis-prevent="" className="away" aria-labelledby={id} aria-describedby={id+'-info'}
   onClose={()=>trigger.current?.focus({preventScroll:true})} onClick={e=>{if(e.target===dialog.current)close()}}>
   <div className="away-body">
    <div className="away-head"><span>{target.host}</span><button type="button" onClick={close} aria-label={navigation.close}><X/></button></div>
    <h2 id={id}>{navigation.question} <em>{navigation.brand}</em></h2>
    <p id={id+'-info'}>{navigation.info}</p>
    <div className="away-buttons"><button type="button" onClick={close}>{navigation.stay}</button>
     <a className="action" rel="noopener noreferrer" target="_blank" href={target.href} onClick={close}>{navigation.newTab}<ArrowUpRight/></a>
    </div>
   </div>
  </dialog>,document.body)}
 </>
}
