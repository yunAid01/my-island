import * as T from 'three'
import {span,rise} from '../world/harbor.ts'
import {stage,type Settlement} from '../world/settlement.ts'
import {homestead,plotCenters} from './homestead.ts'
import {box,group,batch} from './toys.ts'
import {atelierGeometry,bareAppleTree} from './atelier.ts'
import {forms} from './forms.ts'
import {farmContact,farmDuration} from '../world/farm-motion.ts'
import {cottage} from './village.ts'
import {assemble,buildingSite,constructionDuration} from './construction.ts'
import {mainHomes} from '../world/main-homes.ts'
import {seatRole} from './island-storage.ts'

import {constructionSite as site} from '../world/construction-site.ts'
export {site}
export function settlementView(home:T.Scene,trees:T.Group[]){
 const garden=homestead(home)
 const root=group(home)
 root.scale.set(1/span,1/rise,1/span)
 const house=group(home,site.x/span,0,site.z/span)
 house.scale.set(.38,.66,.38)
 cottage(house,0,0,0x4187ae)
 batch(house)
 const lot=group(root,site.x,0,site.z)
 for(const side of [-1,1]){
  box(lot,0xc77e44,side*3.3,.35,0,.15,.85,5.4)
  box(lot,0xc77e44,0,.35,side*2.6,6.61,.85,.15)
 }
 batch(lot)
 const crowns=trees.map(t=>t.getObjectByName('atelier-apple') as T.Mesh|undefined)
 const orchard=treeFall(root,trees)
 let siteView:ReturnType<typeof buildingSite>|undefined
 const furrows=plotCenters.map(([x,z])=>{
  const bed=group(root,x,.194,z)
  for(const s of [-1,1])box(bed,0x603327,.4*s,0,0,.28,.064,1.6)
  batch(bed)
  return bed
 })
 return (s:Settlement,t:number,action:string,index:number,elapsed:number,now=Date.now(),treeNow=now,picking=-1)=>{
  const adding=action==='upgrade',building=action==='build'
  if(adding||building){
   siteView??=buildingSite(root)
   const buildingLot=adding?mainHomes[seatRole(index)]!:undefined
   siteView(elapsed,buildingLot?.x??site.x,buildingLot?.z??site.z,buildingLot?.angle??-.16)
  }else siteView?.(constructionDuration)
  const progress=T.MathUtils.clamp((elapsed-1.57)/3.68,0,1)
  const levels=adding?s.levels.map((n,i)=>index===i?n-1+progress:n):s.levels
  garden(s.plots.map(p=>stage(p,now)),s.plots.map(p=>p.crop),levels,t)
  house.visible=s.built&&(!building||progress>0)
  if(house.visible)assemble(house,building?progress:1)
  lot.visible=!s.built||(building&&progress===0)
  furrows.forEach((f,i)=>f.visible=s.plots[i]!.dug)
  crowns.forEach((mesh,i)=>{
   // The apple stays on the branch until the reaching hand gets to it.
   const waiting=picking===i&&elapsed<farmContact
   if(mesh)mesh.geometry=waiting||(s.picked?.[i]??0)<=treeNow?atelierGeometry('apple'):bareAppleTree()
  })
  orchard(s.cut,action,index,elapsed,treeNow)
 }
}

// Faceted bark, flared roots and eccentric growth rings share a single surface.
// The cut faces are inlaid, not overlapping planes that flicker at a distance.
function timber(stump:boolean){
 const positions:number[]=[],colors:number[]=[],tint=new T.Color()
 const n=20,half=stump?.31:.447,radius=stump?.61:.204
 const contour=(r:number,y:number,flare=0)=>Array.from({length:n},(_,i)=>{
  const a=i*Math.PI*2/n
  const d=radius*r*(1+.042*Math.cos(a*3)+.055*Math.sin(a*7)+flare*Math.max(0,Math.cos(a*5)))
  return new T.Vector3(d*Math.cos(a)+.043*(1-r),y,-d*Math.sin(a))
 })
 const face=(a:T.Vector3,b:T.Vector3,c:T.Vector3,color:number)=>{
  positions.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
  tint.setHex(color)
  for(let k=0;k<3;k++)colors.push(tint.r,tint.g,tint.b)
 }
 const bark=[0x8f4728,0xb96a36,0x9f4d26,0x783a23,0xa9532d]
 const join=(a:T.Vector3[],b:T.Vector3[],color?:number)=>{
  for(let i=0;i<n;i++){
   const j=(i+1)%n,col=color??bark[i%bark.length]!
   face(a[i]!,a[j]!,b[j]!,col)
   face(a[i]!,b[j]!,b[i]!,col)
  }
 }
 const lo=contour(stump?1.07:.96,-half,stump?.55:0),hi=contour(1,half-.043)
 if(stump){
  const waist=contour(.94,-.031,.16)
  join(lo,waist);join(waist,hi)
 }else join(lo,hi)
 function cut(edge:T.Vector3[],side:number){
  const center=new T.Vector3(.043,side*half,0)
  let outer=edge
  for(const [r,c] of [[.88,0x71361e],[.68,0xffda8c],[.58,0xd39046],[.36,0xffc474],[.28,0xd4853b]] as const){
   const inner=contour(r,side*half)
   if(side>0)join(outer,inner,c)
   else join(inner,outer,c)
   outer=inner
  }
  for(let i=0;i<n;i++)face(outer[i]!,outer[(i+side+n)%n]!,center,0xffda8c)
 }
 cut(hi,1)
 if(!stump)cut(lo,-1)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 return geo
}

