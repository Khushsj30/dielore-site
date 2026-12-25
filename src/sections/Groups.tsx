import {useRef,useState} from 'react'
import {ArrowRight} from 'lucide-react'
import {Label} from '../components/ui'
import {site,counts,review} from '../content/site'
export function Groups(){
 const [pick,select]=useState(0)
 const dialog=useRef<HTMLDialogElement>(null)
 return <div className="counts"><Label>{site.groupNote}</Label>
 <div>{counts.map((n,j)=><button key={j} onClick={()=>select(j)} aria-pressed={pick===j} aria-label={site.group+' '+(j+1)+', '+n} title={site.samples[j][0]}>{n}</button>)}</div>
 <dl aria-live="polite"><div><dt>{site.sample}</dt><dd>{site.samples[pick][0]}</dd></div>
 <div><dt>{site.suspect}</dt><dd>{site.samples[pick][1]}</dd></div></dl>
 <button className="inline-link group-more" onClick={()=>dialog.current?.showModal()}>{review.details}<ArrowRight/></button>
 <dialog ref={dialog} className="group-dialog" aria-labelledby="group-name" data-lenis-prevent="" onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}>
 <div className="sheet"><Label>{site.example} · {site.group} {pick+1}</Label>
 <h2 id="group-name">{site.samples[pick][0]}</h2>
 <code>{site.samples[pick][1]}</code><p>{review.groupNotes[pick]}</p>
 <Label>{review.groupTitle}</Label><p>{counts[pick]===1?review.single:review.groupText}</p>
 {(pick===0||pick===4||pick===1||pick===7)&&<p>{review.same}</p>}
 <button className="action" onClick={()=>dialog.current?.close()}>{review.close}</button></div></dialog></div>
}
