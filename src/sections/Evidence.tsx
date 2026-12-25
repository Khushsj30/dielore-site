import {useState} from 'react'
import {AudioLines,FileText,CodeXml} from 'lucide-react'
import {site} from '../content/site'
import {Label} from '../components/ui'
import {RTL} from './Hero'
import {Samples} from './Wave'
export function Evidence(){
 const [tab,set]=useState(1)
 const [missing,toggle]=useState(false)
 const h=site.how
 return <div className="casebook">
 <div className="withdraw" style={{marginBottom:14}}><button className="inline-link" aria-pressed={missing} onClick={()=>{toggle(!missing);set(1)}}>{missing?site.missing.restore:site.missing.hide}<AudioLines/></button></div>
 <div hidden={missing}><div className="case-options">{h.tabs.map((title,i)=>{
  const Icon=[FileText,AudioLines,CodeXml][i]
  return <button key={title} aria-pressed={tab===i} onClick={()=>set(i)}><Icon/>{title}</button>})}</div>
 <div className="case-body" aria-live="polite">
 <Label>{site.synthetic}</Label>
 {tab===0?<div className="clause"><code>{h.specFile}</code><p>“{h.spec}”</p></div>:tab===1?<Samples/>:<RTL/>}
 <p className="explain">{h.notes[tab]}</p></div>
 </div>
 {missing&&<div className="case-body" role="status"><Label>{site.synthetic}</Label><div className="clause"><code>{site.missing.title}</code><p>{site.missing.body}</p></div><p className="explain">{site.missing.needed}</p></div>}



 </div>
}

