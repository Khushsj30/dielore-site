// Which scene a scroll position belongs to. A short scroll is enough to reach the next scene, and only
// scrolling back brings the last one back, so stopping halfway never undoes a scroll.
const NUDGE=.18
export function sceneReader(last:number){
 let way=0,far=-1,scene=0
 return (x:number)=>{
  if(far<0){far=x;scene=Math.round(x)}
  else if(!way){if(Math.abs(x-far)>.01){way=Math.sign(x-far);far=x}}
  else if((x-far)*way>0)far=x
  else if((far-x)*way>NUDGE){way=-way;far=x}
  if(way)scene=way>0?Math.ceil(far-NUDGE):Math.floor(far+NUDGE)
  scene=Math.min(last,Math.max(0,scene))
  return {scene,way}
 }
}
export function progress(el:HTMLElement){
 return Math.min(1,Math.max(0,-el.getBoundingClientRect().top/(el.offsetHeight-window.innerHeight)))
}
