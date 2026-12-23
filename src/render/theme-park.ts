import * as T from 'three'
import {route,stride} from '../world/footpath.ts'
import {farmContact,farmDuration} from '../world/farm-motion.ts'
import {chopParkTree,nearTree,parkTrees,readParkCuts,treeGoal} from '../world/park-timber.ts'
import type {Settlement} from '../world/settlement.ts'
import {readPark,changeRide,parkPads,parkGoal,parkClear,rideNames,earnTickets,type RideKind} from '../world/theme-park.ts'
import {islandStorage,seatRole} from './island-storage.ts'
import {applyAvatar} from './player-avatar.ts'
import {dressPlayer} from './player-clothes.ts'
import {guestStyle} from './guest-style.ts'
import {parkIsland} from './park-island.ts'
import {constructionSeconds,parkRide} from './park-rides.ts'
import {parkPanel} from './park-panel.ts'
import {contactShade} from './daylight.ts'
import {friend} from './friends.ts'
import {bumper} from './bumper.ts'
import {ride} from './ride.ts'
import {batch,box,group,shape} from './toys.ts'
import type {Pose} from '../world/pair.ts'

type Options={seat:()=>0|1,avatar:()=>string|undefined,wearing:()=>number,reset:()=>void,begin:()=>void,leave:()=>void,
 inventory:()=>Settlement,save:()=>void,locked:()=>boolean,openBait:()=>void}
const up=new T.Vector3(0,1,0)
const identity=new T.Quaternion()
function site(parent:T.Scene,x:number,z:number){
 const ground=group(parent,x,.01,z)
 const rim=shape(ground,new T.RingGeometry(4.35,4.58,56),0xfff0c9,0,.025,0)
 rim.rotation.x=-Math.PI/2
 for(let i=0;i<28;i++){
  const a=i*Math.PI/14
  box(ground,i%2?0xc75244:0x107766,Math.sin(a)*4.46,.04,Math.cos(a)*4.46,.67,.05,.175).rotation.y=a
 }
 const sign=group(ground,0,0,0)
 for(const d of [-1,1]){
  box(sign,0x794538,d*.64,.64,0,.142,1.32,.142)
  box(sign,0xffd465,d*.64,1.53,0,.175,.21,.175)
 }
 box(sign,0x197768,0,.98,.11,2.17,1.04,.17)
 for(const d of [0,1])box(sign,0xfff5c6,0,1,.225,d?.15:.64,d?.64:.15,.076)
 batch(sign)
 const cache=new Map<RideKind,ReturnType<typeof parkRide>>()
 let current:ReturnType<typeof parkRide>|undefined
 function set(kind:RideKind|null){
  if(current)current.root.visible=false
  sign.visible=!kind
  current=undefined
  if(kind){
   if(!cache.has(kind))cache.set(kind,parkRide(ground,kind))
   current=cache.get(kind)!
   current.root.visible=true
  }
 }
 return {set,ride:()=>current,tick:(t:number,building?:number)=>current?.tick(t,building)}
}

function parkScene(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.1,185)
 scene.background=new T.Color(0x9ee5ed)
 const sky=new T.HemisphereLight(0xfff8e8,0xffdaa3,1.74)
 const sun=new T.DirectionalLight(0xfff1d6,2.09)
 sun.position.set(-17,34,14)
 sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,far:85})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.026
 scene.add(sky,sun)
 const island=parkIsland(scene),boat=ride(scene,'amazon')
 const dock=boat.root.getObjectByName('seat')!
 const rink=bumper(group(scene,0,.05,-5))
 const sites=parkPads.map(({x,z})=>site(scene,x,z))
 const actors=new Map<number,ReturnType<typeof friend>>()
 function player(role:number){
  let actor=actors.get(role)
  if(!actor){
   actor=friend(scene,role%2===1)
   if(role===2||role===3)guestStyle(actor.root,role)
   contactShade(actor.root,1.62)()
   actors.set(role,actor)
  }
  return actor
 }
 return {scene,camera,island,boat,dock,rink,sites,player,actors}
}

