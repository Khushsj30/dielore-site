import {useLayoutEffect,useRef} from 'react'
import {RoundedBox} from '@react-three/drei/core/RoundedBox.js'
import {useTexture} from '@react-three/drei/core/Texture.js'
import {Matrix4,InstancedMesh,SRGBColorSpace} from 'three'
import {asset} from '../lib/assets'
import {finish} from './materials/iridescence'
export function Plate({width,depth,y,color,radius=.035}:{width:number;depth:number;y:number;color:string;radius?:number}){
 return <RoundedBox args={[width,width,depth]} radius={radius} smoothness={2} bevelSegments={2} position-z={y}>
 <meshStandardMaterial color={color} roughness={.44} metalness={.27}/></RoundedBox>
}
export function Art({name,width,z}:{name:string;width:number;z:number}){
 const map=useTexture(asset('models/'+name+'.webp'))
 map.colorSpace=SRGBColorSpace;map.anisotropy=4
 return <mesh position-z={z}><planeGeometry args={[width,width]}/>
 {name==='silicon'?<meshStandardMaterial map={map} metalness={.08} roughness={.58} onBeforeCompile={finish}/>:<meshBasicMaterial map={map}/>}</mesh>
}
export function Die(){
 return <>
 <Plate width={3.13} depth={.18} y={0} color="#414550"/>
 <Plate width={3.16} depth={.046} radius={.012} y={.051} color="#d78b4f"/>
 <Plate width={3.19} depth={.14} y={.145} color="#d7d4cc"/>
 <Art name="rim" width={3.12} z={.216}/>
 <Plate width={2.87} depth={.062} y={.246} color="#333638" radius={.015}/>
 <Art name="silicon" width={2.84} z={.279}/>
 </>
}
export function Pins(){
 const ref=useRef<InstancedMesh>(null!)
 useLayoutEffect(()=>{
  const mat=new Matrix4()
  let i=0
  for(let x=0;x<24;x++)for(let y=0;y<24;y++){
   if(x>1&&x<22&&y>1&&y<22)continue
   mat.makeTranslation((x-11.5)*.162,(y-11.5)*.162,-.295)
   ref.current.setMatrixAt(i++,mat)
  }
  ref.current.instanceMatrix.needsUpdate=true
 },[])
 return <instancedMesh ref={ref} args={[undefined,undefined,176]}>
  <boxGeometry args={[.066,.066,.26]}/><meshStandardMaterial color="#d49c61" metalness={.35} roughness={.34}/>
 </instancedMesh>
}
