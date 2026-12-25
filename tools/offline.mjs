import { build } from 'vite'
import fs from 'node:fs'
import {protect} from './security.mjs'
const {output}=await build({configFile:false,envDir:false,envPrefix:'DIELORE_PUBLIC_',base:'./',build:{write:false,copyPublicDir:false,cssCodeSplit:false,rollupOptions:{output:{inlineDynamicImports:true}}}})
const css=output.find(f=>f.fileName.endsWith('.css')).source
const js=output.find(f=>f.type==='chunk').code
const inline=(path,type)=>'data:'+type+';base64,'+fs.readFileSync('public/'+path).toString('base64')
const styles=css.replace(/url\((?:\.\.\/|\.\/)?(fonts\/[\w-]+\.woff2)\)/g,(_,f)=>'url('+inline(f,'font/woff2')+')')
if(styles.includes('url(../fonts'))throw Error('font')
const files={'logo.svg':inline('logo.svg','image/svg+xml'),'dielore.vtt':inline('dielore.vtt','text/vtt')}
for(const dir of ['models','posters'])for(const f of fs.readdirSync('public/'+dir))if(f.endsWith('.webp'))files[dir+'/'+f]=inline(dir+'/'+f,'image/webp')
files['khush.webp']=inline('khush.webp','image/webp')
const video=fs.readFileSync('public/dielore.mp4').toString('base64')
// Keep the movie encoded until the user actually mounts the video player.
const boot='window.dieloreFiles='+JSON.stringify(files)+';'+`Object.defineProperty(window.dieloreFiles,"dielore.mp4",{configurable:true,get(){
 const data=document.getElementById('local-film').content.textContent
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):(()=>{const bin=atob(data),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);return buf})()
 const url=URL.createObjectURL(new Blob([bytes],{type:"video/mp4"}))
 Object.defineProperty(window.dieloreFiles,"dielore.mp4",{value:url})
 return url
}})`
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dielore</title><style>'+styles.replaceAll('../posters/shadow.webp',files['posters/shadow.webp'])+'</style></head><body><div id="root"></div><script>'+boot+'</script><script type="module">'+js.replaceAll('</script','<\\/script')+'</script><template id="local-film">'+video+'</template></body></html>'
fs.writeFileSync('../Dielore_V4.html',protect(html,true))