export function themePark(ctx:Options){
 const ui=parkPanel(ctx.openBait)
 let world:ReturnType<typeof parkScene>|undefined
 let actor:ReturnType<typeof friend>,key='',park=readPark(null),time=0,elapsed=0,mode:'walk'|'ferry'|'race'|'ride'|'build'|'chop'='walk'
 let cuts:number[]=[],tree=-1,cutDone=false,hintUntil=0
 let destination=-1,target=-1,boost=false,temporary=false
 let path:ReturnType<typeof route>=[]
 const eye=new T.Vector3(),look=new T.Vector3(),focus=new T.Vector3()
 const open=()=>!ui.hud.hidden
 function save(){
  try{islandStorage.setItem(key,JSON.stringify(park));temporary=false}
  catch{temporary=true}
 }
 function enter(){
  if(open())return
  ctx.begin()
  ctx.reset()
  const env=world??=parkScene()
  const seat=ctx.seat()
  key='kkuik.funfair.v1.'+seat
  park=readPark(islandStorageSafe(key))
  cuts=readParkCuts(islandStorageSafe(key+'.trees'),Date.now())
  env.sites.forEach((site,i)=>site.set(park.sites[i]??null))
  env.actors.forEach(a=>a.root.visible=false)
  actor=env.player(seatRole(seat))
  applyAvatar(actor.root,ctx.avatar())
  dressPlayer(actor.root,ctx.wearing())
  env.dock.add(actor.root)
  actor.root.visible=true
  actor.root.position.set(0,0,0)
  actor.root.rotation.set(0,0,0)
  actor.root.scale.setScalar(1)
  ui.hud.hidden=false
  document.body.classList.add('park-playing')
  ui.routes(park,go)
  state('ferry')
 }
 function islandStorageSafe(k:string){
  try{return islandStorage.getItem(k)}catch{temporary=true;return null}
 }
 function state(next:typeof mode){
  mode=next;elapsed=0;boost=false;destination=-1;path=[]
  ui.clear()
  ui.hud.dataset.mode=next
  ui.quick.hidden=next!=='walk'
  ui.stick.hidden=next!=='walk'&&next!=='race'
  ui.action.disabled=false
  ui.action.hidden=next==='build'||next==='chop'
  ui.action.textContent=next==='ride'?'내리기':next==='race'?'부스트':next==='ferry'?'바로 입장':'범퍼카 타러 가기'
  ui.hint.textContent=next==='ferry'?'놀이공원 선착장으로 가는 중':next==='race'?'화살표가 내 차예요 · 달리면서 부스트!':next==='build'?'놀이기구를 조립하고 있어요…':''
  ui.back.textContent=next==='race'?'경기 중단':next==='ride'?'내리기':'본섬 복귀'
  ui.back.disabled=next==='build'||next==='chop'
  summary()
 }
 function summary(){
  ui.info.textContent='티켓 '+park.tickets+'장 · 최고 '+park.best+'점'+(temporary?' · 임시 저장':'')
 }
 function stand(index?:number){
  const {scene,rink}=world!
  if(mode==='race')rink.stop()
  const pos=index===undefined?{x:0,z:13}:parkGoal(index)
  scene.add(actor.root)
  actor.root.position.set(pos.x,.04,pos.z)
  actor.root.rotation.set(0,0,0)
  actor.root.scale.setScalar(1)
  actor.animate(time,0,false)
  target=index??-1
  state('walk')
 }
 function leave(){
  if(!open()||mode==='build'||mode==='chop')return
  if(mode==='ride'){stand(target);return}
  if(mode==='race'){
   ui.dialog('경기를 그만둘까?','완주한 경기에만 티켓을 받아요.')
   ui.button('그만두기',()=>stand(4))
   ui.button('계속 달리기',()=>{})
   return
  }
  actor.root.removeFromParent()
  actor.root.visible=false
  ui.hud.hidden=true
  ui.clear()
  document.body.classList.remove('park-playing')
  ctx.reset()
  ctx.leave()
 }
 function race(){
  state('race')
  world!.rink.start(actor)
 }
 function board(i:number){
  const seat=world!.sites[i]?.ride()?.seat
  if(!seat)return
  target=i
  seat.add(actor.root)
  actor.root.position.set(0,0,0)
  actor.root.rotation.set(0,0,0)
  actor.root.scale.setScalar(.65)
  state('ride')
  ui.hint.textContent=rideNames[park.sites[i]!]
 }
 function install(i:number,kind:RideKind|null){
  if(!changeRide(park,i,kind))return
  save()
  target=i
  world!.sites[i]!.set(kind)
  ui.routes(park,go)
  if(kind)state('build')
  else summary()
 }
 function interact(i:number){
  if(ui.card.open||mode!=='walk')return
  target=i
  if(i===4)ui.race(park.best,race)
  else ui.build(park,i,()=>board(i),kind=>install(i,kind))
 }
 function message(text:string){
  ui.hint.textContent=text
  hintUntil=time+3.5
 }
 function canChop(){
  if(!ctx.inventory().axe){message('본섬 마일 상점에서 도끼를 사 와 주세요.');return false}
  if(ctx.locked()){message('저장 상태를 확인한 뒤 다시 시도해 주세요.');return false}
  return true
 }
 function approach(i:number,start:boolean){
  const until=cuts[i]!-Date.now()
  if(until>0){message('새 나무까지 '+Math.ceil(until/60000)+'분');return}
  if(!canChop())return
  tree=i
  path=route(actor.root.position,treeGoal(i),parkClear)
  if(!path.length){message('나무 앞까지 가는 길을 찾지 못했어요.');return}
  destination=start?6:5
 }
 function go(i:number){
  if(mode!=='walk'||ui.card.open)return
  if(i===5){
   const p=actor.root.position,now=Date.now()
   const nearest=parkTrees.map(({x,z},index)=>({index,d:Math.hypot(x-p.x,z-p.z)}))
    .filter(a=>cuts[a.index]!<=now).sort((a,b)=>a.d-b.d)[0]
   if(nearest)approach(nearest.index,false)
   else message('모든 나무가 자라고 있어요. 남은 시간은 그루터기에서 확인해요.')
   return
  }
  destination=i
  path=route(actor.root.position,parkGoal(i),parkClear)
  if(!path.length){destination=-1;ui.hint.textContent='조금 옮겨서 다시 시도해 주세요.'}
 }
 ui.back.onclick=leave
 ui.action.onclick=()=>{
  if(mode==='race'){boost=true;return}
  if(mode==='ride'){stand(target);return}
  if(mode==='ferry'){stand();return}
  if(mode!=='walk')return
  if(destination>=0){destination=-1;path=[];return}
  const woodlot=nearTree(actor.root.position)
  if(woodlot>=0){approach(woodlot,true);return}
  if(target===-1)go(4)
  else interact(target)
 }
 function walk(dt:number){
  const {x,z}=ui.input(),n=Math.hypot(x,z),p=actor.root.position
  if(time>=hintUntil)ui.hint.textContent=''
  const distance=dt*7.5/Math.max(1,n),a=p.x,b=p.z
  if(n>.1){
   destination=-1;path=[]
   if(parkClear(p.x+x*distance,p.z))p.x+=x*distance
   if(parkClear(p.x,p.z+z*distance))p.z+=z*distance
  }else if(destination>=0){
   const q=stride(p,path,dt*10)
   p.set(q.x,.04,q.z)
  }
  const step=Math.hypot(p.x-a,p.z-b)
  if(step>.001)actor.root.rotation.y=Math.atan2(p.x-a,p.z-b)
  actor.animate(time,step>.001?1:0,false,step)
  if(destination>=0&&!path.length){
   const i=destination;destination=-1
   if(i>=5){
    actor.root.rotation.y=parkTrees[tree]!.yaw+Math.PI
    if(i===6&&canChop()){
     cutDone=false
     state('chop')
     ui.hint.textContent=parkTrees[tree]!.name+' 베는 중…'
     return
    }
   }else{
    actor.root.rotation.y=Math.PI
    interact(i)
   }
  }
  target=parkPads.findIndex(pad=>Math.hypot(p.x-pad.x,p.z-pad.z)<7.4)
  if(Math.abs(p.x)<8.65&&p.z<=4&&p.z>=1.5)target=4
  const i=nearTree(p)
  ui.action.textContent=destination>=0?'걷기 중지':i>=0?(cuts[i]!>Date.now()?'그루터기 보기':parkTrees[i]!.name+' 베기'):
   target<0?'범퍼카 타러 가기':target===4?'범퍼카 경기':park.sites[target]?rideNames[park.sites[target]!]+' 타기':(target+1)+'번 자리에 짓기'
 }
 function chop(now:number){
  actor.animate(time,0,false)
  actor.work('chop',elapsed)
  if(!cutDone&&elapsed>=farmContact){
   if(ctx.locked()||!chopParkTree(ctx.inventory(),cuts,tree,now)){
    actor.work('',0)
    state('walk')
    message('도끼와 저장 상태를 다시 확인해 주세요.')
    return
   }
   cutDone=true
   try{islandStorage.setItem(key+'.trees',JSON.stringify(cuts))}catch{temporary=true}
   ctx.save()
  }
  if(elapsed>=farmDuration){
   actor.work('',0)
   state('walk')
   message('목재 +3 · 30마일 획득! 한 시간 뒤에 다시 자라요.')
  }
 }
 function frame(renderer:T.WebGLRenderer,delta:number,peers:readonly Pose[]){
  const {camera,scene,boat,sites,island,rink,actors,player}=world!
  const shopping=document.getElementById('baitShop')?.hasAttribute('open')
  const dt=document.hidden||ui.card.open||shopping?0:Math.min(delta,.25)
  time+=dt;elapsed+=dt
  const aspect=camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  const view=(x:number,y:number,z:number,d:number,v:number,w:number)=>{
   look.set(x,y,z);eye.set(x,y+d*v,z+d*w)
  }
  island.tick(time)
  boat.flap(time)
  const sail=mode==='ferry'?1-T.MathUtils.smoothstep(elapsed,0,3.1):0
  boat.root.position.set(-7*sail,-.423+.047*Math.sin(time*2),24.8+10*sail)
  boat.root.rotation.y=1.02*sail
  sites.forEach((s,i)=>s.tick(time,mode==='build'&&i===target?elapsed:undefined))
  if(mode!=='race')rink.idle(time)
  for(const other of actors.values())if(other!==actor)other.root.visible=false
  for(const p of peers)if(p.park&&p.zone==='travel'&&mode==='walk'){
   const other=player(p.role)
   if(other===actor)continue
   scene.add(other.root)
   other.root.visible=true
   other.root.position.set(p.x,.045,p.z)
   other.root.rotation.set(0,p.yaw,0)
   other.root.scale.setScalar(1)
   applyAvatar(other.root,p.avatar)
   dressPlayer(other.root,p.wearing)
   other.animate(time,0,p.wave)
  }
  const p=actor.root.position
  if(mode==='ferry'){
   actor.ridePose(time,identity)
   view(boat.root.position.x,1,boat.root.position.z-2.7,Math.max(11,8/aspect),.61,1)
   eye.x+=4.6
   if(elapsed>=3.15)stand()
  }else if(mode==='race'){
   const {x,z}=ui.input()
   const result=rink.step(dt,x,z,boost)
   boost=false
   ui.info.textContent=Math.ceil(result.remaining)+'초 · '+result.score+'점'
   ui.action.disabled=!result.boostReady
   ui.action.textContent=result.boostReady?'부스트':'충전 중'
   if(elapsed>4)ui.hint.textContent=''
   view(0,.4,-5,Math.max(21,25/aspect),.858,.61)
   if(result.done){
    const earned=earnTickets(park,result.score)
    save();stand(4)
    ui.race(park.best,race,result.score,earned)
   }
  }else if(mode==='ride'){
   const site=sites[target]!.ride()!
   const spin=park.sites[target]==='carousel'
   if(spin)actor.ridePose(time,identity)
   else actor.animate(time,0,true)
   site.seat.getWorldPosition(focus)
   site.root.getWorldPosition(look)
   const dx=focus.x-look.x,dz=focus.z-look.z
   look.lerp(focus,spin?.95:.65);look.y=focus.y+.85
   if(spin)eye.copy(look).add(new T.Vector3(dx,.62,dz).normalize().multiplyScalar(5.6))
   else eye.copy(look).add(new T.Vector3(1.96,1.8,Math.max(9.7,6.4/aspect)))
  }else if(mode==='build'){
   const base=parkPads[target]!
   const k=Math.min(1,elapsed/constructionSeconds)
   actor.animate(time,0,true)
   ui.hint.textContent='놀이기구 조립 중 · '+Math.floor(k*100)+'%'
   view(base.x,3.46,base.z,Math.max(15,13/aspect),.52,1)
   if(k>=1){state('walk');interact(target)}
  }else{
   if(mode==='chop')chop(Date.now())
   else if(!ui.card.open&&!shopping)walk(dt)
   view(p.x*.91,1,p.z-1.7,Math.max(16,9.2/aspect),.88,.82)
  }
  island.timber(cuts,mode==='chop'?tree:-1,elapsed,Date.now())
  camera.position.copy(eye)
  camera.lookAt(look)
  renderer.render(scene,camera)
 }
 return {open,enter,frame,walking:()=>mode==='walk',point:()=>actor.root}
}
