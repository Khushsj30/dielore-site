import {tab,External,destination} from '../components/Links'
import {type FormEvent} from 'react'
import {ArrowRight,ArrowUpRight,ArrowUp,LockKeyhole,Plus,Mail} from 'lucide-react'
import {site,release,href,review,results} from '../content/site'
import {asset} from '../lib/assets'
import {Label,Brand,Counts} from '../components/ui'
import {Evidence} from './Evidence'
const f=release.flow,p=release.partner,m=release.methodology,a=review.proof,l=review.letter,t=review.pilot
const o=a.observed,v=review.vision,e=t.email
const keys=['localisation','grouping','uncertainty'] as const
const mail=(subject:string,body='',address:string=release.contactEmail)=>/^[a-z0-9._+-]+@[a-z0-9.-]+$/i.test(address)?'mailto:'+address+(subject?'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body):''):''
export function Benchmark({page=false}:{page?:boolean}){
 if(!page)return <section className="bound section briefs">
 {[[m.label,a.text,a.out,'bench'],[a.integration,a.integrations,f.link,'open']].map(([label,body,cta,to])=>
 <article key={label}><Label>{label}</Label><p>{body}</p><a className="inline-link" {...tab()} href={href(to==='bench'?'bench':'open')}>{cta}<ArrowRight/></a></article>)}
 </section>
 return <section className="section bound bench">
 <Label>{m.label}</Label><h1>{a.title} <em>{a.em}</em></h1>
 <div className="observed"><div><Label>{o.label}</Label><Counts/><p>{o.body}</p></div>
 <dl>{o.facts.map(([title,body])=><div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}</dl></div>
 <div className="separate"><div><Label>{a.real.label}</Label><p>{a.real.text}</p></div><External className="inline-link" url={site.issueUrl}>{m.org}<ArrowUpRight/></External></div>
 <div className="section-intro planned"><div><Label>{a.plan}</Label><h2>{a.planTitle} <em>{a.planEm}</em></h2>
 {!keys.some(key=>{const r=results[key];return r?.value&&r.scope&&destination(r.source)})&&<div className="pending">{m.pending}</div>}</div><p>{a.compare}</p></div>
 
 <div className="triptych">{site.bench.items.map(([title,body],i)=>{
 const metric=results[keys[i]]
 return <article key={title}><Label>0{i+1}</Label><h3>{title}</h3><p>{body}</p>
 {metric?.value&&metric.scope&&destination(metric.source)&&<div><h3>{metric.value}</h3><p>{metric.scope}</p><External className="inline-link" url={metric.source}>{a.source}<ArrowUpRight/></External></div>}
 <details><summary>{m.comparison}<Plus/></summary><p>{m.details[i]}</p></details></article>})}</div>
 {release.benchmarkRepo&&<div className="section-tail"><External className="inline-link" url={release.benchmarkRepo}>{m.repo}<ArrowUpRight/></External></div>}
 </section>
}
export function Flow(){
 return <>
 <section className="flow section bound">
 <div className="section-intro"><div><Label>{f.label}</Label><h1>{f.headline} <em>{f.em}</em></h1></div><p>{f.body}</p></div>
 <div className="tools-row">{site.open.items.map(([name,desc])=><article key={name}><code>{name}</code><p>{desc}</p><Label>{site.open.status}</Label></article>)}
 <article><code>{f.commercial}</code><p>{f.commercialNote}</p><Label>{site.open.planned}</Label></article></div>
 <a className="inline-link" {...tab()} href={href('partner')}>{f.ask}<ArrowRight/></a>
 </section>
 <section className="safe"><div className="section bound">
 <div><Label>{f.safety}</Label><h2>{f.title} <em>{f.ending}</em></h2><p>{f.description}</p><p>{f.planned}</p><a className="inline-link" {...tab()} href={href('partner')}>{site.cta}<ArrowRight/></a></div>
 <div className="vault" aria-hidden="true"><div className="outline"><div className="outline"><div className="outline"><div className="seal"><LockKeyhole/></div></div></div></div></div>
 </div></section></>
}
export function Founder({page=false}:{page?:boolean}){
 const who=site.founder
 const portrait=<div><div className="portrait"><img loading={page?'eager':'lazy'} src={asset(release.founderPhoto)} alt={l.name}/></div>
 {page&&<div className="signature"><strong>{l.name}</strong><p>{l.role}</p></div>}</div>
 if(!page)return <section className="section bound bio">{portrait}
 <div><Label>{v.label}</Label><h2 className="question">{v.title} <em>{v.em}</em></h2>
 <dl className="horizon">{[v.today,v.later].map(([when,text])=><div key={when}><dt>{when}</dt><dd>{text}</dd></div>)}</dl>
 <p className="byline">{l.name} · {l.role}</p><a className="inline-link" {...tab()} href={href('founder')}>{l.link}<ArrowRight/></a></div></section>
 return <section className="section bound bio long-note">{portrait}
 <div><Label>{who.label}</Label><h1>{l.title} <em>{l.em}</em></h1>
 <p>{l.opening}</p><p className="pull">{l.lead}</p><p>{l.first}</p><p>{l.second}</p><p className="principle">{l.principle}</p>
 <p>{l.third}</p><p>{l.future}</p><p>{l.invite}</p><p><strong>{l.name}</strong></p>
 <a className="action" href={mail(l.subject,'',l.email)}>{l.talk}<Mail/></a></div></section>
}
function pilotMail(flow='',issue='',name='',company='',email=''){
 const signature=[e.thanks,name||e.name,company,email].filter(Boolean).join('\r\n')
 return mail(t.subject,[e.intro,e.open,(e.flow+' '+flow).trim(),(e.stuck+' '+issue).trim(),e.ask,signature].join('\r\n\r\n'))
}
export function Pilot({page=false}:{page?:boolean}){
 const intro=pilotMail()
 function draft(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  const data=new FormData(e.currentTarget)
  const text=(name:string)=>String(data.get(name)||'').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,name==='issue'||name==='flow'?320:100).replace(/[\ud800-\udfff]/gu,'')
  location.href=pilotMail(text('flow'),text('issue'),text('name'),text('company'),text('email'))
 }
 if(!page)return <section className="section bound invitation"><div><Label>{site.partner.label}</Label><h2 className="question">{t.title} <em>{t.em}</em></h2><p>{t.home}</p></div>
 <div><a className="action" {...tab()} href={href('partner')}>{site.cta}<ArrowRight/></a><a className="inline-link" href={intro}>{t.direct}<Mail/></a></div></section>
 return <section className="section bound pilot pilot-page">
 <div><Label>{site.partner.label}</Label><h1 className="question">{t.title} <em>{t.em}</em></h1><p>{t.body}</p>
 <a className="action" href={intro}>{t.direct}<Mail/></a>
 <p className="fine">{t.note}</p>
 <section className="where" aria-labelledby="where-title"><h2 id="where-title">{t.data.title}</h2>
 <ul>{t.data.points.map(point=><li key={point}>{point}</li>)}</ul><p><strong>{t.data.first}</strong></p></section>
 <details className="intake"><summary>{t.details}<Plus/></summary>
 <form method="post" onSubmit={draft}><fieldset>
 {([['name',p.name,'name'],['email',p.email,'email'],['company',p.company,'organization']] as const).map(([id,label,complete])=>
 <label key={id} className={id==='company'?'entire':''}>{label}<input name={id} maxLength={100} type={id==='email'?'email':'text'} autoComplete={complete}/></label>)}
 <label className="entire">{t.flow}<textarea name="flow" rows={2} maxLength={320}/></label>
 <label className="entire">{t.optional}<textarea name="issue" rows={3} maxLength={320}/></label>
 <small className="entire">{t.send}</small>
 <button className="action entire" type="submit">{t.open}<ArrowRight/></button>
 </fieldset></form></details></div>
 <div><Label>{t.scope}</Label>{t.steps.map(([title,body],i)=><article key={title}><span>0{i+1}</span><div><h3>{title}</h3><p>{body}</p></div></article>)}<Inputs/></div></section>
}
export function Inputs(){
 const {title,items}=review.inputs
 return <div className="inputs"><Label>{title}</Label><ul>{items.map(item=><li key={item}>{item}</li>)}</ul></div>
}
function Lab(){
 const c=review.lab
 return <section id="after-journey" tabIndex={-1} className="lab"><div className="section bound">
 <div><Label>{c.label}</Label><h2>{c.heading} <em>{c.headingEm}</em></h2>
 <dl className="findings">{c.findings.map(([title,body])=><div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}</dl><a className="inline-link" {...tab()} href={href('film')}>{c.more}<ArrowRight/></a></div>
 <div><h3 className="clue">{c.title} <em>{c.em}</em></h3><p className="clue-note">{c.body}</p><Evidence/></div>
 <Inputs/></div></section>
}

export function Footer(){
 return <footer><div className="bound">
 <div className="foot-brand"><Brand/><h2>{site.brand[0]} <em>{site.brand[1]}</em></h2></div>
 <div className="foot-links"><span>{release.footer.copyright}</span><External url={site.linkedinUrl}>{site.linkedin}</External>{release.contactEmail&&<a href={mail('')}>{p.contact}</a>}<button onClick={()=>{window.dispatchEvent(new Event('dielore-top'));window.scrollTo({top:0,behavior:'instant'});document.getElementById('main')?.focus({preventScroll:true})}}>{release.footer.top}<ArrowUp/></button></div>
 </div></footer>
}
export function Story(){return <><Lab/><Benchmark/><Founder/><Pilot/></>}
