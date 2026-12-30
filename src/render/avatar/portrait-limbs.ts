import * as T from 'three'
import {bareArm} from '../parts/soft-body.ts'
import {taeSandal,taeShorts,taeSkin} from '../residents/club/taeyoung.ts'
import {sister} from '../../world/residents/sister/day.ts'
import {jinjuShoe} from '../residents/sister/shoes.ts'
import {flat,trainer} from '../residents/visual/portrait-shoes.ts'
import {homeBoot} from '../residents/visual/home-proportions.ts'

const dye=(color:number)=>new T.MeshStandardMaterial({color,roughness:.91})
const yellow=dye(sister.bottom),summerSkin=dye(taeSkin)
const sets={
 beomjin:{fit:trainer,name:'beomjin-trainer',upper:dye(0x005a2b),lower:summerSkin},
 seoyoung:{fit:flat,name:'seoyoung-flat',upper:dye(0xffe6c7),lower:dye(0xfff6df)},
 taeyoung:{fit:taeSandal,name:'tae-player-sandal',upper:dye(taeShorts),lower:summerSkin},
 jinju:{fit:jinjuShoe,name:'jinju-player-shoe',upper:yellow,lower:yellow}
}

const handTones={taeyoung:sets.taeyoung.lower,beomjin:sets.beomjin.lower}
function fingers(root:T.Group){
 const hands:{mesh:T.Mesh,original:T.Material|T.Material[]}[]=[]
 root.getObjectByName('portrait-body')?.traverse(mesh=>{
  if(mesh instanceof T.Mesh&&mesh.geometry.name.startsWith('player-hand-'))hands.push({mesh,original:mesh.material})
 })
 return hands
}
const palms=new WeakMap<T.Group,{hands:ReturnType<typeof fingers>,tone?:T.Material}>()
// Clothes may cover a sleeve or boot while the hands still show. Never dye
// the cached shared mitt material on another player's rig.
export function portraitHands(root:T.Group,key?:string){
 const tone=key==='taeyoung'||key==='beomjin'?handTones[key]:undefined
 let old=palms.get(root)
 if(!old){
  if(!tone)return
  old={hands:fingers(root)};palms.set(root,old)
 }
 if(tone===old.tone)return
 for(const {mesh,original} of old.hands)mesh.material=tone??original
 old.tone=tone
}
type Style=keyof typeof sets
function mounts(root:T.Object3D){
 return root.getObjectsByProperty('name','stride-boot').flatMap(boot=>{
  const leg=boot.parent!,thigh=leg.getObjectByName('stride-thigh'),shin=leg.getObjectByName('stride-shin')
  if(!(boot instanceof T.Group)||!(thigh instanceof T.Mesh)||!(shin instanceof T.Mesh))return []
  const original=boot.children.filter(p=>p.name!=='boutique-boot'&&p.name!=='travel-boot')
  const shoes=new Map<Style,T.Mesh>()
  return [{boot,original,shoes,thigh,shin,oldThigh:thigh.material,oldShin:shin.material}]
 })
}
function shortSleeves(root:T.Object3D){
 return root.getObjectsByProperty('name','portrait-cuff').flatMap(cuff=>{
  const arm=cuff.parent?.children.find(m=>m instanceof T.Mesh&&m.material.userData?.animatedSleeve)
  return arm instanceof T.Mesh?[{cuff,arm,knit:arm.material}]:[]
 })
}
const clothes=new WeakMap<T.Object3D,{mounts:ReturnType<typeof mounts>,sleeves:ReturnType<typeof shortSleeves>,active:Style|undefined}>()
// A shared mount keeps the original shoe and leg materials through a direct
// switch from sandals to loafers. Build each shoe only the first time it is worn.
export function portraitLimbs(root:T.Object3D,key?:string){
 const style=key&&Object.hasOwn(sets,key)?key as Style:undefined
 let state=clothes.get(root)
 if(!state){
  if(!style)return
  state={mounts:mounts(root),sleeves:shortSleeves(root),active:undefined};clothes.set(root,state)
 }
 if(state.active===style)return
 for(const {cuff,arm,knit} of state.sleeves){
  const bare=style==='beomjin'
  cuff.visible=!style
  arm.material=bare?summerSkin:knit;bareArm(arm,bare)
 }
 for(const m of state.mounts){
  if(state.active)m.shoes.get(state.active)!.visible=false
  for(const p of m.original)p.visible=!style
  if(!style){m.thigh.material=m.oldThigh;m.shin.material=m.oldShin;continue}
  const set=sets[style]
  let shoe=m.shoes.get(style)
  if(!shoe){
   shoe=set.fit(m.boot,set.name);shoe.geometry.computeBoundingBox()
   const b=shoe.geometry.boundingBox!.getSize(new T.Vector3())
   shoe.scale.set(homeBoot.width/b.x,homeBoot.height/b.y,homeBoot.depth/b.z)
   m.shoes.set(style,shoe)
  }
  shoe.visible=true;m.thigh.material=set.upper;m.shin.material=set.lower
 }
 state.active=style
}
