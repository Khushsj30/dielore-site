import {AdditiveBlending,BoxGeometry,BufferAttribute,BufferGeometry,CanvasTexture,Color,DirectionalLight,Fog,Float32BufferAttribute,HemisphereLight,InstancedMesh,Mesh,MeshBasicMaterial,MeshLambertMaterial,NearestFilter,Object3D,PerspectiveCamera,PlaneGeometry,Points,RepeatWrapping,RingGeometry,SRGBColorSpace,Scene,ShaderMaterial,Vector3,WebGLRenderer} from 'three'
import {RUSH,createTraffic,BAD,CAUGHT,ROADS,road} from './traffic'
// The "In plain words" picture: a night city built on a chip, with one traffic light that gets it wrong.
const HALF=road(ROADS-1)+2.1,BLOCK=7.8,TALL=5
const COPPER='#e39a5a',RED='#ff3d43',GREEN='#2ad6b3'
type Pose={at:[number,number,number];far:number;turn:number;up:number}
const bad=[road(BAD[0]),road(BAD[1])]
const poses:Pose[]=[
 {at:[0,-4,0],far:236,turn:.72,up:.62},
 {at:[bad[0]-1,3,bad[1]-1],far:74,turn:.62,up:.66},
 {at:[bad[0]-15,0,bad[1]-8],far:148,turn:.78,up:.84},
 {at:[bad[0]-7,2,bad[1]-4],far:104,turn:.7,up:.76},
 {at:[0,-4,0],far:226,turn:.95,up:.6}
]
export type City={step:(i:number)=>void;show:(on:boolean)=>void;skip:(seconds:number)=>void;resize:()=>void;dispose:()=>void}
export function createCity(canvas:HTMLCanvasElement,tag:HTMLElement,options:{dpr:number;beside:boolean;fps:number;failed:()=>void}):City{
 const renderer=new WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'})
 const scene=new Scene(),camera=new PerspectiveCamera(24,1,10,600)
 scene.background=new Color('#0b0f1a')
 scene.fog=new Fog('#0b0f1a',230,420)
 const sky=new HemisphereLight('#b9c4dc','#141a28',1.25),moon=new DirectionalLight('#e6e9f2',1.75)
 moon.position.set(60,90,-25)
 scene.add(sky,moon)
 const dummy=new Object3D(),color=new Color()
 let seed=11
 const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 const box=new BoxGeometry(1,1,1)
 function boxes(items:number[][],material:MeshLambertMaterial){
  const mesh=new InstancedMesh(box,material,items.length)
  items.forEach(([x,y,z,w,h,d],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)})
  scene.add(mesh)
  return mesh
 }
 const lambert=(c:string)=>new MeshLambertMaterial({color:c})
 // The chip: a dark package, copper pins on all four sides and roads cut between the blocks.
 const edge=HALF+3
 boxes([[0,-3,0,edge*2,5.7,edge*2]],lambert('#1c2331'))
 boxes([[0,-.1,0,HALF*2,.24,HALF*2]],lambert('#232a39'))
 const pins:number[][]=[]
 for(let k=0;k<20;k++){
  const a=-HALF+4+k*(HALF*2-8)/19
  for(const s of [-1,1])pins.push([a,-2.6,s*(edge+1.5),2.7,.8,3],[a,-4.6,s*(edge+3),2.7,4.4,.8],[a,-6.6,s*(edge+4.6),2.7,.8,3.6],[s*(edge+1.5),-2.6,a,3,.8,2.7],[s*(edge+3),-4.6,a,.8,4.4,2.7],[s*(edge+4.6),-6.6,a,3.6,.8,2.7])
 }
 boxes(pins,lambert('#c8793b'))
 const dashes:number[][]=[]
 for(let i=0;i<ROADS;i++)for(let j=0;j<ROADS-1;j++)for(let k=0;k<3;k++){const s=road(j)+3.4+k*2.6;dashes.push([s,.05,road(i),1.2,.06,.16],[road(i),.05,s,.16,.06,1.2])}
 boxes(dashes,lambert('#6b7690'))
 // Buildings are one mesh. Each window is one cell of a small repeating picture, so tall and short ones match.
 const position:number[]=[],normal:number[]=[],uv:number[]=[],tint:number[]=[],plots:number[][]=[],cells:number[][]=[],kerbs:number[][]=[]
 function building(x:number,z:number,w:number,d:number,h:number){
  const u=Math.floor(random()*8)/8,v=Math.floor(random()*8)/8
  const shade=.8+random()*.35
  const face=(p:number[][],n:number[],wide:number,roof=false)=>{
   const a=roof?0:wide/6.4,b=roof?0:h/7.2
   const c=[[u,v],[u+a,v],[u+a,v+b],[u,v+b]]
   for(const i of [0,1,2,0,2,3]){position.push(...p[i]);normal.push(...n);uv.push(...(roof?[.001,.001]:c[i]));const s=shade*(roof?1.25:i>1?1:.5);tint.push(s,s,s*1.02)}
  }
  const [x0,x1,z0,z1]=[x-w/2,x+w/2,z-d/2,z+d/2]
  face([[x0,.3,z1],[x1,.3,z1],[x1,h,z1],[x0,h,z1]],[0,0,1],w)
  face([[x1,.3,z1],[x1,.3,z0],[x1,h,z0],[x1,h,z1]],[1,0,0],d)
  face([[x1,.3,z0],[x0,.3,z0],[x0,h,z0],[x1,h,z0]],[0,0,-1],w)
  face([[x0,.3,z0],[x0,.3,z1],[x0,h,z1],[x0,h,z0]],[-1,0,0],d)
  face([[x0,h,z1],[x1,h,z1],[x1,h,z0],[x0,h,z0]],[0,1,0],w,true)
  if(h>5&&random()>.4)plots.push([x+(random()-.5)*w*.4,h+.35,z+(random()-.5)*d*.4,w*.32,.7,d*.32])
 }
 for(let i=0;i<ROADS-1;i++)for(let j=0;j<ROADS-1;j++){
  const x=road(i)+6,z=road(j)+6
  kerbs.push([x,.16,z,BLOCK-.3,.3,BLOCK-.3])
  // Regular rows of low cells, the way memory looks on a real chip.
  if((i*5+j*3)%13===4){for(let a=0;a<4;a++)for(let b=0;b<6;b++)cells.push([x-2.5+a*1.67,.65,z-2.75+b*1.1,1.35,.8,.7]);continue}
  const near=i>=BAD[0]-1&&i<=BAD[0]+1&&j>=BAD[1]-1&&j<=BAD[1]+1
  const middle=1-Math.min(1,Math.hypot(x+16,z+16)/62),cap=i===BAD[0]&&j===BAD[1]?.6:near?2.2:4+middle*9
  const cut=random()
  if(cut<.3){building(x-1.75,z,2.9,6.4,2+random()*cap);building(x+1.75,z-1.75,2.9,2.9,1.8+random()*cap);building(x+1.75,z+1.75,2.9,2.9,1.6+random()*cap*.7)}
  else if(cut<.55){building(x,z-1.75,6.4,2.9,2+random()*cap);building(x,z+1.75,6.4,2.9,1.6+random()*cap*.7)}
  else for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])building(x+a*1.75,z+b*1.75,2.9,2.9,1.6+random()*cap*(a+b>0?.7:1))
 }
 boxes(kerbs,lambert('#3a4356'));boxes(cells,lambert('#a5723f'));boxes(plots,lambert('#6d7a99'))
 const art=document.createElement('canvas');art.width=art.height=128
 const pen=art.getContext('2d')!
 pen.fillStyle='#000';pen.fillRect(0,0,128,128)
 for(let a=0;a<8;a++)for(let b=0;b<8;b++)if(random()>.42){pen.fillStyle=['#ffc987','#ffb765','#ffe0b5','#9fc4ff'][Math.floor(random()*3.25)];pen.globalAlpha=.45+random()*.55;pen.fillRect(a*16+4,b*16+4,8,8)}
 const windows=new CanvasTexture(art);windows.wrapS=windows.wrapT=RepeatWrapping;windows.magFilter=NearestFilter;windows.colorSpace=SRGBColorSpace;windows.anisotropy=4
 const town=new BufferGeometry()
 town.setAttribute('position',new Float32BufferAttribute(position,3));town.setAttribute('normal',new Float32BufferAttribute(normal,3));town.setAttribute('uv',new Float32BufferAttribute(uv,2));town.setAttribute('color',new Float32BufferAttribute(tint,3))
 const walls=new MeshLambertMaterial({color:'#4c566d',vertexColors:true,emissive:'#fff',emissiveMap:windows})
 scene.add(new Mesh(town,walls))
 // Glowing points: traffic lights, headlights and tail lights in a single draw.
 const traffic=createTraffic(random)
 const lamps=ROADS*ROADS,total=lamps+traffic.cars.length
 const spots=new Float32Array(total*3),glows=new Float32Array(total*3),sizes=new Float32Array(total)
 const halo=new BufferGeometry()
 const place=new BufferAttribute(spots,3),paint=new BufferAttribute(glows,3),scale=new BufferAttribute(sizes,1)
 halo.setAttribute('position',place);halo.setAttribute('glow',paint);halo.setAttribute('size',scale)
 const light=new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:{unit:{value:1}},
  vertexShader:'attribute vec3 glow;attribute float size;uniform float unit;varying vec3 v;void main(){v=glow;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=size*unit/-p.z;p.z+=2.5;gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec3 v;void main(){float r=length(gl_PointCoord-.5)*2.;float core=smoothstep(.27,.17,r);float a=pow(max(0.,1.-r),2.2)*.5+core;gl_FragColor=vec4(mix(v,vec3(1.),core*.14)*a,1.);\n#include <colorspace_fragment>\n}'})
 const shine=new Points(halo,light);shine.frustumCulled=false;scene.add(shine)
 const poles:number[][]=[]
 for(let i=0;i<ROADS;i++)for(let j=0;j<ROADS;j++){
  const x=road(i)+2.3,z=road(j)+2.3,k=(i*ROADS+j)*3
  poles.push([x,TALL/2,z,.26,TALL,.26]);spots[k]=x;spots[k+1]=TALL+.4;spots[k+2]=z
 }
 boxes(poles,lambert('#8d98b3'))
 const fleet=new InstancedMesh(box,new MeshLambertMaterial(),traffic.cars.length)
 fleet.frustumCulled=false;scene.add(fleet)
 const paints=['#f4efe4','#e0a064','#9fb0d0','#dcd3c0'].map(c=>new Color(c)),alarm=new Color('#ff4a4a')
 const flat=(c:string)=>new MeshBasicMaterial({color:c,transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false})
 // The search: a ring that hops from light to light. The answer: a line back along the streets, then a beam.
 const look=new Mesh(new RingGeometry(2.7,3.1,40),flat('#ffffff')),target=new Mesh(new RingGeometry(2.8,3.4,48),flat(COPPER)),beam=new Mesh(new PlaneGeometry(.36,7.6),flat(COPPER))
  target.position.set(bad[0]+2.3,TALL+.4,bad[1]+2.3);beam.position.set(bad[0]+2.3,TALL+7.6,bad[1]+2.3)
 scene.add(look,target,beam)
 const trail=[[3,3],[3,BAD[1]],BAD].map(([i,j])=>[road(i),road(j)])
 const legs=trail.slice(1).map(([x,z],i)=>{const [a,b]=trail[i],mesh=new Mesh(box,flat(COPPER));mesh.renderOrder=2;scene.add(mesh);return {mesh,a,b,x,z,long:Math.abs(x-a)+Math.abs(z-b)}})
 const route=legs.reduce((n,leg)=>n+leg.long,0)
 look.renderOrder=target.renderOrder=beam.renderOrder=3
 const now={slow:0,at:new Vector3(...poses[0].at),far:poses[0].far,turn:poses[0].turn,up:poses[0].up,dim:0}
 const tip=new Vector3(bad[0]+2.3,TALL+11.2,bad[1]+2.3),to=new Vector3()
 let at=0,since=0,clock=0,width=1,height=1,visible=false,frame=0,last=0,dead=false
 const ease=(rate:number,dt:number)=>1-Math.exp(-rate*dt)
 const smooth=(x:number)=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)}
 function update(dt:number){
  clock+=dt;since+=dt
  const jam=at>0&&at<4
  // Whoever jumps ahead still sees a full jam: until it has formed, time runs faster.
  traffic.advance(dt*(jam?at===1?2:traffic.age()<RUSH?5:1:traffic.settled()?1:2.4),jam)
  const pose=poses[at],k=ease(2.3,dt)
  now.at.lerp(to.set(...pose.at),k);now.far+=(pose.far-now.far)*k;now.turn+=(pose.turn-now.turn)*k;now.up+=(pose.up-now.up)*k
  now.dim+=((at===3?1:0)-now.dim)*ease(3,dt)
 }
 function draw(){
  const wide=options.beside
  const room=wide?width*.62/height:width/height
  const far=now.far*Math.max(1,(at===0||at===4?wide?1.52:1.74:1.2)/room),turn=now.turn+Math.sin(clock*.12)*.07
  camera.position.set(now.at.x+far*Math.cos(now.up)*Math.sin(turn),now.at.y+far*Math.sin(now.up),now.at.z+far*Math.cos(now.up)*Math.cos(turn))
  camera.lookAt(now.at)
  const fog=scene.fog as Fog;fog.near=far+60;fog.far=far+260
  if(wide)camera.setViewOffset(width,height,-width*.18,0,width,height);else camera.clearViewOffset()
  const calm=1-now.dim*.72
  sky.intensity=1.25*calm;moon.intensity=1.75*calm;walls.emissiveIntensity=1.1*calm
  for(let i=0;i<ROADS;i++)for(let j=0;j<ROADS;j++){
   const n=i*ROADS+j,guilty=i===BAD[0]&&j===BAD[1],red=traffic.red(i,j)
   color.set(red?RED:GREEN).multiplyScalar(guilty?1.15:red?Math.max(.4,calm):.8*calm)
   color.toArray(glows,n*3)
   sizes[n]=guilty&&at>0?(at===4?8:8.5+Math.sin(clock*5)*1.7):red?7.6:5.4
  }
  traffic.cars.forEach((car,n)=>{
   const lane=traffic.lanes[car.lane],along=car.s,x=lane.alongX,dir=lane.dir,mine=road(lane.road)+lane.side
   const px=x?along*dir:mine,pz=x?mine:along*dir,grow=Math.min(1,Math.max(0,(HALF-Math.abs(along))/3))
   dummy.position.set(px,.78,pz);dummy.scale.set(x?2.5*grow+.001:1.25*grow+.001,1.05*grow+.001,x?1.25*grow+.001:2.5*grow+.001);dummy.updateMatrix()
   fleet.setMatrixAt(n,dummy.matrix)
   const stuck=Math.min(1,Math.max(0,car.wait-.5))
   fleet.setColorAt(n,color.copy(paints[n%4]).lerp(alarm,stuck*.85))
   const q=lamps+n,front=stuck>.3?-1.3:1.4
   spots[q*3]=px+(x?front*dir:0);spots[q*3+1]=.8;spots[q*3+2]=pz+(x?0:front*dir)
   if(stuck>.3)color.set(RED).multiplyScalar(.55*calm*grow);else color.set('#ffe2b0').multiplyScalar(.36*calm*grow)
   color.toArray(glows,q*3);sizes[q]=stuck>.3?2.6:2.3
  })
  fleet.instanceMatrix.needsUpdate=true;fleet.instanceColor!.needsUpdate=true
  place.needsUpdate=paint.needsUpdate=scale.needsUpdate=true
  const all=[...CAUGHT,BAD],turnTime=.62,step=Math.floor(clock/turnTime),[a,b]=all[(step*4)%all.length],part=clock/turnTime-step
  look.position.set(road(a)+2.3,TALL+.4,road(b)+2.3);look.quaternion.copy(camera.quaternion);target.quaternion.copy(camera.quaternion);look.scale.setScalar(1.25-.25*smooth(part*3))
  look.material.opacity=at===2&&since>.8?Math.min(1,part*6,(1-part)*6):0
  const walked=at===3?route*smooth((since-.5)/1.9):0
  let left=walked
  for(const leg of legs){
   const go=Math.min(leg.long,Math.max(0,left));left-=leg.long
   const x=Math.sign(leg.x-leg.a),z=Math.sign(leg.z-leg.b)
   leg.mesh.visible=go>0
   leg.mesh.position.set(leg.a+x*go/2,.4,leg.b+z*go/2);leg.mesh.scale.set(x?go+.9:.9,.05,z?go+.9:.9);leg.mesh.material.opacity=1
  }
  const found=at===3?smooth((since-2.2)/.5):0,fixed=at===4?smooth((since-.7)/.6)*smooth((5.2-since)/.8):0
  target.material.color.set(at===4?GREEN:COPPER);target.material.opacity=Math.max(found,fixed);target.scale.setScalar(1+.07*Math.sin(clock*4))
  beam.material.opacity=found;beam.rotation.y=turn;beam.scale.y=Math.max(.01,found)
  light.uniforms.unit.value=height*renderer.getPixelRatio()/Math.tan(camera.fov*Math.PI/360)/2
  renderer.render(scene,camera)
  to.copy(tip).project(camera)
  tag.style.opacity=String(found)
  tag.style.transform=`translate(${((to.x+1)*width/2).toFixed(1)}px,${((1-to.y)*height/2).toFixed(1)}px) translate(-50%,-100%)`
 }
 function loop(time:number){
  frame=requestAnimationFrame(loop)
  if(document.hidden||document.body.style.overflow==='hidden')return
  const wait=(time-last)/1000
  if(wait<1/options.fps-.004)return
  last=time;update(Math.min(.12,wait));draw()
  // A device that can't keep up gets fewer pixels, once.
  now.slow=wait>.03&&wait<.3?now.slow+1:Math.max(0,now.slow-1)
  if(now.slow>25&&options.dpr>1&&options.fps>30){options.dpr=1;resize()}
 }
 function resize(){
  width=canvas.clientWidth||1;height=canvas.clientHeight||1
  renderer.setPixelRatio(Math.min(devicePixelRatio,options.dpr));renderer.setSize(width,height,false)
  camera.aspect=width/height;camera.updateProjectionMatrix();draw()
 }
 const lost=()=>options.failed()
 canvas.addEventListener('webglcontextlost',lost)
 const watch=new ResizeObserver(resize);watch.observe(canvas)
 for(let i=0;i<90;i++)traffic.advance(1/20,false)
 resize()
 return {
  step(i){if(i===at)return;at=i;since=0},
  show(on){if(on===visible||dead)return;visible=on;cancelAnimationFrame(frame);if(on){last=performance.now();frame=requestAnimationFrame(loop)}},
  skip(seconds){for(let t=0;t<seconds;t+=1/30)update(1/30);draw()},
  resize,
  dispose(){
   dead=true;cancelAnimationFrame(frame);watch.disconnect();canvas.removeEventListener('webglcontextlost',lost)
   scene.traverse(o=>{const m=o as Mesh;m.geometry?.dispose();if(m.material)(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>x.dispose())})
   windows.dispose();renderer.dispose()
  }
 }
}
