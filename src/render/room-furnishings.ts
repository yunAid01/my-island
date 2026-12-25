import * as T from 'three'
import {roomOptions,type RoomDecor} from '../world/room-decor.ts'
import {housePlan} from '../world/house-plan.ts'
import {batch,box,group,oval,shape} from './toys.ts'
import {carve} from './carvings.ts'

const shade=new T.CylinderGeometry(.23,.39,.44,16)
const pot=new T.CylinderGeometry(.28,.205,.39,16)
const weave=new T.CylinderGeometry(1,1,1,56)
const brass=0xc38037,ivory=0xfff0cf
// Soft contact under furniture also survives the low-power renderer without shadow maps.
const shadePlane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
function makeShade(){
 const data=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
  const x=(i%64-31.5)/32,z=(Math.floor(i/64)-31.5)/32
  const d=Math.pow(x**4+z**4,.25)
  data.set([255,255,255,Math.round(119*(1-T.MathUtils.smoothstep(d,.42,1)))],4*i)
 }
 const map=new T.DataTexture(data,64,64)
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return new T.MeshBasicMaterial({map,color:0x431c21,transparent:true,depthWrite:false})
}
const shadeMaterial=makeShade()
const board=new T.BoxGeometry()
function shelf(room:T.Object3D,name:string,x:number,y:number,z:number){
 const slot=group(room,x,y,z)
 slot.name=name
 const lamp=group(slot),flowers=group(slot),boat=group(slot)
 oval(lamp,brass,0,.064,0,.29,.064,.29)
 box(lamp,brass,0,.305,0,.072,.57,.072)
 shape(lamp,shade,0xffb951,0,.683,0)
 oval(lamp,ivory,0,.467,0,.387,.027,.387)
 oval(lamp,brass,0,.92,0,.065)
 carve('spark',lamp,ivory,0,.685,.317,.083,.127,.035).rotation.x=-.34
 shape(flowers,pot,0x649c97,0,.195,0)
 oval(flowers,0x6c422c,0,.39,0,.27,.02,.27)
 for(const i of [-1,0,1]){
  const stem=group(flowers,i*.08,.37,0),height=i?.4:.586
  stem.rotation.z=-i*.36
  box(stem,0x488461,0,height*.5,0,.037,height,.037)
  carve('leaf',stem,0x8db05d,.056,.174,.05,.069,.147,.039).rotation.z=-.49
  carve('crest',stem,i?0xf08789:0xffc05d,0,height+.094,0,.148,.172,.111)
 }
 box(boat,brass,0,.046,0,.53,.092,.24)
 carve('beak',boat,0x2f797d,0,.179,0,.43,.133,.175)
 box(boat,0x995328,0,.59,0,.04,.693,.046)
 for(const side of [-1,1]){
  const sail=carve('pin',boat,side<0?ivory:0xeb7a4b,.167*side,.586,0,.129,.282,.056)
  sail.rotation.z=.21*side
 }
 for(const toy of slot.children)batch(toy as T.Group)
 return (choice:number)=>slot.children.forEach((toy,i)=>toy.visible=i+1===choice)
}

