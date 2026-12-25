
import {ArrowUpRight, ArrowLeft} from 'lucide-react'
import {site,href,review,type Panel} from '../content/site'
import {Label} from '../components/ui'

import {Replay} from './Replay'
import {Evidence} from './Evidence'
import {Pilot,Benchmark,Founder,Flow,Inputs} from './Sections'
export function Partner(){return <a className="action" href={href('partner')}>{site.cta}<ArrowUpRight/></a>}
export function Pages({id}:{id:Panel}){
 if(id==='film')return <div className="demo-route"><Replay standalone/></div>
 if(id!=='how')return <div className="subpage">{id==='partner'?<Pilot page/>:id==='bench'?<Benchmark page/>:id==='open'?<Flow/>:<Founder page/>}</div>
 const page=site.how
 return <div className="detail bound page-how">
  <a className="inline-link back" href={href('home')}><ArrowLeft/>{site.address}</a>
  <div className="detail-grid"><section><div className="kicker"><i/><Label>{site.nav[0][1]}</Label></div>
  <h1>{page.headline}<br/><em>{page.em}</em></h1><p>{page.description}</p><Inputs/>
  <a className="action" href={href('film')}>{site.openFilm}<ArrowUpRight/></a></section>
  <Evidence/></div>
  <section className="guide"><h2 className="label">{review.guide.title}</h2>
   <div className="triptych">{review.guide.steps.map(([title,body],i)=><article key={title}>
   <Label>0{i+1}</Label><h3>{title}</h3><p>{body}</p></article>)}</div>
   <a className="inline-link" href={href('bench')}>{site.how.next}<ArrowUpRight/></a>
  </section>
 </div>
}