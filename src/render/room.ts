import {sunlight} from '../world/sunlight.ts'
import {islandNow,islandWeather} from '../island-time.ts'
import * as T from 'three'
import {indoorPlay} from './indoor-play.ts'
import {muteRoom,roomSound} from './room-sound.ts'
import type {Settlement} from '../world/settlement.ts'
import {furnishings,furnitureBlocks,targetPiece,pieceKey,type RoomPiece} from '../world/furniture.ts'
import {advanceSnack,type SnackKind,type Snack} from '../world/snack.ts'
import {tastingFocus} from './snack-motion.ts'
import {snackTray} from './snack-tray.ts'
import {seatRole} from './island-storage.ts'
import type {personalAquariums} from './home-aquarium.ts'
import {houseKey} from '../world/indoor-presence.ts'
import {housePlan,roomNames} from '../world/house-plan.ts'
import {roomLayout} from './room-layout.ts'
import {roomEditor} from './room-editor.ts'
import {pages,roomTarget} from '../world/room-activities.ts'
import {roomActivities} from './room-activities.ts'
import {lampPools,roomBackdrop,roomPhase} from './room-light.ts'
import {showroomWindow} from './showroom-art.ts'
import {css} from './room/style.ts'
import {roomLights} from './room/lights.ts'
import type {VisitDesign} from '../world/house-visit.ts'
import {roomCamera} from './room/camera.ts'
import {roomRefreshPosition} from './room/refresh-position.ts'
export {roomCamera} from './room/camera.ts'
export function interior(scene:T.Scene,reset:()=>void,active:()=>number=()=>0,inventory?:()=>Settlement,saveInventory?:()=>boolean,inventoryLocked?:()=>boolean,aquariums?:ReturnType<typeof personalAquariums>,syncRole?:()=>number){
 const room=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.1,140);room.background=roomBackdrop()
 const view=roomCamera(camera)
 const lights=roomLights(room)
 const layouts=new Map<number,ReturnType<typeof roomLayout>>()
 let layout:ReturnType<typeof roomLayout>
 let actor:T.Group|undefined
 const outside=new T.Vector3(),hud=document.getElementById('game')!,button=document.getElementById('use')!
 let pieces:RoomPiece[]=[],desk=1,level=0,starry=false
 let memo='',until=0
 function notice(text:string){memo=text;until=clock+3}
 const play=indoorPlay(notice,undefined,()=>night())
 const dress=(d:Partial<VisitDesign>&Parameters<typeof layout.paint>[0],selected?:number,hold?:'yes'|'no')=>{
  pieces=d.pieces??[]
  desk=d.desk??1
  layout.paint(d)
  layout.furniture(pieces,selected,desk,hold)
 }
 // Set while calling on a friend: their rooms, to look at and sit in only.
 let guest:{owner:number,rooms:VisitDesign[]}|undefined
 const editor=roomEditor(hud,reset,dress,()=>layout.plan,()=>actor!.position,()=>inventory?.().furniture??[],inventory,saveInventory,inventoryLocked,syncRole,{camera,models:()=>layout.furniture.models})
 const clear=(x:number,z:number)=>layout.plan.clear(x,z)&&!furnitureBlocks(pieces,x,z)
 const act=roomActivities(room,hud),pools=lampPools(room)
 const style=document.createElement('style')
 style.textContent=css
 document.head.append(style)
 const leave=document.createElement('button'),extra=document.createElement('button'),hint=document.createElement('output')
 leave.id='roomLeave';leave.textContent='집 나가기';leave.onclick=exit
 extra.id='roomExtra';hint.id='roomAdvice'
 for(const node of [leave,extra,hint])node.className='roomPlay'
 const controls=document.createElement('div'),rooms=document.createElement('select'),audio=document.createElement('button')
 controls.id='roomControls';controls.className='roomPlay'
 rooms.setAttribute('aria-label','방 이동')
 rooms.onchange=()=>switchRoom(Number(rooms.value))
 controls.onkeydown=e=>e.stopPropagation()
 audio.textContent='소리 끄기'
 audio.onclick=()=>{audio.textContent=muteRoom()?'소리 켜기':'소리 끄기';roomSound()}
 let openCloset:(()=>void)|undefined
 const closet=document.createElement('button');closet.textContent='내 옷장';closet.hidden=true
 closet.onclick=()=>{if(actor&&!guest&&!editor.editing()&&!act.busy()&&!snack&&target()==='dresser')openCloset?.()}
 controls.append(rooms,audio,closet);if(aquariums)controls.append(aquariums.button)
 hud.append(leave,hint,extra,controls)
 const unlit=new Set<number>()
 let home=0,opened=false,page=0
 let snack:Snack|undefined,previousYaw=0
 const tray=snackTray(hud,taste,reset)
 const hour=()=>new Date(islandNow()+9*3600000).getUTCHours()
 const phase=()=>roomPhase(sunlight(islandNow(),islandWeather()).hour)
 const night=()=>phase()==='night'

 let views:[ReturnType<typeof showroomWindow>,ReturnType<typeof showroomWindow>]|undefined,litMinute=-1
 function taste(kind:SnackKind){
  if(!actor||editor.editing()||act.busy()||play.seated()||snack)return false
  previousYaw=actor.rotation.y
  snack={kind,age:0}
  prompts()
  return true
 }
 function stopSnack(){
  if(actor&&snack)actor.rotation.y=previousYaw
  snack=undefined
  tray.close()
 }
 function target(){
  const near=actor?roomTarget(layout.plan,actor.position.x,actor.position.z):undefined
  return guest&&near!=='door'?undefined:near
 }
 function nearby(){
  if(!actor||act.busy()||play.seated()||opened)return
  const piece=targetPiece(layout.plan,pieces,actor.position.x,actor.position.z)
  return guest&&piece&&![0,3,9].includes(piece.index)?undefined:piece
 }
 function prompts(){
  const kind=act.kind(),near=target(),piece=nearby()
  const labels={door:'밖으로',bed:'침대에 눕기',dresser:opened?'서랍 닫기':'서랍 열기',
   fire:unlit.has(home)?'불 켜기':'불 끄기',tea:'차 마시기',books:'책 읽기'}
  const action=play.seated()?'일어나기':kind?({bed:'일어나기',books:'책 덮기',tea:act.teaLabel()} as const)[kind]:near==='door'?labels.door:piece?play.label(piece.index,desk,pieceKey(pieces,piece)):near?labels[near]:'밖으로 나가기'
  tray.button.hidden=!!snack||act.busy()||opened||play.seated()
  closet.hidden=!!guest||!openCloset||near!=='dresser'||!!snack||act.busy()||play.seated()||editor.editing()
  if(snack){
   button.hidden=extra.hidden=true
   const message=snack.kind==='cookie'?'바삭바삭, 별 쿠키 한 입!':snack.kind==='tea'?'후후… 따뜻한 차 한 모금!':'냠냠, 한 입 더 먹고 싶어!'
   if(hint.textContent!==message)hint.textContent=message
   return
  }
  const where=(roomNames[layout.plan.room]??'방')+' · '+hour()+'시'
  const text=clock<until?memo:play.seated()?'일어나려면 방향키를 눌러 줘.':piece?where+' · '+furnishings[piece.index]!.name:kind==='books'?(page+1)+' / '+pages.length+'　'+pages[page]:
   kind==='bed'?'포근한 침대에서 잠깐 쉬어 가자.':kind==='tea'?'따뜻한 차 한 모금…':
   opened?'서랍 안에서 소품을 골라 서랍장 위에 놓아 봐.':
   near==='fire'?(unlit.has(home)?'장작이 식었어.':'장작이 타닥타닥 타고 있어.'):
   near==='bed'?'푹신한 침대가 비어 있어.':near==='dresser'?'서랍의 소품 또는 내 옷장을 골라 봐.':
   near==='books'?'오늘 읽을 책은 「찻잔 속 별」이야.':near==='tea'?'차가 식기 전에 한 잔 할까?':
   where+(guest?' · 천천히 구경해요.':' · 가구 가까이 걸어가 봐.')
  button.hidden=!action
  if(action&&button.textContent!=='Space · '+action)button.textContent='Space · '+action
  if(hint.textContent!==text)hint.textContent=text
  const label=play.secondLabel()??(play.seated()||piece?'':opened?'소품 바꾸기':kind==='books'?
   (page===pages.length-1?'처음부터':'다음 쪽'):kind==='bed'?(act.sleeping()?'푹 쉬고 일어나기':''):
   near==='fire'?(starry?'별빛 끄기':'별빛 켜기'):'')
  extra.hidden=!label
  if(label&&extra.textContent!==label)extra.textContent=label
 }
 extra.onclick=()=>{
  if(play.seated())play.secondary()
  else if(act.sleeping()){
   notice('푹 쉬고 일어났어.')
   act.stop();roomSound([392,494,587,784])
  }else if(target()==='fire'){starry=!starry;roomSound([659,784,988])}
  else if(opened)editor.cabinet()
  else if(act.kind()==='books'){page=(page+1)%pages.length;prompts()}
 }
 function use(){
  if(!actor||editor.editing()||snack||tray.opened()||document.querySelector('dialog[open]'))return
  if(play.seated()){play.rise();return}
  if(act.kind()==='tea'){act.nextTea();prompts();return}
  if(act.busy()){act.stop();prompts();return}
  const near=target()
  if(near==='door'){exit();return}
  const piece=nearby()
  if(piece){
   reset()
   if(piece.index===8){roomSound();act.start('bed',actor,layout,piece,pieceKey(pieces,piece))}
   else play.use(piece,actor,desk,pieceKey(pieces,piece))
   prompts();return
  }
  if(!near){exit();return}
  reset()
  if(near==='dresser'){
   opened=!opened
   const {dresser}=layout.plan
   const z=dresser.z+1.94
   if(opened&&actor.position.z<z&&Math.abs(actor.position.x-dresser.x)<1.66&&clear(actor.position.x,z))actor.position.z=z
  }else if(near==='fire'){
   if(unlit.has(home))unlit.delete(home)
   else unlit.add(home)
  }else{
   page=0
   act.start(near,actor,layout)
  }
  prompts()
 }
 function switchRoom(index:number){
  if(!actor||editor.editing()||index<0||index>level)return
  reset();stopSnack();act.finish();play.clear()
  layout?.root.removeFromParent();aquariums?.detach()
  const key=index?4+index:level
  layout=layouts.get(key)??roomLayout(housePlan(level,index))
  if(!layouts.has(key)){
   views??=[showroomWindow(-1,islandNow()),showroomWindow(1,islandNow())]
   layout.light.view([views[0].map,views[1].map])
  }
  layouts.set(key,layout)
  litMinute=-1
  width=0;opened=false;starry=false;until=0
  room.add(layout.root,actor)
  if(home<2&&!index)aquariums?.attach(room,layout.plan.depth,guest?.owner??seatRole(home))
  actor.position.set(0,0,layout.plan.entry)
  actor.rotation.y=Math.PI
  if(guest){editor.exit();dress(guest.rooms[index]!)}else editor.enter(active(),home)
  rooms.value=String(index)
  hud.classList.add('indoors');prompts()
 }
 const visit=(root:T.Group,owner:number,rooms:VisitDesign[])=>enter(root,owner%2,rooms.length-1,{owner,rooms})
 function enter(root:T.Group,id:number,upgrade:number,call?:typeof guest){
  if(syncRole&&!call&&id!==2&&id!==syncRole()%2)return
  guest=call
  actor=root;outside.copy(root.position)
  home=id;level=id===2?0:T.MathUtils.clamp(Math.floor(upgrade),0,roomNames.length-1)
  rooms.replaceChildren()
  for(let i=0;i<=level;i++)rooms.add(new Option(roomNames[i]!,String(i)))
  rooms.hidden=!level
  switchRoom(0)
 }
 function refreshVisit(owner:number,designs:VisitDesign[]){
  if(!actor||guest?.owner!==owner||act.busy()||play.seated()||snack||document.querySelector('dialog[open]')||designs.length!==level+1)return false
  const design=designs[layout.plan.room]!,p=roomRefreshPosition(layout.plan,design.pieces,actor.position.x,actor.position.z)
  if(!p)return false
  guest.rooms=designs;dress(design);actor.position.x=p.x;actor.position.z=p.z;prompts();return true
 }
 function exit(){
  if(!actor)return
  aquariums?.detach()
  stopSnack();act.finish();play.clear()
  layout.animate(clock,1,false,true)
  button.hidden=true
  editor.exit()
  layout.root.removeFromParent()
  scene.add(actor);actor.position.copy(outside);actor.rotation.y=0;actor=guest=undefined
  hud.classList.remove('indoors');reset()
 }
 let width=0,height=0,editing=false,clock=0
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{width=0}).observe(editor.panel)
 // Frame the live 3D room in the area left free by the editor, including
 // portrait phones where the controls sit below the scene.
 function frame(){
  if(width===innerWidth&&height===innerHeight&&editing===editor.editing())return
  width=innerWidth;height=innerHeight;editing=editor.editing()
  let w=width,h=height
  if(editing){
   stopSnack();act.finish();play.finish()
   const panel=editor.panel.getBoundingClientRect()
   if(panel.left>width*.4)w=panel.left
   else h=panel.top
   w=Math.max(1,w);h=Math.max(1,h)
   camera.setViewOffset(w,h,0,0,width,height)
   view.overview(layout.plan,w/h)
  }else{
   camera.aspect=w/h
   camera.clearViewOffset()
   view.follow(layout.plan,actor!.position,act.kind(),0,true,snack)
  }
 }
 function update(x:number,z:number,dt:number,elapsed=dt){
  frame()
  clock+=dt;aquariums?.tick(clock)
  layout.animate(clock,dt,opened,!unlit.has(home),starry&&!editing)
  play.draw(layout.furniture.models,clock,dt,desk,act.customBedKey()??false)
  const dark=!editing&&(night()||starry)
  lights(dark,dt)
  layout.paint.dark(dark);pools()
  const minute=Math.floor(islandNow()/60000)
  if(litMinute!==minute){
   litMinute=minute
   for(const view of views!)view.update(islandNow())
   layout.light.phase(phase())
  }
  if(editing||document.querySelector('dialog[open]'))return 0
  const p=actor!.position
  if(tray.opened())return 0
  if(snack){
   const next=advanceSnack(snack,elapsed)
   if(next){
    snack=next
    actor!.rotation.y=previousYaw*(1-tastingFocus(next.age))
    view.follow(layout.plan,p,undefined,dt,false,next)
    return 0
   }
   stopSnack()
  }
  if(act.busy()){
   act.update(dt,Math.hypot(x,z)>.1)
   view.follow(layout.plan,p,act.kind(),dt)
   prompts()
   return 0
  }
  if(play.seated()){
   play.update(dt,Math.hypot(x,z)>.1)
   view.follow(layout.plan,p,undefined,dt)
   prompts()
   return 0
  }
  const {left,near,far}=layout.plan
  const u=T.MathUtils.clamp(p.x+x*dt*4,left,-left),v=T.MathUtils.clamp(p.z+z*dt*4,far,near)
  const a=p.x,b=p.z
  if(clear(u,p.z))p.x=u
  if(clear(p.x,v))p.z=v
  view.follow(layout.plan,p,undefined,dt)
  if(x||z)actor!.rotation.y=Math.atan2(x,z)
  if(opened&&target()!=='dresser')opened=false
  prompts()
  return Math.hypot(a-p.x,b-p.z)
 }
 return {enter,visit,refreshVisit,visitor:()=>guest?.owner,exit,use,update,room,camera,notice,taste,setExtras:play.setExtras,setCloset:(open:()=>void)=>{openCloset=open},busy:()=>!!snack||act.busy()||play.seated(),snack:()=>snack??act.sip(),pose:()=>{act.pose();play.pose()},sleeping:act.sleeping,
  viewFor:(role:number)=>({key:houseKey(home,guest?.owner??role,layout.plan.room),scene:room,camera,actor:actor!,clear,snack:snack??act.sip(),focus:!!snack||act.busy()||play.seated()||editor.editing()}),
  photoWall:()=>actor&&!guest&&home<2?{width:layout.plan.width,depth:layout.plan.depth}:undefined,inside:()=>!!actor,editing:editor.editing}
}
