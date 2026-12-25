import {Canvas,useThree,useFrame} from '@react-three/fiber'
import {Suspense,useEffect,useRef,useLayoutEffect} from 'react'
import type {Group,OrthographicCamera} from 'three'
import {Wafer} from './Wafer'
import {Layers} from './Layers'
import {FailTrail,Tests} from './FailTrail'
import {type Rig,type Quality,step} from '../lib/quality'
import {gsap} from '../lib/gsap'
type Props={state:Rig;quality:Quality;ready:()=>void;failed:()=>void}
function Mechanism({state,ready,failed,quality}:Props){
 const ref=useRef<Group>(null!)
 const {size,gl,invalidate,camera}=useThree()
 const lens=camera as OrthographicCamera
 const target=useRef({x:0,y:0,last:0,clock:0})
 useLayoutEffect(()=>{
  const canvas=gl.domElement
  canvas.addEventListener('webglcontextlost',failed)
  state.frame=()=>{if(state.visible)invalidate()}
  function tick(time:number){
   if(!state.visible||document.hidden||document.body.style.overflow==='hidden')return
   const v=target.current
   if(quality==='economy'&&Math.abs(v.x-state.dx)<.004&&Math.abs(v.y-state.dy)<.004&&time-v.last<.08)return
   if(time-v.last<1/30&&state.p===0&&Math.abs(v.x-state.dx)<.004&&Math.abs(v.y-state.dy)<.004)return
   if(state.p>.01&&time-v.last<1/30)return
   v.last=time;v.clock=time;invalidate()
  }
  gsap.ticker.add(tick)
  invalidate()
  return ()=>{gsap.ticker.remove(tick);canvas.removeEventListener('webglcontextlost',failed);state.frame=()=>{}}
 },[state,gl,invalidate,failed])
 useEffect(()=>{const id=requestAnimationFrame(ready);return()=>cancelAnimationFrame(id)},[ready])
 useFrame(()=>{
  const v=target.current,p=state.p
  v.x+=(state.dx-v.x)*.11;v.y+=(state.dy-v.y)*.11
  const wafer=step(.025,.2,p),array=step(.22,.4,p),fold=step(.405,.6,p),die=step(.635,.8,p),focus=step(.81,1,p)
  const lift=.045*Math.sin(v.clock*.89)
  const g=ref.current
  g.rotation.x=-.94+.32*wafer+.27*array-.53*fold-.09*die+.41*focus+v.y*.28+lift*.3
  g.rotation.z=-.651+.92*wafer-.31*array-.25*fold-.23*die+.69*focus+v.x*.23+lift*.38
  g.position.y=lift-.11-.23*fold+.31*die
  g.position.x=.04*Math.sin(v.clock*.52)
  lens.zoom=Math.min(size.width/7.22,size.height/6.1)*(1-.108*wafer+.167*array+.014*fold-.14*die+.045*focus)
  lens.updateProjectionMatrix()
 })
 return <>
  <hemisphereLight args={['#fffefc','#dfd5c6',1.8]}/>
  <directionalLight position={[-4,6,7]} intensity={2.18} color="#fffefa"/>
  <directionalLight position={[4,-1,1.5]} intensity={.68} color="#dde9ff"/>
  <group ref={ref}><Wafer state={state}/><Layers state={state}/><Tests state={state}/><FailTrail state={state}/></group>
 </>
}
export default function Scene(props:Props){
 return <Canvas orthographic frameloop="demand" dpr={props.quality==='economy'?1:[1,props.quality==='high'?1.5:1.15]} camera={{position:[0,0,12],near:.1,far:45}} gl={{antialias:true,alpha:true,powerPreference:'low-power'}} style={{pointerEvents:'none'}}>
  <Suspense fallback={null}><Mechanism {...props}/></Suspense>
 </Canvas>
}
