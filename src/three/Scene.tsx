import {Canvas,useThree,useFrame} from '@react-three/fiber'
import {Suspense,useEffect,useRef,useLayoutEffect} from 'react'
import {Quaternion,Vector3,type Group,type OrthographicCamera} from 'three'
import {Wafer} from './Wafer'
import {Layers} from './Layers'
import {FailTrail,Tests} from './FailTrail'
import {type Rig,type Quality,step} from '../lib/quality'
import {gsap} from '../lib/gsap'
const home=new Quaternion(),delta=new Quaternion(),axis=new Vector3()
type Props={state:Rig;quality:Quality;ready:()=>void;failed:()=>void}
function Mechanism({state,ready,failed,quality}:Props){
 const ref=useRef<Group>(null!)
 const {size,gl,invalidate,camera}=useThree()
 const lens=camera as OrthographicCamera
 const turn=useRef<Group>(null!)
 const time=useRef({last:0,clock:0})
 useLayoutEffect(()=>{
  const canvas=gl.domElement
  canvas.addEventListener('webglcontextlost',failed)
  state.frame=()=>{if(state.visible)invalidate()}
  // The chip is dragged, springing back, opening or closing, or easing to another scene.
  const busy=()=>state.held||turn.current.quaternion.w!==1||state.spread!==state.spacing||state.touch&&state.p!==state.goal
  function tick(now:number){
   if(!state.visible||document.hidden||document.body.style.overflow==='hidden')return
   const v=time.current
   if(!busy()&&(state.touch||now-v.last<(quality==='economy'?.08:1/30)))return
   v.clock+=Math.min(.1,now-v.last);v.last=now;invalidate()
  }
  gsap.ticker.add(tick)
  invalidate()
  return ()=>{gsap.ticker.remove(tick);canvas.removeEventListener('webglcontextlost',failed);state.frame=()=>{}}
 },[state,gl,invalidate,failed,quality])
 useEffect(()=>{const id=requestAnimationFrame(ready);return()=>cancelAnimationFrame(id)},[ready])
 useFrame((_,wait)=>{
  const dt=Math.min(.05,wait),v=time.current,q=turn.current.quaternion
  if(state.touch){
   const gap=state.goal-state.p
   state.p=Math.abs(gap)<.001?state.goal:state.p+Math.sign(gap)*Math.min(Math.abs(gap),Math.max(.02,Math.min(Math.abs(gap)*6,.3))*dt)
  }
  // Dragging turns the chip around the screen's own axes, so it always follows the pointer. Letting go brings it back.
  const far=Math.hypot(state.turnX,state.turnY)
  if(far){
   q.premultiply(delta.setFromAxisAngle(axis.set(state.turnY/far,state.turnX/far,0),far*.0105)).normalize()
   state.turnX=state.turnY=0
  }else if(!state.held&&q.w!==1){
   q.slerp(home,1-Math.exp(-dt*5.5))
   if(q.angleTo(home)<.004)q.identity()
  }
  const p=state.p
  const wafer=step(.025,.2,p),array=step(.22,.4,p),fold=step(.405,.6,p),die=step(.635,.8,p),focus=step(.81,1,p)
  const lift=.045*Math.sin(v.clock*.89)
  const g=ref.current
  g.rotation.x=-.94+.32*wafer+.27*array-.53*fold-.09*die+.41*focus+lift*.3
  g.rotation.z=-.651+.92*wafer-.31*array-.25*fold-.23*die+.69*focus+lift*.38
  g.position.y=lift-.11-.23*fold+.31*die
  g.position.x=.04*Math.sin(v.clock*.52)
  lens.zoom=Math.min(size.width/7.22,size.height/6.1)*(1-.108*wafer+.167*array+.014*fold-.14*die+.045*focus)
  lens.updateProjectionMatrix()
 })
 return <>
  <hemisphereLight args={['#fffefc','#dfd5c6',1.8]}/>
  <directionalLight position={[-4,6,7]} intensity={2.18} color="#fffefa"/>
  <directionalLight position={[4,-1,1.5]} intensity={.68} color="#dde9ff"/>
  <group ref={turn}><group ref={ref}><Wafer state={state}/><Layers state={state}/><Tests state={state}/><FailTrail state={state}/></group></group>
 </>
}
export default function Scene(props:Props){
 return <Canvas orthographic resize={{offsetSize:true,scroll:false}} frameloop="demand" dpr={props.quality==='economy'?1:[1,props.quality==='high'?2:1.5]} camera={{position:[0,0,12],near:.1,far:45}} gl={{antialias:true,alpha:true,powerPreference:'low-power'}} style={{pointerEvents:'none'}}>
  <Suspense fallback={null}><Mechanism {...props}/></Suspense>
 </Canvas>
}
