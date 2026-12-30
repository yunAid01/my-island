import {islandNow} from '../../island-time.ts'
import * as T from 'three'
import {furnitureModel} from './furniture.ts'
import {cottageFloorMaterial} from '../residents/home/cottage-floor.ts'
import {indoorShopKeeper} from '../people/shop-crew.ts'
import {box,batch,group,shape} from '../pets/toys.ts'
import {showroomLook,showroomRunner,showroomShadows,showroomWindow,showroomWindowLight} from '../homes/showroom-art.ts'
import {furnishings} from '../../world/furniture/furniture.ts'
import {showroomDisplay,showroomSlots} from '../../world/furniture/furniture-showroom.ts'
import {furnitureShopDay} from '../../world/furniture/furniture-recommendations.ts'
const oak=0xa36c47,cream=0xffedcc,green=0x38816f,trim=0x754b34,brass=0xe5c071
const flat=new T.BoxGeometry()

// The same physical merchandise IDs and models as the home furniture ledger.
// A showroom caches at most one model per SKU, and only six are drawn at once.
export function furnitureShowroom(){
 const scene=new T.Scene()
 scene.background=new T.Color(0xd9ded0)
 const light=new T.DirectionalLight(0xffecd7,2.4)
 light.position.set(3,8,6)
 const fill=new T.HemisphereLight(0xfff9e8,0x97a9aa,1.55)
 const shade=showroomShadows(),windowLight=showroomWindowLight()
 scene.add(light,fill,shade,showroomRunner(),...windowLight.meshes)
 const plinthShade=new T.InstancedMesh(new T.PlaneGeometry(2.51,2.42),shade.material,showroomSlots.length)
 const stamp=new T.Object3D()
 showroomSlots.forEach((slot,i)=>{
  stamp.position.set(slot.x+.035,.011,slot.z+.09);stamp.rotation.x=-Math.PI/2;stamp.updateMatrix();plinthShade.setMatrixAt(i,stamp.matrix)
 })
 plinthShade.name='showroom-grounded-plinths';scene.add(plinthShade)
 const base=group(scene)
 const fine:ReturnType<typeof shape>[]=[]
 const detail=(p:T.Object3D,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>{
  const mesh=shape(p,flat,c,x,y,z,w,h,d);fine.push(mesh)
 }
 box(base,oak,0,-.15,0,9.25,.3,9.0)
 box(base,cream,0,1.5,-4.41,9.25,3,.18)
 box(base,green,0,.40,-4.27,9.08,.8,.12)
 box(base,trim,0,.84,-4.23,9.12,.12,.16)
 box(base,oak,0,3.02,-4.21,9.2,.16,.26)
 detail(base,0xc99a6a,0,2.91,-4.12,9.05,.07,.10)
 for(let i=-4;i<=4;i++){
  detail(base,0x4d8e79,i*.97,.40,-4.19,.81,.56,.032)
  detail(base,0x286352,i*.97,.11,-4.16,.83,.046,.04)
 }
 const windows:ReturnType<typeof showroomWindow>[]=[]
 for(const s of [-1,1]){
  box(base,cream,s*4.49,.61,0,.16,1.22,8.85)
  box(base,green,s*4.38,.39,0,.1,.75,8.7)
  box(base,trim,s*4.37,1.25,0,.16,.12,8.85)
  for(let i=-3;i<=3;i++){
   detail(base,0x4e8c76,s*4.305,.38,i*1.16,.045,.49,1.02)
   detail(base,0x285e4e,s*4.27,.14,i*1.16,.03,.055,1.03)
  }
  const window=group(base,s*2.66,1.92,-4.29)
  box(window,oak,0,0,0,2.22,1.35,.13)
  const view=showroomWindow(s,islandNow())
  windows.push(view)
  // Separate from the batched trim because the scene outside changes with time.
  const pane=new T.Mesh(new T.PlaneGeometry(2.03,1.17),new T.MeshBasicMaterial({map:view.map}))
  pane.name='showroom-window-view';pane.position.set(s*2.66,1.92,-4.29+.09);scene.add(pane)
  box(window,cream,0,0,.12,.07,1.19,.045)
  box(window,cream,0,0,.12,2.03,.07,.045)
  // Recessed ledge and soft fabric panels.
  box(window,oak,0,-.72,.18,2.38,.13,.28)
  box(window,trim,0,.76,.17,2.60,.065,.074)
  for(const n of [-1,1]){
   for(let k=0;k<4;k++)detail(window,k%2?0x9bb89f:0xc8d4b7,n*(.98+k*.065),.025,.17+(k%2)*.025,.076,1.34-k*.021,.105)
   detail(window,brass,n*1.08,-.15,.24,.26,.055,.045)
   box(window,oak,n*1.29,.76,.17,.115,.11,.11)
  }
 }
 // A counter at waist height leaves the clerk's full face visible.
 box(base,green,0,.46,-3.57,2.38,.83,.70)
 box(base,oak,0,.91,-3.57,2.53,.13,.83)
 box(base,trim,0,.19,-3.18,2.23,.09,.07)
 for(let i=-2;i<=2;i++)box(base,0x509684,i*.44,.45,-3.18,.40,.57,.04)
 box(base,brass,-.75,1.06,-3.5,.40,.20,.31)
 box(base,0x5c4e3a,-.75,1.17,-3.35,.32,.08,.05)
 box(base,0xeed9ac,.62,.99,-3.53,.38,.035,.29)
 box(base,oak,0,.055,-4.09,1.60,.11,.48)
 for(const s of [-1,1]){
  box(base,brass,s*.83,2.67,-4.16,.07,.28,.07)
  box(base,0xf0d799,s*.83,2.47,-4.13,.23,.23,.16)
 }
 for(const s of showroomSlots){
  box(base,oak,s.x,.12,s.z,2.07,.24,1.98)
  box(base,cream,s.x,.25,s.z,1.92,.055,1.84)
  box(base,brass,s.x,.12,s.z+.993,1.84,.055,.025)
  detail(base,trim,s.x,.055,s.z+.996,1.91,.05,.031)
  for(const side of [-1,1]){
   detail(base,0xc9a472,s.x+side*.936,.218,s.z,.044,.055,1.86)
   detail(base,0x8d613e,s.x+side*.945,.115,s.z,.038,.042,1.85)
  }
 }
 box(base,green,0,.025,3.17,2.55,.055,1.02)
 for(const i of [-1,1])box(base,cream,0,.06,3.17+i*.37,2.38,.012,.04)
 // Small trim pieces share a single geometry AND material. Per-instance color
 // preserves the original palette without a draw call for every wood shade.
 base.updateWorldMatrix(true,true)
 const toBase=base.matrixWorld.clone().invert()
 const mouldings=new T.InstancedMesh(flat,new T.MeshStandardMaterial({color:0xffffff,roughness:.83}),fine.length)
 fine.forEach((mesh,i)=>{
  mouldings.setMatrixAt(i,mesh.matrixWorld.clone().premultiply(toBase))
  mouldings.setColorAt(i,mesh.material.color)
  mesh.removeFromParent()
 })
 mouldings.name='showroom-batched-fine-trim';mouldings.castShadow=mouldings.receiveShadow=true
 batch(base);base.add(mouldings)
 const floor=new T.Mesh(new T.PlaneGeometry(9.08,8.85),cottageFloorMaterial())
 floor.rotation.x=-Math.PI/2;floor.position.y=.009;floor.receiveShadow=true;scene.add(floor)
 const host=indoorShopKeeper(scene,'furniture');host.position.set(0,.11,-4.01)
 const board=document.createElement('canvas');board.width=256;board.height=96
 const letters=board.getContext('2d')!
 letters.fillStyle='#79553d';letters.fillRect(0,0,256,96)
 letters.fillStyle='#fff3d5';letters.fillRect(5,5,246,86)
 letters.fillStyle='#4b634d';letters.font='bold 35px Jua,sans-serif';letters.textAlign='center';letters.textBaseline='middle'
 letters.fillText('나뭇결 가구점',128,50,238)
 const boardMap=new T.CanvasTexture(board);boardMap.colorSpace=T.SRGBColorSpace
 const plaque=new T.Mesh(new T.PlaneGeometry(1.84,.53),new T.MeshBasicMaterial({map:boardMap}))
 plaque.position.set(0,2.61,-4.16);scene.add(plaque)
 const models=new Map<number,T.Group>(),merch=group(scene)
 const tags=showroomSlots.map(s=>{
  const c=document.createElement('canvas');c.width=256;c.height=96
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const tag=new T.Mesh(new T.PlaneGeometry(1.6,.55),new T.MeshBasicMaterial({map}))
  tag.position.set(s.x,.48,s.z+1.01);tag.rotation.x=-.18;scene.add(tag)
  const border=new T.Mesh(new T.RingGeometry(.93,1.0,48),new T.MeshBasicMaterial({color:0xf3c85f,side:T.DoubleSide}))
  border.rotation.x=-Math.PI/2;border.position.set(s.x,.284,s.z);border.scale.set(.94,.91,1);border.visible=false;scene.add(border)
  return {c,map,border}
 })
 let display:number[]=[],day=NaN,lighting=''
 function refresh(now=islandNow()){
  const look=showroomLook(now),key=look.phase+String(look.winter)
  if(lighting!==key){
   lighting=key;windows.forEach(w=>w.update(now))
   const dark=look.phase==='night',dusk=look.phase==='dusk'
   light.color.setHex(dark?0xffddb4:dusk?0xffe4be:0xfff1d7)
   light.intensity=dark?1.85:dusk?2.35:2.45
   fill.intensity=dark?1.24:1.55
   windowLight.setNight(dark)
  }
  const next=furnitureShopDay(now)
  if(day===next)return
  day=next;display=showroomDisplay(now)
  for(const model of models.values())model.visible=false
  display.forEach((id,i)=>{
   const slot=showroomSlots[i]!,item=furnishings[id]!,tag=tags[i]!
   let model=models.get(id)
   if(!model){model=furnitureModel(merch,id);models.set(id,model)}
   model.visible=true
   // Preserve proportions; the biggest render samples fit the same pedestal.
   model.scale.setScalar(Math.min(.82,1.76/Math.max(item.w,item.d)))
   model.position.set(slot.x,.28,slot.z)
   model.rotation.y=slot.x<0?.12:-.12
   const g=tag.c.getContext('2d')!
   g.fillStyle='#654531';g.fillRect(0,0,256,96)
   g.fillStyle='#f2e2b6';g.fillRect(4,4,248,88)
   g.fillStyle='#fff7e3';g.fillRect(8,7,240,82)
   g.fillStyle='#c39b61';for(const x of [12,241])for(const y of [12,81])g.fillRect(x,y,3,3)
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#513522'
   g.font='bold 25px Jua,sans-serif';g.fillText(item.name,128,33,235)
   g.font='bold 20px Jua,sans-serif';g.fillStyle='#317965';g.fillText(item.price+'마일',128,69)
   tag.map.needsUpdate=true
  })
 }
 function select(slot=-1){tags.forEach((tag,i)=>{tag.border.visible=i===slot})}
 refresh()
 return {scene,host,refresh,select,display:()=>display}
}
