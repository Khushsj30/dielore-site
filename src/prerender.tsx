import {renderToString} from 'react-dom/server'
import App from './App'
// Runs in Node during the build. Each page ships as readable HTML, so text shows before any script loads.
// The browser app then replaces it. Phones get this home layout; larger screens wait for the animated one.
export function render(path:string){
 const root='https://build.local/'
 Object.assign(globalThis,{location:new URL(path?path+'/':'',root),window:{innerWidth:390}})
 return renderToString(<App/>)
}
