import {useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Group,InstancedMesh,Matrix4,Mesh,Color,Vector3,CatmullRomCurve3,TubeGeometry} from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {step,type Rig} from '../lib/quality'
import {counts} from '../content/site'
const neutral=new URLSearchParams(location.search).has("poster")
const entries=counts.flatMap((size,group)=>Array.from({length:size},(_,level)=>({group,level})))
const lerp=(a:number,b:number,k:number)=>a+(b-a)*k
export function Tests({state}:{state:Rig}){
 const bodies=useRef<InstancedMesh>(null!), tops=useRef<InstancedMesh>(null!)
 const selected=useRef(-2)
 const tones=useMemo(()=>[new Color('#343945'),new Color('#c8793b')],[])
 const mat=useMemo(()=>new Matrix4(),[])
 const shape=useMemo(()=>new RoundedBoxGeometry(.489,.489,.106,2,.04),[])
 const lid=useMemo(()=>new RoundedBoxGeometry(.392,.392,.026,1,.012),[])
 useFrame(()=>{
  const p=state.p
  const choice=!neutral&&p>.528&&p<.68?state.selection:-1
  const visible=p>.242&&p<.754
  bodies.current.visible=tops.current.visible=visible
  if(!visible)return
  for(let i=0;i<33;i++){
   const {group,level}=entries[i]
   const enter=step(.246+i*.0013,.34+i*.0013,p)
   const exit=step(.63+i*.001,.716+i*.001,p)
   const fold=step(.423+i*.0016,.545+i*.0016,p)
   const x=lerp((i% 11-5)*.551,(group%5-2)*1.086+(group<5?-.21:.21),fold)*enter
   const y=lerp((1-Math.floor(i/11))*.88,group<5?.82:-1.13,fold)*enter
   const z=lerp(0,level*.142-.65,fold)+Math.sin(fold*Math.PI)*.5+(1-enter)*.52
   const sc=Math.max(.0001,enter*(1-exit)*(1+fold*.49))
   mat.makeScale(sc,sc,sc);mat.setPosition(x*(1-exit),y*(1-exit),z)
   bodies.current.setMatrixAt(i,mat)
   mat.elements[14]+=.06*sc;tops.current.setMatrixAt(i,mat)
   if(selected.current!==choice)tops.current.setColorAt(i,tones[Number(group===choice)])
  }
  if(tops.current.instanceColor&&selected.current!==choice)tops.current.instanceColor.needsUpdate=true
  selected.current=choice
  bodies.current.instanceMatrix.needsUpdate=tops.current.instanceMatrix.needsUpdate=true
 })
 return <>
  <instancedMesh ref={bodies} frustumCulled={false} args={[shape,undefined,33]}><meshStandardMaterial color="#ded5c8" roughness={.36}/></instancedMesh>
  <instancedMesh ref={tops} frustumCulled={false} args={[lid,undefined,33]}><meshStandardMaterial color="#ffffff" roughness={.48}/></instancedMesh>
 </>
}
export function FailTrail({state}:{state:Rig}){
 const ref=useRef<Group>(null!),head=useRef<Mesh>(null!)
 const path=useMemo(()=>new CatmullRomCurve3([[1.57,-1.84,-.92],[1,-1.83,-.74],[.48,-2.06,-.01],[.04,-1.96,.12],[-.62,-1.96,.2],[-.82,-1.87,.59],[-.69,-1.77,1.04],[-.33,-1.55,1.46],[-.12,-1.12,1.46],[.57,-.89,1.46],[1.06,-.71,1.46]].map(([x,y,z])=>new Vector3(x,y,z)),false,'catmullrom',.15),[])
 const geom=useMemo(()=>new TubeGeometry(path,100,.018,6,false),[path])
 useFrame(()=>{
  const p=state.p,q=step(.708,.897,p),hide=step(.914,.956,p)
  ref.current.visible=q>0&&hide<1
  if(!ref.current.visible)return
  geom.setDrawRange(0,Math.floor(q*100)*36)
  ref.current.scale.setScalar(1-hide)
  path.getPointAt(q,head.current.position)
 })
 return <group ref={ref}>
  <mesh geometry={geom}><meshBasicMaterial color="#b32628"/></mesh>
  <mesh ref={head}><sphereGeometry args={[.055,14,10]}/><meshBasicMaterial color="#b32628"/></mesh>
 </group>
}
