import * as T from 'three'
import {group,shape} from '../../pets/toys.ts'
import {cut} from '../../vehicles/transport.ts'
import {woodlandGeometry} from '../../plants/woodland.ts'
import {woodGeometry} from '../../trees/woods.ts'
import {treeFall} from '../../homes/settlement-view.ts'
import {gardenConnectorArea} from '../../../world/park/park-garden-district.ts'
import {buntingPosts} from '../../../world/park/park-footprints.ts'
import {parkTrees} from '../../../world/park/park-timber.ts'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {pi,sides,berry,teal,honey,cream,navy,gem,block,rope,paint} from './paint.ts'

const flagColors=[berry,honey,0x29a2aa,0xff824c]
export function parkGrove(scene:T.Scene){
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:false,side:T.DoubleSide})
 const geometry=new Map<string,T.BufferGeometry>()
 // Rotate each row so trees fall toward the sea and logs fly toward the player.
 const rows=[0,pi/2,pi,-pi/2].map(yaw=>{
  const root=group(scene)
  root.rotation.y=yaw
  root.name='park-grove'
  const ids=parkTrees.flatMap((tree,i)=>tree.yaw===yaw?[i]:[])
  const trees=ids.map(i=>{
   const {x,z,size,kind}=parkTrees[i]!
   const tree=new T.Group()
   tree.position.set(x,-.113,z).applyAxisAngle(new T.Vector3(0,1,0),-yaw)
   tree.rotation.y=i*1.647
   tree.scale.setScalar(size)
   if(!geometry.has(kind))geometry.set(kind,woodGeometry(kind))
   const model=new T.Mesh(geometry.get(kind)!,material)
   model.name='park-'+kind;model.userData.woodlot=i
   model.castShadow=model.receiveShadow=true
   tree.add(model)
   return tree
  })
  const fall=treeFall(root,trees,true)
  const times=ids.map(()=>0)
  return (cuts:number[],index:number,elapsed:number,now:number)=>{
   ids.forEach((id,j)=>times[j]=cuts[id]!)
   const i=ids.indexOf(index)
   fall(times,i<0?'':'chop',i,elapsed,now)
  }
 })
 return (cuts:number[],index:number,elapsed:number,now:number)=>{
  for(const row of rows)row(cuts,index,elapsed,now)
 }
}
// A dense decorative woodland framing the island, like the tree line around a
// real park. One merged, non-interactive mesh on the lawn rim outside the
// walkable area, clear of the arrival pier and every choppable tree.
export function forestBelt(scene:T.Scene){
 const kinds=['pine','maple','birch','willow'] as const
 // One shared material that does not ask which part of the tree it paints.
 const sources=kinds.map(kind=>{const src=woodlandGeometry(kind);src.deleteAttribute('plantPart');const geo=src.toNonIndexed();src.dispose();return geo})
 const radius=(x:number,z:number)=>((x/67.5)**14+((z+28)/45.5)**14)**(1/14)
 const parts:T.BufferGeometry[]=[],m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 for(let i=0;i<2400&&parts.length<150;i++){
  const a=i*2.39996,band=.93+.055*((i*37)%100)/100
  // Walk the rounded-rectangle rim at this band.
  let lo=0,hi=90
  for(let k=0;k<18;k++){const mid=(lo+hi)/2;radius(Math.cos(a)*mid,Math.sin(a)*mid-28)<band?lo=mid:hi=mid}
  const x=Math.cos(a)*lo,z=Math.sin(a)*lo-28
  // Only the lawn strip outside parkClear's walkable box (|x|<=63, -70<=z<=14).
  if(gardenConnectorArea(x,z,2.8))continue
  if(Math.abs(x)<=63.8&&z>=-70.8&&z<=14.8)continue
  if(Math.abs(x)<16&&z>2)continue
  if(parkTrees.some(t=>Math.hypot(t.x-x,t.z-z)<4.2))continue
  if(parts.some(p=>Math.hypot(p.userData.x-x,p.userData.z-z)<2.1))continue
  const size=.34+.14*((i*13)%10)/10
  const g=sources[i%4]!.clone()
  g.applyMatrix4(m.compose(new T.Vector3(x,-.113,z),q.setFromAxisAngle(up,i*1.31),new T.Vector3(size,size*(.9+.25*((i*7)%5)/5),size)))
  g.userData={x,z}
  parts.push(g)
 }
 const merged=parts.length?mergeGeometries(parts,false):null
 parts.forEach(p=>p.dispose());sources.forEach(s=>s.dispose())
 if(!merged)return
 const belt=new T.Mesh(merged,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:false,side:T.DoubleSide}))
 belt.name='park-forest-belt';belt.castShadow=true;belt.receiveShadow=true
 scene.add(belt)
}
export function strands(root:T.Group){
 const posts=new T.Group(),lamps=new T.Group(),banners=new T.Group()
 const run=buntingPosts.map(p=>p.x)
 const z=buntingPosts[0]!.z
 function light(x:number,y:number,z:number){
  shape(lamps,gem,0xffe382,x,y,z,.224,.301,.224)
  block(posts,navy,x,y-.315,z,.484,.074,.484)
  block(posts,navy,x,y+.315,z,.471,.074,.471)
  shape(posts,gem,honey,x,y+.395,z,.122,.122,.122)
 }
 for(const [i,x] of run.entries()){
  // Poles about two people tall; the strings sag well above their heads.
  block(posts,teal,x,1.18,z,.144,2.74,.144)
  light(x,2.55,z)
  if(i===0)continue
  const prev=run[i-1]!,width=x-prev
  const hang=(u:number)=>2.38-(width>10?.22:.35)*Math.sin(pi*u)
  rope(posts,navy,.032,[0,.25,.5,.75,1].map(u=>[prev+width*u,hang(u),z]))
  const bulbs=width>10?16:8
  for(let j=0;j<bulbs;j++){
   const u=(j+.5)/bulbs,a=prev+u*width,b=hang(u)
   cut(banners,flagColors[(i*3+j)%4]!,[[-.2,0],[.2,0],[0,-.46]],.036,.006,a,b,z)
    .rotation.z=Math.atan(-(width>10?.22:.35)*pi*Math.cos(pi*u)/width)
   shape(lamps,gem,cream,a,b+.031,z+.072,.088,.088,.088)
  }
 }
 for(const s of sides){
  for(const x of [2.865,12.931]){
   block(posts,teal,x*s,.868,15.675,.167,2.126,.167)
   block(posts,berry,x*s,.281,15.675,.478,.78,.478)
   for(const y of [.13,.631])block(posts,cream,x*s,y,15.675,.504,.129,.504)
   light(x*s,2.196,15.675)
  }
 }
 const cloth=paint(banners,'park-bunting')
 const position=cloth.geometry.getAttribute('position')
 const rest=position.array.slice()
 root.add(paint(posts,'park-lanterns'),paint(lamps,'park-fair-lights',true),cloth)
 return (t:number)=>{
  for(let i=0;i<position.count;i++){
   const x=rest[i*3]!,y=rest[i*3+1]!
   const sway=.089*Math.sin(t*2.8+x*.742-y*1.91)
   position.setZ(i,rest[i*3+2]!+sway)
  }
  position.needsUpdate=true
 }
}
