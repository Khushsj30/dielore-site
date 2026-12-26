// Simple traffic for the city: every car keeps its distance, stops at red lights and never blocks a crossing.
// So the jam is not drawn. It builds up by itself behind the light that got it wrong.
export const ROADS=10,LANE=.98,BAD=[6,5]
export const road=(i:number)=>i*12-54
// Lights that turn red because of the jam. The faulty light sits at the edge of them, so it doesn't stand out.
export const CAUGHT=[[5,5],[5,4],[4,5],[4,4],[3,4],[6,4],[3,5],[4,3],[2,4]]
export const RUSH=11
const END=58,GAP=3.5,STOP=3.7,FAST=10
export type Car={lane:number;s:number;v:number;wait:number}
export type Lane={alongX:boolean;road:number;dir:number;side:number;cars:Car[]}
export function createTraffic(random:()=>number){
 const lanes:Lane[]=[],cars:Car[]=[]
 for(const alongX of [true,false])for(let i=0;i<ROADS;i++)for(const dir of [1,-1]){
  // Cars drive on the left, as they do in India.
  const lane:Lane={alongX,road:i,dir,side:LANE*dir*(alongX?-1:1),cars:[]},count=7+Math.floor(random()*2)
  for(let k=0;k<count;k++){const car={lane:lanes.length,s:-END+(k+random()*.6)*2*END/count,v:FAST,wait:0};lane.cars.push(car);cars.push(car)}
  lanes.push(lane)
 }
 let age=0,waiting=0
 const red=(i:number,j:number)=>{
  if(age<=0)return false
  if(i===BAD[0]&&j===BAD[1])return true
  const k=CAUGHT.findIndex(([a,b])=>a===i&&b===j)
  return k>=0&&age>2.2+k*.7
 }
 const boxes=[new Uint8Array(ROADS*ROADS),new Uint8Array(ROADS*ROADS)]
 function tick(dt:number){
  boxes[0].fill(0);boxes[1].fill(0)
  for(const car of cars){
   const lane=lanes[car.lane],pos=car.s*lane.dir,j=Math.round((pos+54)/12)
   if(j>=0&&j<ROADS&&Math.abs(pos-road(j))<3.3)boxes[lane.alongX?0:1][lane.alongX?j*ROADS+lane.road:lane.road*ROADS+j]=1
  }
  waiting=0
  for(const lane of lanes)lane.cars.forEach((car,k)=>{
   const lead=lane.cars[(k+1)%lane.cars.length]
   const free=lead.s+(lead.s<=car.s&&lead!==car?2*END:0)-GAP
   let limit=free
   // The next crossing ahead, counted along the way this car drives.
   const n=Math.ceil((car.s+STOP-.05+54)/12)
   if(n<ROADS){
    const stop=road(n)-STOP,j=lane.dir>0?n:ROADS-1-n
    const i=lane.alongX?j:lane.road,m=lane.alongX?lane.road:j,cell=i*ROADS+m
    if(red(i,m)||boxes[lane.alongX?1:0][cell]&&car.s>stop-2||free<road(n)+3.4)limit=Math.min(limit,stop)
    else if(car.s>stop-.4)boxes[lane.alongX?0:1][cell]=1
   }
   const room=Math.max(0,limit-car.s),want=Math.min(FAST,room*2.6)
   car.v+=(want-car.v)*Math.min(1,dt*(want<car.v?14:3.5))
   const move=Math.min(room,car.v*dt)
   car.s+=move
   car.wait=move<dt*.7?Math.min(3,car.wait+dt):Math.max(0,car.wait-dt*4)
   if(car.wait>1)waiting++
   if(car.s>END)car.s-=2*END
  })
 }
 return {lanes,cars,red,age:()=>age,settled:()=>waiting<8,
  advance(dt:number,jam:boolean){
   for(let left=dt;left>1e-4;left-=1/30){const d=Math.min(1/30,left);age=jam?age+d:0;tick(d)}
  }}
}
