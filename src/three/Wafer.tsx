import {asset} from '../lib/assets'
import {useTexture} from '@react-three/drei/core/Texture.js'
import {useLayoutEffect,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Group,InstancedMesh,Matrix4,Color} from 'three'
import {step,type Rig} from '../lib/quality'
export function Wafer({state}:{state:Rig}){
 const map=useTexture(asset('models/cell.webp'))
 const wafer=useRef<Group>(null!),cells=useRef<InstancedMesh>(null!)
 useLayoutEffect(()=>{
  let n=0
  const mat=new Matrix4(),color=new Color()
  for(let x=-9;x<=9;x++)for(let y=-9;y<=9;y++){
   if(Math.hypot(x,y)>8.72)continue
   mat.makeTranslation(x*.32,y*.32,.074)
   cells.current.setMatrixAt(n,mat)
   cells.current.setColorAt(n++,color.set(x===0&&y===0?'#d17a32':['#535d72','#474e64','#555f75','#41485b'][Math.abs(x*41+y*13+x*y)%4]))
  }
  cells.current.count=n;cells.current.instanceMatrix.needsUpdate=true
  if(cells.current.instanceColor)cells.current.instanceColor.needsUpdate=true
 },[])
 useFrame(()=>{
  const p=state.p
  const size=step(.06,.17,p)*(1-step(.25,.36,p))
  wafer.current.visible=size>.005
  wafer.current.scale.setScalar(Math.max(.001,size))
  wafer.current.position.z=-.25-1.85*step(.25,.36,p)
  wafer.current.rotation.z=(p-.2)*1.6
 })
 return <group ref={wafer}>
  <mesh rotation-x={Math.PI/2}><cylinderGeometry args={[3.055,3.055,.117,96]}/><meshStandardMaterial color="#989caa" metalness={.32} roughness={.3}/></mesh>
  <mesh position-z={.061}><ringGeometry args={[2.995,3.047,96]}/><meshBasicMaterial color="#f6f3e7"/></mesh>
  <instancedMesh ref={cells} args={[undefined,undefined,361]}>
   <boxGeometry args={[.306,.306,.033]}/><meshStandardMaterial map={map} roughness={.32} metalness={.21}/>
  </instancedMesh>
 </group>
}
