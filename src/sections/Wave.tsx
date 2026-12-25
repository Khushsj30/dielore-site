import {useState} from 'react'
import {review,site} from '../content/site'

const w=review.wave
const carry=(bit:number,input:number)=>(((bit<<4)+input+1)>>4)&1
function trace(bit:number){
 return Array.from({length:16},(_,i)=> (i?'V':'M0 ')+(30-24*carry(bit,i))+' H'+((i+1)*20)).join(' ')
}
export function Samples(){
 const [model,set]=useState(false),[input,move]=useState(0)
 return <div className="scope">
  <div className="modes" role="group" aria-label={w.select}>{[w.observed,w.model].map((name,i)=>
   <button key={name} aria-pressed={model===!!i} onClick={()=>set(!!i)}>{name}</button>)}</div>
  <code>{site.signal}</code>
  {model?<div>
   {[w.zero,w.one].map((name,bit)=><div className="lane" key={name}>
    <span>{name}</span>
    <svg viewBox="0 0 320 36" aria-hidden="true" preserveAspectRatio="none">
     <rect x={input*20} width="20" height="36" fill="#ede2d2"/>
     <path d={trace(bit)} fill="none" stroke="currentColor" strokeWidth="2"/>
     <circle cx={input*20+10} cy={30-24*carry(bit,input)} r="4" fill="currentColor"/>
    </svg>
    <output aria-label={w.tick}>{carry(bit,input)}</output>
   </div>)}
   <label>{w.cursor} <b>{input.toString(2).padStart(4,'0')}</b>
    <input type="range" min="0" max="15" step="1" value={input} onChange={e=>move(+e.target.value)}/>
   </label>
   <small>{w.intro} {w.calc}</small>
  </div>:<div>
   <div className="sample-grid"><span/><span>t = 145</span><span>+4</span>
   {[site.pass,site.fail].map((name,i)=><div key={name}><span>{name}</span>{[0,1].map(sample=><div className="sample-bit" key={sample}>
    <svg viewBox="0 0 60 28" aria-hidden="true"><path d={'M0 '+(i?6:22)+' h60'} stroke="currentColor" strokeWidth="2"/><circle r="4" cx="30" cy={i?6:22} fill="currentColor"/></svg>
    <b>{i}</b></div>)}</div>)}</div>
   <small>{w.sampleNote}</small>
  </div>}
 </div>
}
