import { readFileSync as read, writeFileSync as write, mkdirSync as mkdir } from 'node:fs'
import ts from 'typescript'
import {headers,protect} from './security.mjs'
const src=read('src/content/site.ts','utf8')
const {site,routes,release}=await import('data:text/javascript;base64,'+Buffer.from(ts.transpile(src,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext})).toString('base64'))
const html=read('dist/index.html','utf8')
const {render}=await import(new URL('../.ssr/prerender.js',import.meta.url))
const base=new URL((process.env.SITE_URL||'https://khushsj30.github.io/dielore-site').replace(/\/?$/,'/'))
if(base.username||base.password||base.search||base.hash||!['https:','http:'].includes(base.protocol))throw Error('Set SITE_URL to the site root.')
const clean=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const urls=[]
for(const [page,path] of Object.entries({home:'',...routes})){
 const url=new URL(path?path+'/':'',base).href
 urls.push(clean(url))
 const title=clean(page==='home'?site.homeTitle:(page==='partner'?site.partners:site.nav.find(([id])=>id===page)[1])+' — Dielore')
 const description=clean(page==='home'?site.meta:release.seo[page])
 const tags=[
 '<link rel="canonical" href="'+clean(url)+'">',
 '<meta property="og:site_name" content="Dielore">',
 '<meta property="og:image:alt" content="Dielore. From failing tests to likely causes.">',
 '<meta property="og:type" content="website">',
 '<meta property="og:title" content="'+title+'">',
 '<meta property="og:description" content="'+description+'">',
 '<meta property="og:url" content="'+clean(url)+'">',
 '<meta property="og:image" content="'+clean(new URL('og.png',base).href)+'">',
 '<meta name="twitter:card" content="summary_large_image">'
 ].join('\n')
 const dest='dist/'+(path?path+'/':'')
 mkdir(dest,{recursive:true})
 let doc=html.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>').replace(/<meta name="description".*?>/,'<meta name="description" content="'+description+'">').replace('</head>',tags+'\n</head>')
 doc=doc.replace('<div id="root"></div>',()=>'<div id="root" data-static="'+page+'">'+render(path)+'</div>')
 if(!doc.includes('data-static'))throw Error('Static content missing: '+page)
 if(path)doc=doc.replace('<head>','<head>\n<base href="../">').replace(/<link rel="preload" as="image".*?>/g,'')
 write(dest+'index.html',protect(doc))
}
write('dist/_headers','/*\n'+Object.entries(headers).map(([k,v])=>'  '+k+': '+v).join('\n')+'\n')
write('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+new URL('sitemap.xml',base).href+'\n')
write('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>'<url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>')

write('dist/404.html',protect(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found - Dielore</title><style>body{background:#f7f4ed;color:#0b0f1a;margin:12vh 9vw;font:18px system-ui}h1{font-size:clamp(38px,6vw,84px);letter-spacing:-.055em}a{color:inherit}strong{font-size:26px;letter-spacing:-.03em}</style></head><body><strong>dielore</strong><h1>Page not found.</h1><a href="${clean(base.pathname)}">Back to Dielore</a></body></html>`))
