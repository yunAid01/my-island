import {fitOutfit} from './outfit-framing.ts'
import {previewRunningGear} from '../people/running-gear-pilot.ts'
import {drawnReady,drawnHere} from '../avatar/arrive.ts'
import {applyAvatar} from '../people/player-avatar.ts'
import * as T from 'three'
import type {Profile} from '../online/profile.ts'
import {islandStorage,seatRole} from '../online/island-storage.ts'
import {clothes,wardrobe,changeClothes,chooseHat,type Wardrobe} from '../../world/wardrobe/player-clothes.ts'
import {designerOf,hatless,soloHat} from '../../world/wardrobe/designer-clothes.ts'
import {designerLogoReady} from '../player-clothes/designer/logo.ts'
import {productPicture} from '../player-clothes/designer/picture.ts'
import {seasons,type SeasonOutfit} from '../../world/wardrobe/season-clothes.ts'
import {type Settlement} from '../../world/land/settlement.ts'
import {friend} from '../people/friends.ts'
import {guestStyle} from '../people/guest-style.ts'
import {dressPlayer,outfitSample} from '../player-clothes.ts'
import {tailored} from './tailoring.ts'
import {daylight,contactShade} from '../sky/daylight.ts'
import {previewStage} from '../draw/preview-stage.ts'

export function tailorBook(profile:Profile|null,home:Settlement,save:()=>void){
 const key=(i:number)=>'kkuik.wardrobe.v1.'+i
 const local=new Map<number,Wardrobe>()
 const empty=wardrobe()
 function read(owner:number,refresh=false){
  if(profile)return profile.state.role===owner?profile.state.wardrobe??empty:empty
  let rack=local.get(owner)
  if(!rack||refresh){
   try{rack=wardrobe(JSON.parse(islandStorage.getItem(key(owner))??'null'))}
   catch{rack??=wardrobe()}
   local.set(owner,rack)
  }
  return rack
 }
 function apply(owner:number,index:number,hatOnly=false){
  if(profile&&(profile.state.role!==owner||profile.locked()))return 'locked'
  const next=wardrobe(read(owner,true))
  if(index===(hatOnly?next.hat??next.wearing:soloHat(clothes[index])?next.hat:next.wearing))return 'same'
  const stock={...home,stock:[...home.stock]}
  if(!(hatOnly?chooseHat(next,index):changeClothes(stock,next,index)))return 'short'
  if(profile)profile.state.wardrobe=next
  else{
   try{islandStorage.setItem(key(owner),JSON.stringify(next))}
   catch{return 'storage'}
   local.set(owner,next)
  }
  home.miles=stock.miles
  if(stock.mine)home.mine=stock.mine
  home.wood=stock.wood
  home.stock=stock.stock
  save()
  return 'saved'
 }
 return {read,apply}
}

// The fitting mirror has its own model and camera. It never dresses the live
// player during a preview and draws only when the selection or angle changes.
export function mirror(host:HTMLElement){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.47,1.47,1.47,-1.47,.05,16)
 daylight(scene,256)
 camera.position.set(0,2.05,6)
 camera.lookAt(0,1.17,0)
 const models=new Map<number,ReturnType<typeof friend>>()
 let player:ReturnType<typeof friend>,running=0,revision=0
 const stage=previewStage(520,520,{get:()=>player.root.rotation.y,set:turn})
 function turn(yaw:number){
  player.root.rotation.y=yaw
  fitOutfit(player.root,camera)
  stage.render(scene,camera)
 }
 function show(owner:number,index:number,avatar?:string,hat?:number,gear=false){
  stage.mount(host)
  const role=seatRole(owner)
  if(player)player.root.visible=false
  let next=models.get(role)
  if(!next){
   next=friend(scene,owner===1)
   if(role===2||role===3)guestStyle(next.root,role)
   contactShade(next.root,1.43)()
   models.set(role,next)
  }
  player=next
  player.root.visible=true
  applyAvatar(player.root,avatar)
  dressPlayer(player.root,index,hat)
  player.animate(.45,0,false)
  previewRunningGear(player.root,gear)
  turn(-.14)
  const current=++revision
  if(!drawnHere())void drawnReady.then(()=>{if(drawnHere()&&revision===current&&host.checkVisibility()){applyAvatar(player.root,avatar);player.animate(.45,0,false);turn(player.root.rotation.y)}})
  if(designerOf(clothes[index])?.designer==='runner')void designerLogoReady().then(ready=>{if(ready&&revision===current&&host.checkVisibility())stage.render(scene,camera)})
  // A dress that moves by itself keeps the mirror running while it is shown.
  cancelAnimationFrame(running)
  const live=()=>{if(!host.checkVisibility())return;stage.render(scene,camera);running=requestAnimationFrame(live)}
  if(clothes[index]?.ruby)running=requestAnimationFrame(live)
 }
 return {show,rotate:()=>turn(player.root.rotation.y+Math.PI/2)}
}

