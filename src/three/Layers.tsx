import {useFrame} from '@react-three/fiber'
import {useRef} from 'react'
import type {Group} from 'three'
import {Art,Die,Pins,Plate} from './Die'
import {step,type Rig} from '../lib/quality'
export function Layers({state}:{state:Rig}){
 const top=useRef<Group>(null!),base=useRef<Group>(null!),all=useRef<Group>(null!)
 useFrame((_,wait)=>{
  const dt=Math.min(.05,wait)
  const p=state.p
  state.spacing+=(state.spread-state.spacing)*Math.min(1,Math.max(.09,dt*7))
  if(Math.abs(state.spread-state.spacing)<.002)state.spacing=state.spread
  const dist=.56+.54*state.spacing*(1-step(.01,.15,p))+.56*step(.65,.8,p)-.48*step(.81,1,p)
  top.current.position.z=dist;base.current.position.z=-dist
  const size=1-step(.043,.176,p)+step(.638,.762,p)
  all.current.visible=size>.005
  all.current.scale.setScalar(Math.max(.001,size*(1-.105*state.spacing)))
  all.current.position.z=.48*step(.7,.81,p)-.46*step(.82,.98,p)
 })
 return <group ref={all}>
 <group ref={base}>
  <Pins/><Plate width={4.11} depth={.33} color="#ede8db" y={0}/>
  <Plate width={4.12} depth={.04} radius={.012} color="#c98955" y={-.017}/>
  <Art width={4.035} name="ceramic" z={.166}/>
 </group>
 <Plate width={3.68} y={0} depth={.232} color="#55575b"/>
 <Plate width={3.69} y={.022} depth={.075} color="#cc8544"/>
 <Plate width={3.68} y={.09} depth={.09} color="#c7c3b8" radius={.02}/>
 <Art name="routing" width={3.61} z={.137}/>
 <group ref={top}><Die/></group>
 </group>
}
