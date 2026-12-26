import * as T from 'three'
import {taeSandal,taeShorts,taeSkin} from '../residents/club/taeyoung.ts'
import {homeBoot} from '../residents/visual/home-proportions.ts'

type Mount={original:T.Object3D[],shoe:T.Mesh,thigh:T.Mesh,shin:T.Mesh,oldThigh:T.Material,oldShin:T.Material,shorts:T.Material,skin:T.Material}
const clothes=new WeakMap<T.Object3D,{mounts:Mount[],show:boolean}>()
const fabric=new T.MeshStandardMaterial({color:taeShorts,roughness:.9})
const exposed=new T.MeshStandardMaterial({color:taeSkin,roughness:.92})
// Only mounts on the existing foot/knee rig. Boutique/travel overrides retain
// precedence and cached original materials are restored when switching looks.
export function taeFootwear(root:T.Group,show:boolean){
 let state=clothes.get(root)
 if(!state){
  if(!show)return
  const mounts:Mount[]=[]
  for(const boot of root.getObjectsByProperty('name','stride-boot')){
   const leg=boot.parent!,thigh=leg.getObjectByName('stride-thigh'),shin=leg.getObjectByName('stride-shin')
   if(!(boot instanceof T.Group)||!(thigh instanceof T.Mesh)||!(shin instanceof T.Mesh)||Array.isArray(thigh.material)||Array.isArray(shin.material))continue
   const original=boot.children.filter(p=>p.name!=='boutique-boot'&&p.name!=='travel-boot')
   const shoe=taeSandal(boot,'tae-player-sandal');shoe.geometry.computeBoundingBox()
   const b=shoe.geometry.boundingBox!.getSize(new T.Vector3());shoe.scale.set(homeBoot.width/b.x,homeBoot.height/b.y,homeBoot.depth/b.z)
   mounts.push({original,shoe,thigh,shin,oldThigh:thigh.material,oldShin:shin.material,shorts:fabric,skin:exposed})
  }
  state={mounts,show:false};clothes.set(root,state)
 }
 if(state.show===show)return
 state.show=show
 for(const m of state.mounts){
  for(const p of m.original)p.visible=!show
  m.shoe.visible=show;m.thigh.material=show?m.shorts:m.oldThigh;m.shin.material=show?m.skin:m.oldShin
 }
}
