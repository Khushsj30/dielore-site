import {renderToString} from 'react-dom/server'
import App from './App'
import {Hero} from './sections/Hero'
// Runs in Node during the build. Each page ships as readable HTML, so text shows before any script loads.
// The home page opens in one of two layouts, so both go into the file and CSS shows the right one.
function hero(wide:boolean){
 Object.assign(globalThis,{matchMedia:(q:string)=>({matches:!wide&&!q.includes('fine'),addEventListener(){},removeEventListener(){}})})
 return renderToString(<Hero watch={()=>{}} explain={()=>{}}/>)
}
export function render(path:string){
 Object.assign(globalThis,{location:new URL(path?path+'/':'','https://build.local/'),window:{}})
 const wide=path?'':hero(true),phone=hero(false),html=renderToString(<App/>)
 if(path)return html
 if(!html.includes(phone))throw Error('Home hero not found')
 return html.replace(phone,()=>'<div class="static-phone">'+phone+'</div><div class="static-wide">'+wide+'</div>')
}
