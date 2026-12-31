import { offer } from '../hud/key-label.ts'
import {islandNow} from '../../island-time.ts'
import {exitRunner} from '../draw/exit-runner.ts'
import {tunnelCamera} from '../harbor-town/aquarium-reveal.ts'
import * as T from 'three'
import {advanceSnack,type Snack,type SnackKind} from '../../world/plaza/snack.ts'
import {atDoor,entrance,interior,interiorClear,isOwnRoom,nearestStand,shopRoom,stepInterior,type InteriorKey,type LateRoom,type Stand} from '../../world/shops/shop-interiors.ts'
import {ownRooms,wingDoor} from '../../world/halls/own-rooms.ts'
import {isTown} from '../../world/plaza/new-town.ts'
import type {IndoorView} from '../people/roommates.ts'
import {shopScene,type ShopScene,type ShopStock} from './shop-goods.ts'

// One doorway for every shop. The shop decides what a stand sells; this module
// owns coming in, walking about, what is within reach, and going out again.
export type ShopDesk=Record<InteriorKey,(item:string)=>string|void>
export type TownScenes=(key:LateRoom)=>ShopScene|undefined
export type WalkInShops=ReturnType<typeof walkInShops>
const css=`#game.shop-open .roomPlay{display:none}
#shopExit{position:absolute;top:max(12px,env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left));z-index:12;background:#1f7d69;color:#fffaea;border-radius:22px}
#shopHint{position:absolute;top:max(16px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);max-width:48vw;text-align:center;word-break:keep-all;background:#fffaea;color:#5f4636;padding:10px 16px;border-radius:20px;font-weight:700;z-index:11;pointer-events:none;box-shadow:0 4px 0 #0002}
#shopExit[hidden],#shopHint[hidden]{display:none}
@media(max-width:550px){#shopHint{bottom:auto;top:66px;max-width:86vw;width:max-content}}`
// Beside the inner door of a public hall, where one's own hall lets you out again.
const wingExit={x:wingDoor.x-1.05,z:wingDoor.z,yaw:-Math.PI/2}
const talking=()=>!!document.querySelector('dialog[open]')
export function walkInShops(outsideScene:T.Scene,reset:()=>void,desk:ShopDesk,stock:ShopStock,later:TownScenes=()=>undefined){
 const scenes=new Map<InteriorKey,ShopScene>(),camera=new T.PerspectiveCamera(38,1,.1,80)
 const outside=new T.Vector3(),aim=new T.Vector3()
 let yaw=0,key:InteriorKey|undefined,actor:T.Group|undefined,snack:Snack|undefined,near:Stand|undefined,leaving=false,said='',saidUntil=0,clock=0,lit=-1
 const hud=document.getElementById('game')!,useButton=document.getElementById('use')!
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 const exitButton=document.createElement('button');exitButton.id='shopExit';exitButton.textContent='매장 나가기';exitButton.hidden=true
 const hint=document.createElement('output');hint.id='shopHint';hint.hidden=true
 hud.append(exitButton,hint)
 // Mining is the one thing in a room that is done with a tool.
 const atVein=()=>!leaving&&!!near?.id.startsWith('vein')
 function prompts(){
  if(!actor||!key)return
  const room=interior(key),p=actor.position
  leaving=atDoor(key,p.x,p.z)&&!scenes.get(key)?.holding?.()
  near=leaving?undefined:nearestStand(key,p.x,p.z,islandNow())
  const floor=!leaving&&near?.id!=='keeper'?scenes.get(key)?.floorPrompt?.({x:p.x,z:p.z,yaw:actor.rotation.y}):undefined
  offer(useButton,snack?'':leaving?'밖으로 나가기':floor??near?.label,atVein())
  const text=clock<saidUntil?said:near&&near.id!=='keeper'&&near.cost?room.name+' · '+near.cost.toLocaleString('ko')+'마일':
   key==='mine'?near?'가만히 서 있으면 끝까지 캐.':room.name+' · 반짝이는 바위를 찾아봐':key==='harbour'?room.name+' · 탈 배를 골라 봐':key==='sauna'?room.name+' · 뜨끈한 방에 앉아 봐':isOwnRoom(key)?scenes.get(key)?.title?.()??room.name:near?'어서 와! 천천히 둘러봐.':room.name+' · 물건 앞으로 가 봐'
  if(hint.textContent!==text)hint.textContent=text
 }
 function say(text:string){said=text;saidUntil=clock+3.2;prompts()}
 function open(next:InteriorKey){
  let place=scenes.get(next)
  if(!place){
   place=isTown(next)||next==='harbour'||isOwnRoom(next)?later(next):shopScene(next,stock)
   if(!place)return
   place.scene.add(exitRunner(interior(next).z))
   scenes.set(next,place)
  }
  place.refresh?.();return place
 }
 function settle(next:InteriorKey,place:ShopScene,root:T.Group,at:{x:number,z:number,yaw:number}){
  key=next;snack=undefined;saidUntil=0;lit=-1
  place.scene.add(root);root.position.set(at.x,0,at.z);root.rotation.y=at.yaw
  camera.userData.aspect=0;camera.fov=38
  hud.dataset.shop=next;exitButton.textContent=next==='mine'?'광산 나가기':next==='harbour'||next==='sauna'?'밖으로 나가기':next==='greenhouse'?'식물원으로':next==='bughouse'?'곤충원으로':'매장 나가기';prompts()
 }
 function enter(next:InteriorKey,root:T.Group){
  if(actor)return
  const place=open(next);if(!place)return
  reset();actor=root;outside.copy(root.position);yaw=root.rotation.y
  hud.classList.add('indoors','shop-open');exitButton.hidden=hint.hidden=false
  settle(next,place,root,{...entrance(next),yaw:Math.PI})
 }
 // From one room straight into the next; the way out of the first one still leads home.
 function pass(next:InteriorKey,at={...entrance(next),yaw:Math.PI}){
  const place=actor&&open(next);if(!actor||!place||talking())return
  scenes.get(key!)?.clearFloor?.();reset();settle(next,place,actor,at)
 }
 const leave=()=>isOwnRoom(key)?pass(ownRooms[key==='greenhouse'?'garden':'bugs'].from,wingExit):exit()
 function exit(){
  if(!actor||talking())return
  scenes.get(key!)?.clearFloor?.();outsideScene.add(actor);actor.position.copy(outside);actor.rotation.y=yaw;actor=key=near=snack=undefined
  hud.classList.remove('indoors','shop-open');delete hud.dataset.shop;exitButton.hidden=hint.hidden=true;useButton.hidden=true;reset()
 }
 exitButton.onclick=leave
 function use(){
  if(!actor||!key||snack||talking())return
  const done=!leaving&&near?.id!=='keeper'&&scenes.get(key)?.floorAction?.({x:actor.position.x,z:actor.position.z,yaw:actor.rotation.y})
  // A room may show you to a place of your own on its floor.
  if(typeof done==='object'){reset();actor.position.set(done.x,0,done.z);actor.rotation.y=done.yaw;prompts();return}
  if(done)return
  if(leaving){leave();return}
  if(!near)return
  // Turn to what you are asking about before the shop answers.
  const p=actor.position,s=near
  actor.rotation.y=Math.atan2(s.x-p.x,T.MathUtils.clamp(p.z,s.z-s.d,s.z+s.d)-p.z||(s.z-p.z)*.01)
  reset();const answer=desk[key](s.id)
  if(answer)say(answer)
 }
 function update(x:number,z:number,dt:number){
  clock+=dt
  if(!actor||!key)return 0
  if(snack){snack=advanceSnack(snack,dt);if(Math.hypot(x,z)>.1)snack=undefined}
  if(talking())return 0
  const p=actor.position,step=3.5*Math.min(dt,.05)/Math.max(1,Math.hypot(x,z))
  let next=stepInterior(key,p.x,p.z,x*step,z*step);const blocked=scenes.get(key)?.floorBlocked
  if(blocked?.(next.x,next.z)){const a=stepInterior(key,p.x,p.z,x*step,0),b=stepInterior(key,p.x,p.z,0,z*step);next=!blocked(a.x,a.z)?a:!blocked(b.x,b.z)?b:{x:p.x,z:p.z}}
  const moved=Math.hypot(next.x-p.x,next.z-p.z)
  p.set(next.x,0,next.z)
  if(Math.hypot(x,z)>.05)actor.rotation.y=Math.atan2(x,z)
  prompts();return moved
 }
 function frameCamera(aspect:number){
  const room=interior(key!),p=actor!.position,snap=camera.userData.aspect!==aspect
  if(snap){camera.userData.aspect=aspect;camera.aspect=aspect;camera.updateProjectionMatrix()}
  // Show about ten metres across on a wide screen and five and a half on a phone.
  const half=Math.tan(T.MathUtils.degToRad(38/2)),far=Math.max(11.2,3/(half*aspect)),reach=half*aspect*far
  const side=Math.max(0,room.x+.25-reach)
  const tx=T.MathUtils.clamp(p.x,-side,side),tz=T.MathUtils.clamp(p.z-1.6,-room.z+2.4,room.z-2.65)
  const ty=scenes.get(key!)!.aim?.(p.z)??1.15
  if(snap)aim.set(tx,ty,tz)
  else aim.lerp(new T.Vector3(tx,ty,tz),.14)
  const reveal=scenes.get(key!)!.reveal?.(p.x,p.z)??0
  const pose=tunnelCamera(reveal,p,new T.Vector3(aim.x,1.15+far*.56,aim.z+far*.83),aim)
  if(camera.fov!==pose.fov){camera.fov=pose.fov;camera.updateProjectionMatrix()}
  camera.position.copy(pose.eye);camera.lookAt(pose.aim)
 }
 function draw(renderer:T.WebGLRenderer,time=clock){
  if(!key)return
  const place=scenes.get(key)!,canvas=renderer.domElement,now=islandNow()
  if(Math.floor(now/5000)!==lit){lit=Math.floor(now/5000);place.light(now)}
  place.tick?.(time,actor?.position)
  frameCamera(Math.max(.42,canvas.clientWidth/Math.max(1,canvas.clientHeight)))
  renderer.render(place.scene,camera)
 }
 function view():IndoorView{
  const room=key!
  return {key:scenes.get(room)?.roomKey?.()??shopRoom(room),scene:scenes.get(room)!.scene,camera,actor:actor!,clear:(x,z)=>interiorClear(room,x,z)&&!scenes.get(room)?.floorBlocked?.(x,z),focus:talking(),...(snack?{snack}:{})}
 }
 return {enter,pass,exit,use,dig:()=>{if(atVein())use()},say,update,draw,view,inside:()=>!!actor,shop:()=>key,snack:()=>snack,
  eat(kind:SnackKind){if(actor){snack={kind,age:0};prompts()}return !!actor}}
}
