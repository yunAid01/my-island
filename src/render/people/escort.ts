import * as T from 'three'
import {group,batch,box} from '../pets/toys.ts'
import {cut,panel,badge,cream,gold,ink} from '../vehicles/transport.ts'
import {walker} from './walker.ts'
import type {Region} from '../../world/land/terrain.ts'

const kinds=['tiger','curl','pajamas','wawa'] as const
const paint=[0xf27538,0x4d98c1,0xe65375,0xffb424] as const

// Two staggered pairs, behind the main vehicle from the orbit camera.
export function escort(parent:T.Group,id:Region){
 const water=id==='amazon',dive=id==='deep',rail=id==='moon'
 const squad=kinds.map((kind,i)=>{
  const craft=group(parent),hull=group(craft),color=paint[i]!
  craft.name='escort-'+kind
  const pet=walker(new T.Scene(),kind)
  craft.add(pet.root)
  pet.root.rotation.y=Math.PI/2
  pet.root.position.set(-.114,-.16,0)
  cut(hull,color,[[-.83,.23],[-.42,.14],[.48,.14],[.809,.021],[.61,-.234],[-.58,-.226]],.68,.044)
  const rotor=group(craft,.864,0,0)
  for(const s of [-1,1]){
   cut(hull,cream,[[-.7,.057],[.49,.029],[.6,-.04],[-.641,-.062]],.034,.008,0,0,s*.35)
   badge(hull,gold,.247,0,s*.381,.118,.096)
   if(water||rail){
    box(hull,rail?gold:cream,0,-.22,s*.314,1.59,.109,.13)
    if(rail)for(const x of [-.46,.46])badge(hull,ink,x,-.22,s*.368,.157,.159)
   }else{
    panel(hull,dive?0x48e6db:color,[[-.45,.16],[.27,.17],[.04,.994],[-.39,.926]],.079,-.085,s)
    box(rotor,cream,0,.221*s,0,.062,.429,.088).rotation.y=.37*s
   }
  }
  if(dive){
   const glass=new T.Mesh(new T.IcosahedronGeometry(.77,2),new T.MeshPhongMaterial({color:0x97faff,transparent:true,opacity:.17,depthWrite:false}))
   glass.position.set(-.11,.42,0);craft.add(glass)
   rotor.position.x=-.89
  }else if(!water&&!rail){
   cut(hull,color,[[-.847,.06],[-.896,.514],[-.723,.49],[-.47,.083]],.092,.014)
   box(hull,ink,.765,0,0,.198,.24,.24)
  }
  batch(hull)
  return {craft,rotor,pet}
 })
 return (pos:T.Vector3,t:number,u:number,solo=-1)=>{
  squad.forEach(({craft,rotor,pet},i)=>{
   craft.visible=solo<0||Math.floor(i/2)===solo
   const side=i%2?1:-1,pair=i<2?-1:1
   const phase=t*1.76+pair*1.84
   const play=Math.max(0,Math.sin(phase))
   const behind=pair<0?3.05:5.65
   craft.position.set(pos.x+side*(3.57+.53*Math.cos(phase))+.54*pair,
    water?.232:pos.y+1.46+pair*.91+.31*Math.sin(phase+i)+.37*play,
    pos.z-behind+.41*Math.sin(phase+i))
   craft.rotation.z=water?.035*Math.sin(t*2):.103*Math.sin(phase+i)
   craft.rotation.x=water?0:.148*Math.sin(phase)
   rotor.rotation.x=t*29+i
   pet.root.rotation.y=Math.PI/2-.58-play*(side>0?1.12:.21)
   pet.root.rotation.z=.12*Math.sin(phase)*side
   pet.move(t+.43*i,.008*play,1/60)
   craft.scale.setScalar(.94*Math.min(1,u*12,(1-u)*12))
  })
 }
}
