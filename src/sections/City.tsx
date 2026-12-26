import {memo,type CSSProperties} from 'react'
import {plain} from '../content/plain'
// A small city on a chip, drawn as plain SVG. World units: blocks of 7.5 with 4.5 wide roads between them.
const N=4,ROAD=4.5,PITCH=12,SIZE=N*PITCH+ROAD,U=9
type Point=[number,number,number?]
const at=([x,y,z=0]:Point)=>[500+(x-y)*.866*U,112+(x+y)*U/2-z*U]
const path=(...points:Point[])=>'M'+points.map(p=>at(p).map(n=>n.toFixed(1)).join(' ')).join('L')+'Z'
const shift=(a:Point,b:Point=[0,0])=>{const p=at(a),q=at(b);return [p[0]-q[0],p[1]-q[1]].map(n=>n.toFixed(1)+'px')}
const range=(n:number)=>Array.from({length:n},(_,i)=>i)
const noise=(n:number)=>{const v=Math.sin(n*127.1+3.7)*43758.5453;return v-Math.floor(v)}
function Box({x,y,w,d,h,kind}:{x:number;y:number;w:number;d:number;h:number;kind:string}){
 return <g className={kind}>
  <path className="left" d={path([x,y+d],[x+w,y+d],[x+w,y+d,h],[x,y+d,h])}/>
  <path className="right" d={path([x+w,y],[x+w,y+d],[x+w,y+d,h],[x+w,y,h])}/>
  <path className="top" d={path([x,y,h],[x+w,y,h],[x+w,y+d,h],[x,y+d,h])}/>
 </g>
}
function Block({i,j}:{i:number;j:number}){
 const x=i*PITCH+ROAD,y=j*PITCH+ROAD
 return <>{[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>{
  // Low at the back and taller at the front, so no building hides the road behind it.
  const h=.8+(a+b)*1.05+noise(i*31+j*17+a*5+b*3)*1.3,bx=x+.6+a*3.3,by=y+.6+b*3.3
  return <g key={a+'-'+b}><Box x={bx} y={by} w={3} d={3} h={h} kind="building"/>
   {range(Math.floor(h/1.1)).map(f=><path key={f} className="window" data-lit={noise(i+j*9+f*7+a)>.45||undefined} d={path([bx+.5,by+3,f*1.1+.4],[bx+2.5,by+3,f*1.1+.4],[bx+2.5,by+3,f*1.1+.75],[bx+.5,by+3,f*1.1+.75])}/>)}</g>
 })}</>
}
const car=(x:number,y:number,down=false,key='',delay=0,kind='')=><g key={key} className={kind} style={{'--wait':delay+'ms'} as CSSProperties}>
 <Box x={x} y={y} w={down?1.3:2.5} d={down?2.5:1.3} h={.95} kind={'car tint-'+Math.floor(noise(x*3+y*7)*3)}/></g>