export function treeFall(root:T.Group,trees:T.Group[],worldUnits=false){
 if(!trees.length)return ()=>{}
 const wood=new T.MeshStandardMaterial({vertexColors:true,roughness:.86})
 function instances(name:string,geo:T.BufferGeometry,mat:T.Material,count:number){
  const m=new T.InstancedMesh(geo,mat,count)
  m.name=name;m.visible=false
  m.castShadow=m.receiveShadow=mat===wood
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(m)
  return m
 }
 const stumps=instances('orchard-stumps',timber(true),wood,trees.length)
 const logs=instances('orchard-timber',timber(false),wood,3)
 const leaves=instances('orchard-leaves',forms.leaf,new T.MeshStandardMaterial({roughness:.8}),10)
 for(let i=0;i<leaves.count;i++)leaves.setColorAt(i,new T.Color([0x408540,0x90c84d,0xe5ce49][i%3]!))
 const rig=trees.map(tree=>{
  // Put the pivot at saw height in undistorted world units. The village
  // stretches Y less than XZ so rotating inside that scale would stretch limbs.
  const {x,y,z}=tree.position
  const horizontal=worldUnits?1:span,vertical=worldUnits?1:rise
  const hinge=group(root,x*horizontal,y*vertical+.62,z*horizontal)
  const local=group(hinge)
  local.position.copy(hinge.position).negate()
  local.scale.set(horizontal,vertical,horizontal)
  local.add(tree)
  return {tree,hinge}
 })
 const pose=new T.Object3D()
 function place(mesh:T.InstancedMesh,i:number,x:number,y:number,z:number,size:number){
  pose.position.set(x,y,z)
  pose.scale.setScalar(size)
  pose.updateMatrix()
  mesh.setMatrixAt(i,pose.matrix)
 }
 function publish(mesh:T.InstancedMesh){
  mesh.instanceMatrix.needsUpdate=true
  mesh.boundingSphere=null
  mesh.visible=true
 }
 const ease=T.MathUtils.smoothstep
 function scatter(at:T.Vector3,u:number){
  if(u<=0||u>=1)return
  for(let i=0;i<leaves.count;i++){
   const a=i*2.4,p=Math.max(0,(u-.009*i)/(1-.009*i))
   const radius=1.23+.81*p+.19*Math.sin(a+11*p)
   pose.rotation.set(a+5*p,7*p-a,Math.sin(a+13*p)*1.3)
   place(leaves,i,at.x+radius*Math.cos(a),at.y+(2.84+.35*Math.sin(a))*(1-p*p)+.42*p,
    at.z+radius*Math.sin(a)-.9*p,.36*ease(p,0,.08)*(1-ease(p,.74,1)))
  }
  publish(leaves)
  if(u<=.31)return
  for(let i=0;i<logs.count;i++){
   const side=i-1,p=T.MathUtils.clamp((u-.31-i*.046)/.596,0,1)
   const fly=ease(p,0,1),arc=4*p*(1-p)
   // workshop positions the woodcutter 2.04 units in front of the tree.
   pose.rotation.set(.38*side+p*2.8,.63-side*.22+2.8*p,1.28+side*arc*.57)
   place(logs,i,at.x+side*(.24*(1-fly)+1.05*arc),
    at.y+.31+.09*fly+arc*(side?1.02:1.61),at.z-.27+2.19*fly,
    ease(p,0,.19)*(1-ease(p,.67,1)))
  }
  publish(logs)
 }
 return (cut:number[],action:string,index:number,elapsed:number,now:number)=>{
  const phase=(elapsed-farmContact)/(farmDuration-farmContact)
  logs.visible=leaves.visible=false
  let count=0
  rig.forEach(({tree,hinge},i)=>{
   const felled=cut[i]!>now,active=felled&&action==='chop'&&index===i
   const u=active?phase:felled?1:0
   const recoil=u>0?.163*Math.exp(-6*u)*Math.sin(23*u):0
   hinge.rotation.x=-recoil-1.39*ease(u,.18,.69)
   hinge.scale.setScalar(1-ease(u,.44,.69))
   tree.visible=u<.69
   if(u>.18){
    const {x,y,z}=hinge.position
    pose.rotation.set(0,i*1.72,0)
    place(stumps,count++,x,y-.31,z,1)
   }
   if(active)scatter(hinge.position,u)
  })
  stumps.count=count
  if(count)publish(stumps)
  else stumps.visible=false
 }
}
