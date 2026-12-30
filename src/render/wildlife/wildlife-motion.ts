import {Object3D} from 'three'
import {span,rise} from '../../world/harbor/harbor.ts'
import {wildlifeGround} from '../../world/nature/wildlife-ground.ts'
import {roamAnchor,wildlifeRoam} from '../../world/nature/wildlife-roam.ts'
import type {Region} from '../../world/land/terrain.ts'
import {approach,type Visitor,resting} from './wildlife-reaction.ts'

type Pose=(t:number,reaction?:typeof resting,hop?:number)=>void

export function wildlifeMotion(id:Region,seed:number){
 // A larger station can reserve every early roaming slot. Keep the first
 // visible individual of each species mobile without changing its seed.
 const seen=new Set<string>()
 let ground:ReturnType<typeof wildlifeGround>|undefined
 return (rig:Object3D,kind:string,x:number,y:number,z:number,yaw:number,ordinal:number,pose:Pose)=>{
  const hopping=kind.includes('토끼')||kind==='청개구리'
  const flying=kind.includes('새')||kind==='붉은박쥐'
  const offset=(x*.671+z*.239+273)%17
  const sense=approach(x,z,yaw,4.5)
  const floor=hopping||flying?(ground??=wildlifeGround(id,seed))(hopping?.65:1.35,flying):undefined
  const a=floor?roamAnchor({x,y,z},floor):null
  const mobile=ordinal%5!==2||!seen.has(kind)
  if(a)seen.add(kind)
  const roam=a&&floor&&mobile?wildlifeRoam(a,yaw,ordinal,hopping,floor):a?()=>({...a,yaw,hop:undefined}):undefined
  return (t:number,p?:Visitor)=>{
   const point=roam?.(t)
   if(point){
    rig.position.set(point.x/span,point.y/rise,point.z/span)
    rig.rotation.y=point.yaw
    rig.scale.set(1/span,1/rise,1/span)
    rig.updateMatrix()
   }
   pose(t+offset,sense(p,point),point?.hop)
   rig.updateMatrixWorld(true)
  }
 }
}
