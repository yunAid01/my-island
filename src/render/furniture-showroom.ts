import * as T from 'three'
import {furnitureModel} from './furniture.ts'
import {cottageFloorMaterial} from './cottage-floor.ts'
import {indoorShopKeeper} from './shop-crew.ts'
import {box,batch,group} from './toys.ts'
import {furnishings} from '../world/furniture.ts'
import {showroomDisplay,showroomSlots} from '../world/furniture-showroom.ts'
import {furnitureShopDay} from '../world/furniture-recommendations.ts'

const oak=0xa36c47,cream=0xffedcc,green=0x38816f,trim=0x754b34,brass=0xe5c071

// The same physical merchandise IDs and models as the home furniture ledger.
// A showroom caches at most one model per SKU, and only six are drawn at once.
export function furnitureShowroom(){
 const scene=new T.Scene()
 scene.background=new T.Color(0xe6dcc7)
 const light=new T.DirectionalLight(0xffecd7,2.4)
 light.position.set(3,8,6)
 scene.add(light,new T.HemisphereLight(0xfff9e8,0x97a9aa,1.7))
 const base=group(scene)
 box(base,oak,0,-.15,0,9.25,.3,9.0)
 box(base,cream,0,1.5,-4.41,9.25,3,.18)
 box(base,green,0,.40,-4.27,9.08,.8,.12)
 box(base,trim,0,.84,-4.23,9.12,.12,.16)
 box(base,oak,0,3.02,-4.21,9.2,.16,.26)
 for(const s of [-1,1]){
  box(base,cream,s*4.49,.61,0,.16,1.22,8.85)
  box(base,green,s*4.38,.39,0,.1,.75,8.7)
  box(base,trim,s*4.37,1.25,0,.16,.12,8.85)
  const window=group(base,s*2.66,1.92,-4.29)
  box(window,oak,0,0,0,2.22,1.35,.13)
  box(window,0x9ac9ce,0,0,.08,2.03,1.17,.045)
  box(window,cream,0,0,.12,.07,1.19,.045)
  box(window,cream,0,0,.12,2.03,.07,.045)
  // Recessed ledge and soft fabric panels.
  box(window,oak,0,-.72,.18,2.38,.13,.28)
  for(const n of [-1,1])box(window,0xdbb890,n*1.07,0,.13,.24,1.31,.095)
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
 }
 box(base,green,0,.025,3.17,2.55,.055,1.02)
 for(const i of [-1,1])box(base,cream,0,.06,3.17+i*.37,2.38,.012,.04)
 batch(base)
 const floor=new T.Mesh(new T.PlaneGeometry(9.08,8.85),cottageFloorMaterial())
 floor.rotation.x=-Math.PI/2;floor.position.y=.009;floor.receiveShadow=true;scene.add(floor)
 const host=indoorShopKeeper(scene,'furniture');host.position.set(0,.11,-4.01)
 const board=document.createElement('canvas');board.width=256;board.height=96
 const letters=board.getContext('2d')!
 letters.fillStyle='#79553d';letters.fillRect(0,0,256,96)
 letters.fillStyle='#fff3d5';letters.fillRect(5,5,246,86)
 letters.fillStyle='#4b634d';letters.font='bold 35px sans-serif';letters.textAlign='center';letters.textBaseline='middle'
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
 let display:number[]=[],day=NaN
 function refresh(now=Date.now()){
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
   g.fillStyle='#fff4d8';g.fillRect(4,4,248,88)
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#513522'
   g.font='bold 25px sans-serif';g.fillText(item.name,128,33,235)
   g.font='bold 20px sans-serif';g.fillStyle='#317965';g.fillText(item.price+'마일',128,69)
   tag.map.needsUpdate=true
  })
 }
 function select(slot=-1){tags.forEach((tag,i)=>{tag.border.visible=i===slot})}
 refresh()
 return {scene,host,refresh,select,display:()=>display}
}