// The bad light, and the lights that turn red because of the jam behind it.
const BAD=[2,2],JAM=[[1,2],[0,2],[2,1],[1,1],[2,2]]
const lamp=(i:number,j:number,z=0):Point=>[i*PITCH+ROAD-.3,j*PITCH+ROAD-.3,z]
const jammed=(i:number,j:number)=>JAM.some(([a,b])=>a===i&&b===j)
const badAt=at(lamp(BAD[0],BAD[1],3.4))
function Moving({j}:{j:number}){
 return <>{[0,1].flatMap(lane=>range(2).map(k=>{
  const y=j*PITCH+(lane?2.7:.6),ends=[shift([1,0]),shift([SIZE-3.5,0])]
  const [from,to]=lane?[ends[1],ends[0]]:ends
  const time=9+noise(j*5+lane)*4
  return <g key={lane+'-'+k} className="moving" style={{'--x0':from[0],'--y0':from[1],'--x1':to[0],'--y1':to[1],animationDuration:time+'s',animationDelay:-(k*.5+noise(j+lane*3)*.4)*time+'s'} as CSSProperties}>{car(0,y)}</g>
 }))}</>
}
const Ground=memo(()=><>
 <path className="slab-left" d={path([-3,SIZE+3],[SIZE+3,SIZE+3],[SIZE+3,SIZE+3,-3],[-3,SIZE+3,-3])}/>
 <path className="slab-right" d={path([SIZE+3,-3],[SIZE+3,SIZE+3],[SIZE+3,SIZE+3,-3],[SIZE+3,-3,-3])}/>
 <path className="slab" d={path([-3,-3],[SIZE+3,-3],[SIZE+3,SIZE+3],[-3,SIZE+3])}/>
 {range(13).map(k=>{const a=k*4.2;return <g key={k} className="pin">
  <path d={path([a,SIZE+3,-1.1],[a+1.8,SIZE+3,-1.1],[a+1.8,SIZE+5.4,-3.4],[a,SIZE+5.4,-3.4])}/>
  <path d={path([SIZE+3,a,-1.1],[SIZE+3,a+1.8,-1.1],[SIZE+5.4,a+1.8,-3.4],[SIZE+5.4,a,-3.4])}/></g>})}
 {range(N+1).map(k=>{const a=k*PITCH;return <g key={k}>
  <path className="road" d={path([0,a],[SIZE,a],[SIZE,a+ROAD],[0,a+ROAD])}/><path className="road" d={path([a,0],[a+ROAD,0],[a+ROAD,SIZE],[a,SIZE])}/></g>})}
 {range(N+1).map(k=>{const a=k*PITCH+ROAD/2;return <path key={k} className="lane" d={path([0,a],[SIZE,a])+path([a,0],[a,SIZE])}/>})}
 <path className="stuck" d={path([0,2*PITCH],[2*PITCH+ROAD,2*PITCH],[2*PITCH+ROAD,2*PITCH+ROAD],[0,2*PITCH+ROAD])}/>
 <path className="stuck late" d={path([2*PITCH,PITCH],[2*PITCH+ROAD,PITCH],[2*PITCH+ROAD,2*PITCH],[2*PITCH,2*PITCH])+path([PITCH,PITCH],[PITCH+ROAD,PITCH],[PITCH+ROAD,2*PITCH],[PITCH,2*PITCH])}/>
</>)
const Streets=memo(()=><>{range(N+1).map(j=><g key={j}>
 {j===BAD[1]?<>
  <g className="flow"><Moving j={j}/></g>
  {range(2).map(k=>car(20.6-k*3.3,j*PITCH+2.7,false,'first'+k,k*250,'queue early'))}
  {range(7).map(k=>car(20.6-k*3.3,j*PITCH+.6,false,'near'+k,k*70,'queue'))}
  {range(5).map(k=>car(14-k*3.3,j*PITCH+2.7,false,'far'+k,200+k*70,'queue'))}
 </>:<Moving j={j}/>}
 {j<N&&range(N+1).map(i=><g key={i}>
  {j===1&&(i===1||i===2)&&range(2).map(k=>car(i*PITCH+2.7,j*PITCH+ROAD+.8+k*3.4,true,'side'+k,500+k*80,'queue'))}
  {i<N&&<Block i={i} j={j}/>}</g>)}
</g>)}</>)
const Lights=memo(()=><>{range(N+1).flatMap(j=>range(N+1).map(i=>{
 if(i===BAD[0]&&j===BAD[1])return null
 const [x,y]=at(lamp(i,j)),top=y-3.4*U
 return <g key={i+'-'+j} className={'lamp'+(jammed(i,j)?' caught':'')}><path className="pole" d={`M${x} ${y}V${top}`}/><circle className="glow" cx={x} cy={top} r="13"/><circle className="bulb" cx={x} cy={top} r="5"/></g>
}))}</>)
export function City({step}:{step:number}){
 const [x,y]=badAt
 return <svg className="city" data-step={step} viewBox="0 0 1000 690" role="img" aria-label={plain.picture} style={{'--bx':-x+'px','--by':-y+'px'} as CSSProperties}>
  <g className="camera">
   <g className="town"><Ground/><Streets/><Lights/></g>
   {JAM.map(([i,j],k)=>{const [cx,cy]=at(lamp(i,j,3.4));return <circle key={k} className="look" cx={cx} cy={cy} r="24" style={{animationDelay:k*.8+'s'}}/>})}
   <g className="lamp bad"><path className="pole" d={`M${x} ${y+3.4*U}V${y}`}/><circle className="glow" cx={x} cy={y} r="17"/><circle className="bulb" cx={x} cy={y} r="6.5"/></g>
   <g className="pointer"><circle cx={x} cy={y} r="25"/><path d={`M${x} ${y-25}V${y-72}`}/><rect x={x-78} y={y-108} width="156" height="36" rx="5"/><text x={x} y={y-84} textAnchor="middle">{plain.mark}</text></g>
  </g>
 </svg>
}
