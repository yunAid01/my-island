import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {type Hobby} from '../../../world/residents/life/resident-life.ts'
import type {neighborModel} from '../visual/neighbor-model.ts'
import {group,shape} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'

type Rig=ReturnType<typeof neighborModel>
type Held=Exclude<Hobby,'pet-talk'>
const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.76})
const lens=new T.CylinderGeometry(1,1,1,12)
const softBox=new RoundedBoxGeometry(1,1,1,1,.06),flatBox=new T.BoxGeometry(1,1,1)
const box=(p:T.Object3D,c:number,x:number,y:number,z:number,w:number,h:number,d:number,thin=false)=>shape(p,thin?flatBox:softBox,c,x,y,z,w,h,d)
const colors={ink:0x3f3444,cream:0xfff4d7,mint:0x5a9da6,gold:0xd4aa5e,leaf:0x669651}
const cached=new Map<Held,T.BufferGeometry>()
function sculpture(kind:Held){
 if(cached.has(kind))return cached.get(kind)!
 const model=new T.Group()
 const {ink,cream,mint,gold,leaf}=colors
 if(kind==='photo'){
  // Palm-sized camera, with a proper grip, clear lens bezel and shutter.
  box(model,ink,0,.055,.025,.23,.155,.102)
  box(model,mint,.088,.055,.025,.057,.159,.111)
  box(model,gold,.052,.142,.017,.050,.013,.043)
  shape(model,lens,gold,-.024,.052,.093,.065,.036,.065).rotation.x=Math.PI/2
  shape(model,lens,ink,-.024,.052,.120,.053,.024,.053).rotation.x=Math.PI/2
  shape(model,lens,0xaedcdd,-.024,.052,.136,.038,.01,.038).rotation.x=Math.PI/2
 }else if(kind==='journal'){
  // Open pocketbook: cover, raised paper edge, center binding and a tiny
  // bookmark. It faces the reader instead of the camera.
  for(const side of [-1,1]){
   const page=group(model,side*.077,.031,.042)
   page.rotation.z=side*.14
   box(page,side<0?0x8b5f63:0x9c6b72,0,0,0,.161,.208,.031)
   box(page,cream,0,.003,-.021,.147,.191,.023)
   for(let i=0;i<3;i++)box(page,0xcfbda9,0,.052-i*.049,-.035,.111-i*.012,.009,.006,true)
  }
  shape(model,lens,ink,0,.031,.029,.018,.208,.016)
  box(model,mint,.041,-.081,.012,.023,.052,.011)
 }else{
  // A natural souvenir: little curved leaf and stem, not a collected
  // inventory item. The same physical silhouette suits different outfits.
  carve('leaf',model,leaf,0,.064,.028,.105,.126,.022).rotation.z=.45
  carve('leaf',model,0x96bb66,.035,.077,.049,.064,.089,.012).rotation.z=.45
  box(model,0x866342,-.039,-.014,.028,.014,.092,.017).rotation.z=-.33
 }
 model.updateMatrixWorld(true)
 const pieces:T.BufferGeometry[]=[]
 model.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  g.applyMatrix4(o.matrixWorld);g.deleteAttribute('uv')
  const count=g.getAttribute('position').count
  const rgb=new Float32Array(count*3),color=(o.material as T.MeshStandardMaterial).color
  for(let i=0;i<count;i++)color.toArray(rgb,i*3)
  g.setAttribute('color',new T.BufferAttribute(rgb,3));pieces.push(g)
 })
 const merged=mergeGeometries(pieces)!
 for(const g of pieces)g.dispose()
 cached.set(kind,merged)
 return merged
}

// Props are constructed once per used hobby and attached to the actual
// moving hand socket; no per-frame geometry, texture, or world placement.
export function residentHobby(rig:Rig){
 const props=new Map<Held,T.Mesh>()
 const previous=new Map<T.Object3D,boolean>()
 let active:Hobby|undefined
 function clear(){
  if(active===undefined)return
  for(const mesh of props.values())mesh.visible=false
  for(const [child,visible] of previous)child.visible=visible
  previous.clear();rig.rightHand.rotation.y=0;active=undefined
 }
 function pose(kind:Hobby,age:number){
  if(active!==kind){
   clear();active=kind
   if(kind!=='pet-talk'){
    for(const hand of [rig.leftHand,rig.rightHand])for(const item of hand.children){
     if(!item.name.startsWith('accessory-'))continue
     previous.set(item,item.visible);item.visible=false
    }
    let mesh=props.get(kind)
    if(!mesh){
     mesh=new T.Mesh(sculpture(kind),finish);mesh.name='daily-'+kind
     mesh.position.set(-.015,.024,.105);mesh.castShadow=mesh.receiveShadow=true
     rig.rightHand.add(mesh);props.set(kind,mesh)
    }
    mesh.visible=true
   }
  }
  const bob=Math.sin(age*2.6),arm=rig.rightHand.parent!
  if(kind==='pet-talk'){
   arm.rotation.x=-.34+.07*bob;arm.rotation.z=-.82-.18*Math.sin(age*4.4)
   rig.head.rotation.x+=.20;rig.head.rotation.y+=.22;return
  }
  // Keep the small prop out beside the chest, below the huge portrait
  // silhouette. Counter-rotate the wrist so the lens/page is readable.
  arm.rotation.x=-1.24;arm.rotation.z=-.32+.06*bob
  rig.rightHand.rotation.z=-arm.rotation.z;rig.rightHand.rotation.x=-arm.rotation.x
  if(kind==='photo'){
   arm.rotation.x-=.10*Math.sin(age*3.7);rig.rightHand.rotation.x=-arm.rotation.x
   rig.head.rotation.x+=.13+.034*bob;rig.head.rotation.y+=.09*Math.sin(age*1.9)
  }else if(kind==='journal'){
   rig.head.rotation.x+=.34;rig.head.rotation.y+=.08*bob
   rig.leftHand.parent!.rotation.z+=.49+.10*Math.sin(age*4.1)
  }else{
   rig.head.rotation.x+=.21;rig.head.rotation.z-=.13+.025*bob
   rig.rightHand.rotation.y=.16*Math.sin(age*2.8)
  }
 }
 return {pose,clear}
}