// Six everyday sets, then the older seasonal sets beside the new collections.
export function rackOf(i:number){
 if(designerOf(clothes[i]))return 6
 if(i<6)return 0
 if(i<18)return 1+Math.floor((i-6)/3)
 return 1+(clothes[i] as SeasonOutfit).season
}
export const gradeOf=(i:number)=>designerOf(clothes[i])?0:i<18?(i<6?0:1):(clothes[i] as SeasonOutfit).grade
export const rackNames=['기본',...seasons,'루비','꾸익디자이너','먼 섬'] as const
export const racks=rackNames.map((_,r)=>clothes.map((_,i)=>i).filter(i=>rackOf(i)===r).sort((a,b)=>gradeOf(a)-gradeOf(b)||a-b))
export const rackItems=(rack:number)=>racks[rack]!

// Small pictures of the real garments, sewn one or two a frame as they are needed.
export function samples(){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.34,1.34,1.42,-1.26,.05,16),form=new T.Group()
 daylight(scene,256)
 camera.position.set(0,2.3,6);camera.lookAt(0,1.2,0)
 scene.add(form);form.rotation.y=-.38
 tailored(form,'cheeks',0xf4e3c8,0,1.39,0,.97,.97,.97)
 const crown=tailored(form,'cap',0xf4e3c8,0,1.93,-.04,1.6,.5,1.44)
 const stage=previewStage(192,192),done=new Map<number,HTMLCanvasElement>()
 let queue:[number,HTMLElement][]=[],frame=0,logoPending=false,logoSettled=false
 function sew(){
  frame=0
  const from=performance.now()
  while(queue.length&&performance.now()-from<9){
   const [i,host]=queue.shift()!
   if(!host.closest('dialog[open],[aria-modal]'))continue
   if(designerOf(clothes[i])?.pictured){void productPicture(clothes[i]!.id,host);continue}
   if(designerOf(clothes[i])?.designer==='runner'&&!logoSettled){
    queue.push([i,host])
    if(!logoPending){logoPending=true;void designerLogoReady().then(()=>{logoSettled=true;logoPending=false;if(!frame&&queue.length)frame=requestAnimationFrame(sew)})}
    break
   }
   let picture=done.get(i)
   if(!picture){
    const sample=outfitSample(i),band=(clothes[i] as SeasonOutfit).hat?.startsWith('tiara')
    crown.scale.set(band?1.3:1.6,.5,band?1.18:1.44);crown.visible=!hatless(clothes[i])
    form.add(...sample.pieces)
    try{fitOutfit(form,camera);stage.render(scene,camera);done.set(i,picture=stage.snapshot(144))}
    catch{queue=[];return}
    finally{form.remove(...sample.pieces);sample.dispose()}
   }
   host.replaceChildren(picture)
  }
  if(queue.length&&!logoPending)frame=requestAnimationFrame(sew)
 }
 return (list:[number,HTMLElement][])=>{queue=list.filter(([,host])=>!host.firstChild);if(!frame&&queue.length)frame=requestAnimationFrame(sew)}
}

