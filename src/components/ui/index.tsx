import type {ComponentProps,ReactNode} from 'react'
import {asset} from '../../lib/assets'
import {site,href} from '../../content/site'
export function Button({className='',...rest}:ComponentProps<'button'>){return <button type="button" className={'action '+className} {...rest}/>}
export function Label({children}:{children:ReactNode}){return <span className="label font-mono uppercase">{children}</span>}
export function Counts(){return <dl className="numbers">{site.proof.items.map(([n,text])=><div key={text}><dt>{text}</dt><dd>{n}</dd></div>)}</dl>}
export function Card({children}:{children:ReactNode}){return <article className="card">{children}</article>}
export function Pill({children}:{children:ReactNode}){return <span className="pill">{children}</span>}
export function CodeBlock({children}:{children:ReactNode}){return <pre className="overflow-auto font-mono"><code>{children}</code></pre>}
export function Terminal({children}:{children:ReactNode}){return <div className="bg-ink text-white rounded p-5"><CodeBlock>{children}</CodeBlock></div>}
export function Brand(){return <a className="brand" href={href('home')} aria-label={site.home}><span className="mark"><img alt="" src={asset('logo.svg')}/></span>{site.name}</a>}