// Light falls through the two windows and lies on the boards; corners and the
// foot of every wall keep a soft shade.
const patchMaterial=(()=>{
 const data=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
  const u=(i%64+.5)/64,v=(Math.floor(i/64)+.5)/64,soft=(a:number)=>T.MathUtils.smoothstep(Math.min(a,1-a),.02,.13)
  const bar=T.MathUtils.smoothstep(Math.abs(u-.5),.02,.055)*T.MathUtils.smoothstep(Math.abs(v-.5),.02,.055)
  data.set([255,255,255,Math.round(255*soft(u)*soft(v)*bar)],i*4)
 }
 const map=new T.DataTexture(data,64,64);map.magFilter=T.LinearFilter;map.needsUpdate=true
 return new T.MeshBasicMaterial({map,color:0xffdf9c,transparent:true,opacity:.34,blending:T.AdditiveBlending,depthWrite:false})
})()
const cornerMaterial=(()=>{
 const data=new Uint8Array(4*32*4)
 for(let i=0;i<128;i++)data.set([255,255,255,Math.round(150*(1-Math.floor(i/4)/31)**2.2)],i*4)
 const map=new T.DataTexture(data,4,32);map.magFilter=T.LinearFilter;map.needsUpdate=true
 return new T.MeshBasicMaterial({map,color:0x4a2422,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide})
})()
function roomShade(room:T.Object3D,width:number,depth:number){
 const g=group(room);g.name='room-shade'
 const plane=(w:number,h:number,x:number,y:number,z:number,rx:number,ry:number,rz:number)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),cornerMaterial);m.position.set(x,y,z);m.rotation.set(rx,ry,rz,'YXZ');g.add(m)}
 const w=width/2-.1,d=depth/2
 // Floor along the walls, then the upright corners.
 plane(width-.3,1.1,0,.012,-d+.65,-Math.PI/2,Math.PI,0)
 for(const s of [-1,1]){plane(depth-.2,.95,s*(w-.48),.0125,0,-Math.PI/2,s*Math.PI/2,0);plane(3.9,1.05,s*(w-.53),2,-d+.105,0,0,s*Math.PI/2)}
}
function sunPatches(room:T.Object3D,width:number,depth:number){
 const g=group(room);g.name='window-sun'
 for(const s of [-1,1]){
  const m=new T.Mesh(new T.PlaneGeometry(2.1,2.9),patchMaterial);m.name='sun-patch'
  const p=m.geometry.getAttribute('position');for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)-p.getY(i)*.34)
  m.rotation.x=-Math.PI/2;m.position.set(s*(width/2-2.4)+.7,.054,-depth/2+3.6);m.renderOrder=2;g.add(m)
 }
 return g
}
export function roomFurnishings(room:T.Object3D,plan=housePlan(0)){
 const shell=group(room)
 const {width,depth,bed,dresser}=plan
 // Own only the mutable finishes. Other rooms and outdoor props share toy materials.
 const paint=()=>new T.MeshStandardMaterial({roughness:.88})
 const wall=paint(),floorA=paint(),floorB=paint(),quilt=paint(),rug=paint()
 const shadows=group(room)
 shadows.name='furniture-shadows'
 for(const part of plan.pieces){
  if(!part)continue
  const mat=new T.Mesh(shadePlane,shadeMaterial)
  mat.position.set(part.x+.1,.013,part.z+.11)
  mat.scale.set(part.w+1.28,1,part.d+1.17)
  shadows.add(mat)
 }
 box(shell,0x6d4136,0,-.131,0,width,.2,depth)
 for(let i=0;i<depth*2;i++){
  let start=-width/2
  for(let j=0;start<width/2;j++){
   const end=Math.min(width/2,start+(j===0?1.5+(i%3)*1.24:4))
   if(end-start>.03)
    shape(shell,board,ivory,(start+end)/2,-.1,(i-depth+.5)*.5,end-start-.019,.2,.486).material=(i+j)%3?floorA:floorB
   start=end
  }
 }
 box(shell,ivory,0,2,-depth/2,width,4,.18).material=wall
 for(const side of [-1,1]){
  box(shell,ivory,width/2*side,2,0,.2,4,depth).material=wall
  box(shell,0xac683a,(width/2-.12)*side,.13,0,.091,.26,depth)
  box(shell,0xb66d46,(width/2-.125)*side,1.063,0,.094,.099,depth)
  for(let i=0;i<depth;i++)box(shell,ivory,(width/2-.115)*side,.616,i+.5-depth/2,.062,.788,.07)
 }
 box(shell,0xac683a,0,.13,.138-depth/2,width-.3,.26,.09)
 if(!plan.room)box(shell,ivory,bed.x,.82,bed.z+.56,2.65,.32,2.79).material=quilt
 if(!plan.room)for(const z of [-.615,1.665,1.752])box(shell,ivory,bed.x,.981,bed.z+z,2.604,.022,.044)
 const mat=group(shell,0,0,.62)
 mat.scale.set(width/10,1,depth/8)
 shape(mat,weave,ivory,0,.014,0,2.38,.027,1.8).material=rug
 shape(mat,weave,ivory,0,.03,0,2.195,.01,1.66)
 shape(mat,weave,ivory,0,.038,0,2.14,.01,1.608).material=rug
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12
  box(mat,ivory,1.97*Math.sin(a),.046,1.47*Math.cos(a),.067,.009,.067).rotation.y=a+.785
 }
 // A framed tide clock between the windows, with the minute hand in brass.
 const clock=group(shell,0,2.63,-depth/2)
 oval(clock,0x8f5230,0,0,.17,.676,.676,.119)
 oval(clock,ivory,0,0,.237,.596,.596,.091)
 for(let i=0;i<12;i++){
  const t=i*Math.PI/6
  oval(clock,brass,.502*Math.sin(t),.502*Math.cos(t),.293,i%3?.026:.052)
 }
 box(clock,0x35555b,-.119,.084,.351,.341,.064,.054).rotation.z=-.613
 box(clock,brass,.156,.137,.36,.447,.046,.05).rotation.z=.723
 oval(clock,0x9e5b36,0,0,.41,.078)
 // The floating shelf and its brackets stay inside the bed footprint.
 if(!plan.room)box(shell,0xb47545,bed.x-1.44,1.42,bed.z+.58,.93,.12,1.23)
 if(!plan.room)for(const s of [-1,1])box(shell,0x975633,bed.x-1.66,1.251,bed.z+.58+s*.4,.46,.09,.084).rotation.z=.53
 batch(shell)
 roomShade(room,width,depth)
 sunPatches(room,width,depth)
 const bedside=plan.room?undefined:shelf(room,'bedside',bed.x-1.44,1.48,bed.z+.58)
 const cabinet=plan.room?undefined:shelf(room,'cabinet',dresser.x+.81,1.2,dresser.z+.11)
 return (d:RoomDecor)=>{
  wall.color.setHex(roomOptions.wall[d.wall]![1])
  const plank=roomOptions.floor[d.floor]!
  floorA.color.setHex(plank[1]);floorB.color.setHex(plank[2])
  quilt.color.setHex(roomOptions.quilt[d.quilt]![1])
  rug.color.setHex(roomOptions.rug[d.rug]![1])
  bedside?.(d.bedside);cabinet?.(d.cabinet)
 }
}
