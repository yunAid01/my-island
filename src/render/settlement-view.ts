import * as T from 'three'
import {span,rise} from '../world/harbor.ts'
import {stage,type Settlement} from '../world/settlement.ts'
import {homestead,plotCenters} from './homestead.ts'
import {box,group,batch,shape} from './toys.ts'
import {cottage} from './village.ts'

export const site={x:-3.1*span,z:5.2*span}
export function settlementView(home:T.Scene,trees:T.Group[]){
 const garden=homestead(home)
 const root=group(home)
 root.scale.set(1/span,1/rise,1/span)
 const house=group(home,-3.1,0,5.2)
 house.scale.set(.38,.66,.38)
 cottage(house,0,0,0x4187ae)
 batch(house)
 const lot=group(root,site.x,0,site.z)
 for(const side of [-1,1]){
  box(lot,0xc77e44,side*3.3,.35,0,.15,.85,5.4)
  box(lot,0xc77e44,0,.35,side*2.6,6.61,.85,.15)
 }
 batch(lot)
 const rings=new T.CylinderGeometry(1,1,1,12)
 const stumps=trees.map(tr=>{
  const g=group(root,tr.position.x*span,0,tr.position.z*span)
  shape(g,rings,0x874828,0,.29,0,.67,.67,.67)
  for(let i=0;i<4;i++){
   const r=.59-.129*i
   shape(g,rings,i%2?0xce8b4e:0xf7c980,0,.63+i*.006,0,r,.018,r)
  }
  batch(g)
  return g
 })
 const furrows=plotCenters.map(([x,z])=>{
  const bed=group(root,x,.194,z)
  for(const s of [-1,1])box(bed,0x603327,.4*s,0,0,.28,.064,1.6)
  batch(bed)
  return bed
 })
 return (s:Settlement,t:number,action:string,index:number,elapsed:number)=>{
  const now=Date.now()
  const build=action==='build'?T.MathUtils.smoothstep(elapsed,.65,1.51):1
  const levels=s.levels.map((n,i)=>action==='upgrade'&&index===i&&elapsed<.93?n-1:n)
  garden(s.plots.map((p,i)=>i===index&&elapsed<.85&&action==='plant'?-1:stage(p,now)),s.plots.map(p=>p.crop),levels,t)
  house.visible=s.built&&build>0
  house.scale.y=.66*build
  lot.visible=!s.built||build<1
  furrows.forEach((f,i)=>f.visible=s.plots[i]!.dug&&!(i===index&&action==='dig'&&elapsed<.86))
  trees.forEach((tree,i)=>{
   const felled=s.cut[i]!>now
   const fall=action==='chop'&&index===i?T.MathUtils.smoothstep(elapsed,.91,1.61):1
   tree.visible=!felled||fall<1
   tree.rotation.x=felled?-fall*1.53:0
   tree.scale.set(.38,.66,.38).multiplyScalar(felled?1-T.MathUtils.smoothstep(fall,.69,1):1)
   stumps[i]!.visible=felled&&fall>.03
  })
 }
}
