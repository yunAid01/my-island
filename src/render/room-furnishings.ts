import * as T from 'three'
import {roomOptions,type RoomDecor} from '../world/room-decor.ts'
import {batch,box,group,oval,shape} from './toys.ts'
import {carve} from './carvings.ts'

const shade=new T.CylinderGeometry(.23,.39,.44,16)
const pot=new T.CylinderGeometry(.28,.205,.39,16)
const weave=new T.CylinderGeometry(1,1,1,56)
const brass=0xc38037,ivory=0xfff0cf
function shelf(room:T.Scene,name:string,x:number,y:number,z:number){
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

export function roomFurnishings(room:T.Scene){
 const shell=group(room)
 // Own only the mutable finishes. Other rooms and outdoor props share toy materials.
 const paint=()=>new T.MeshStandardMaterial({roughness:.88})
 const wall=paint(),floorA=paint(),floorB=paint(),quilt=paint(),rug=paint()
 for(let i=0;i<16;i++){
  box(shell,ivory,0,-.1,(i-7.5)*.5,10,.2,.492).material=i%2?floorA:floorB
 }
 box(shell,ivory,0,2,-4,10,4,.18).material=wall
 for(const side of [-1,1]){
  box(shell,ivory,5*side,2,0,.2,4,8).material=wall
  box(shell,0xac683a,4.88*side,.13,0,.091,.26,8)
 }
 box(shell,0xac683a,0,.13,-3.862,9.7,.26,.09)
 box(shell,ivory,-3,.82,-1.14,2.65,.32,2.79).material=quilt
 for(const z of [-2.315,-.035,.052])box(shell,ivory,-3,.981,z,2.604,.022,.044)
 shape(shell,weave,ivory,1,.014,.5,2.38,.027,1.8).material=rug
 shape(shell,weave,ivory,1,.03,.5,2.195,.01,1.66)
 shape(shell,weave,ivory,1,.038,.5,2.14,.01,1.608).material=rug
 // A framed tide clock between the windows, with the minute hand in brass.
 oval(shell,0x8f5230,0,2.63,-3.83,.676,.676,.119)
 oval(shell,ivory,0,2.63,-3.763,.596,.596,.091)
 for(let i=0;i<12;i++){
  const t=i*Math.PI/6
  oval(shell,brass,.502*Math.sin(t),2.63+.502*Math.cos(t),-3.707,i%3?.026:.052)
 }
 box(shell,0x35555b,-.119,2.714,-3.649,.341,.064,.054).rotation.z=-.613
 box(shell,brass,.156,2.767,-3.64,.447,.046,.05).rotation.z=.723
 oval(shell,0x9e5b36,0,2.63,-3.59,.078)
 // The floating shelf and its brackets stay inside the bed footprint.
 box(shell,0xb47545,-4.44,1.42,-1.12,.93,.12,1.23)
 for(const s of [-1,1])box(shell,0x975633,-4.66,1.251,-1.12+s*.4,.46,.09,.084).rotation.z=.53
 batch(shell)
 const bedside=shelf(room,'bedside',-4.44,1.48,-1.12)
 const cabinet=shelf(room,'cabinet',3.81,1.2,-2.69)
 return (d:RoomDecor)=>{
  wall.color.setHex(roomOptions.wall[d.wall]![1])
  const plank=roomOptions.floor[d.floor]!
  floorA.color.setHex(plank[1]);floorB.color.setHex(plank[2])
  quilt.color.setHex(roomOptions.quilt[d.quilt]![1])
  rug.color.setHex(roomOptions.rug[d.rug]![1])
  bedside(d.bedside);cabinet(d.cabinet)
 }
}
