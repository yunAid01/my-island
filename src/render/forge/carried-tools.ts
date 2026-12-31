import type {IslandId} from '../../world/land/islands.ts'
import {rareModel} from './rare-model.ts'
import {fits} from '../../world/forge/rare-weapons.ts'
import {atelierMesh} from '../atelier/atelier.ts'
import {restingRod} from '../fishing/gear/rod-blank.ts'
import {baitModel,floatModel,fullRod,lineLooks} from '../fishing/gear/fishing-gear-look.ts'
import {readGear,starterGear,type Gear} from '../../world/fishing/gear/fishing-gear.ts'
import * as T from 'three'
import {group,shape} from '../pets/toys.ts'
import {handTools} from '../people/labor.ts'
import {isTackle,isWeapon,type Tool} from '../../world/forge/equipment.ts'
import {inHand} from './mine-gear.ts'
import {netModel} from '../fishing/gear/net-models.ts'
import {carryAcross} from '../people/two-hands.ts'
import {fight} from '../combat/load.ts'

const pipe=new T.CylinderGeometry(1,1,1,10)
// The rod in your hand is the one you equipped: its handle, reel, line, float
// and bait, with the hook swinging free under the tip.
function fishingRod(gear:Gear){
 const rod=new T.Group(),rest=restingRod(1.76)
 const blank=fullRod(rod,gear,rest),look=lineLooks[gear.line]!
 const line=group(rod)
 line.position.copy(rest[8]!)
 shape(line,pipe,look.colors[0]!,0,-.24,0,.006*look.width,.48,.006*look.width)
 shape(line,pipe,look.colors.at(-1)!,0,-.68,0,.004*look.width,.16,.004*look.width)
 const float=floatModel(gear.float),bait=baitModel(gear.bait)
 float.position.y=-.56;float.scale.setScalar(.52);bait.position.y=-.83;bait.scale.setScalar(.72)
 line.add(float,bait)
 function dispose(){blank.mesh.geometry.dispose();blank.mesh.material.dispose();blank.eyes.material.dispose();blank.eyes.dispose();rod.removeFromParent()}
 return {rod,line,dispose}
}
function rack(grip:T.Group){
 const {chop:axe,build:hammer,dig:shovel,water:can}=handTools(grip)
 const pole=fishingRod(starterGear),net=netModel('scoop'),bugnet=netModel('bug')
 net.net.position.z=-.3
 grip.add(pole.rod,net.net,bugnet.net)
 const sword=atelierMesh('sword'),spear=atelierMesh('spear')
 grip.add(sword,spear)
 const models={rod:pole.rod,net:net.net,bugnet:bugnet.net,shovel,hammer,axe,can,sword,spear}
 let worn='',held=pole
 // Changing gear swaps the whole rod; it is rebuilt only then.
 function equip(code=''){
  if(code===worn)return
  worn=code;const gear=readGear(code),shown=held.rod.visible
  held.dispose();held=fishingRod(gear);held.rod.visible=shown;grip.add(held.rod);models.rod=held.rod;net.tint(gear.net);bugnet.tint(gear.net)
 }
 return {models,equip,line:()=>held.line}
}

export function carriedTools(right:T.Group,left?:T.Group){
 // This frame follows the same mitten point as the work animation.
 const grip=group(right,0,-.291,0)
 grip.name='held-tool'
 grip.visible=false
 let kit:ReturnType<typeof rack>|undefined
 const angles=new T.Euler(0,0,0,'YXZ'),orientation=new T.Quaternion()
 function hide(){grip.visible=false}
 const rare=new Map<string,T.Group>()
 function update(tool:Tool,t:number,swing:number,relic?:IslandId,gear?:string,rank=1,waving=false){
  if(!tool){hide();return}
  kit??=rack(grip)
  if(isTackle(tool))kit.equip(gear)
  const id=fits(relic,tool)?relic:undefined
  const key=id?id+':'+rank:tool==='pick'?'pick:'+rank:undefined
  // The pickaxe in hand is the one chosen at the shop, the wooden one to begin with.
  if(tool==='pick'&&!rare.has(key!)){const pick=inHand(rank-1);rare.set(key!,pick);grip.add(pick)}
  if(grip.userData.tool!==tool||grip.userData.relic!==key){
   if(isWeapon(tool))fight()
   grip.userData.relic=key
   if(id&&key&&!rare.has(key)){
    const blade=rareModel(id,rank)
    // Only the currently equipped model and legacy rack need to be retained.
    for(const [old,model] of rare)if(old.startsWith(id+':')){model.removeFromParent();rare.delete(old)}
    rare.set(key,blade)
    grip.add(blade)
   }
   const display=key?rare.get(key):kit.models[tool as Exclude<Tool,''|'pick'>]
   grip.userData.tool=tool
   for(const child of grip.children)child.visible=child===display
  }
  grip.visible=true
  if(tool==='net'){carryAcross([right,left],grip,t,swing,waving);return}
  const can=tool==='can',long=tool==='rod'||tool==='bugnet'
  const breath=.024*Math.sin(3*t)
  right.rotation.x=-1.13-.18*swing+breath
  right.rotation.z=can?-.82:tool==='spear'?-.91:tool==='sword'?-.78:-.58
  // Keep the bucket upright as the arm swings. Longer tools point diagonally
  // outward, clearing the face while the other arm waves.
  const tilt=tool==='spear'?-.55:tool==='sword'?-.61:can?-.047:long?-.89:tool==='shovel'?-.71:-.54
  angles.set(tilt-(can?.032:.092)*swing+breath,can?-.18:long?-.67:tool==='sword'?-.44:tool==='spear'?-.33:-.51,tool==='shovel'?.63:0)
  orientation.setFromEuler(angles)
  grip.quaternion.copy(right.quaternion).invert().multiply(orientation)
  if(tool==='rod'){
   angles.set(.12*swing+.04*Math.cos(t*3),0,.07*Math.sin(t*2.6))
   kit.line().quaternion.copy(orientation).invert().multiply(orientation.setFromEuler(angles))
  }
 }
 return {grip,hide,update}
}
