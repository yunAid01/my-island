import {viewRatio} from '../draw/view-size.ts'
import {rideParty,type Attraction} from '../../world/park/ride-party.ts'
import * as T from 'three'
import {parkFootstep} from '../../world/park/park-contact.ts'
import {activePlotBlocked} from '../../world/park/park-footprints.ts'
import {stride} from '../../world/land/footpath.ts'
import {workStance,atWorkReach,frontWorkView,angleDelta} from '../../world/forge/work-stance.ts'
import {farmContact,farmDuration} from '../../world/farming/farm-motion.ts'
import {chopParkTree,nearTree,parkTrees,readParkCuts,treeGoal} from '../../world/park/park-timber.ts'
import {harvested} from '../online/harvest-events.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import {readPark,concessions,buySnack,changeRide,parkPads,parkGoal,parkClear,rideNames,earnTickets,landmarks,landmark,isRide,type RideKind} from '../../world/park/theme-park.ts'
import {gardenSite,gardenRoute as route} from '../../world/park/park-garden-district.ts'
import {islandStorage,seatRole} from '../online/island-storage.ts'
import {applyAvatar} from '../people/player-avatar.ts'
import {dressPlayer} from '../player-clothes.ts'
import {constructionSeconds} from '../park/park-rides.ts'
import {parkPanel} from '../park/park-panel.ts'
import {friend} from '../people/friends.ts'
import {parkPeople} from '../park/park-scale.ts'
import {rinkScale} from '../park/park-rink-terrace.ts'
import {boardingStage} from '../../world/park/ride-boarding.ts'
import {guideVoice} from '../../world/park/park-voices.ts'
import {beforeTurnstile,buyPass,court,dayPass,farewell,hasPass,inCourt,nearPassGuide,nearTicketWindow,sellerLine,ticketGreeting,ticketStaff,ticketWindow} from '../../world/park/park-tickets.ts'
import {snackDuration,type SnackKind} from '../../world/plaza/snack.ts'
import {parkWalker} from '../../world/park/park-walker.ts'
import {nearParkHost,nearParkAttendant,parkHostNames,pickParkGreeting,parkQuestions,pickParkReply,type ParkMood} from '../../world/park/park-social.ts'
import {parkEntryClear} from '../../world/park/park-entry.ts'
import {rideEyes} from '../vehicles/ride-eyes.ts'
import {hauntedInterior} from '../park/park-haunted.ts'
import {hauntDuration} from '../../world/park/park-haunt.ts'
import {railDuration} from '../../world/park/park-rail.ts'
import {tastingFocus} from '../plaza/snack-motion.ts'
import type {Pose} from '../../world/talk/pair.ts'
import {travelArrivalPoint} from '../../world/travel/travel-companion.ts'
import {petParkSite} from '../../world/park/park-pet-play.ts'
import {parkScene} from './scene.ts'
import {rideGroup} from './party.ts'
import {rideBoarding} from './boarding.ts'
import {ferryFrame} from './ferry.ts'
import {watchView,type Watch} from './watch.ts'
import {remoteVisitors,petVisitorsFrame,travelPetVisitors,type TravelPetVisitor} from './visitors.ts'
type Options={online:boolean,now:()=>number,seat:()=>0|1,avatar:()=>string|undefined,wearing:()=>number,hat?:()=>number|undefined,reset:()=>void,begin:()=>void,leave:()=>void,
 petVisitors?:()=>readonly TravelPetVisitor[],inventory:()=>Settlement,save:()=>void,locked:()=>boolean,openBait:()=>void,openBoard:()=>void}
const up=new T.Vector3(0,1,0)
const identity=new T.Quaternion()
const toCounter=99
const entrances=[6,7,8,13,15,16,17,gardenSite.site,petParkSite.site,...landmarks.map(r=>r.site)]

export function themePark(ctx:Options){
 const ui=parkPanel(ctx.openBait,ctx.online)
 let world:ReturnType<typeof parkScene>|undefined
 let actor:ReturnType<typeof friend>,key='',park=readPark(null),time=0,elapsed=0,mode:'wait'|'coaster'|'walk'|'ferry'|'depart'|'snack'|'race'|'ride'|'build'|'chop'|'haunt'|'rail'='walk'
 let haunt:ReturnType<typeof hauntedInterior>|undefined,ticketVisits=0,admitted=false,asked=true
 let party=rideParty(0),slot=0,lastFrame=0
 const walkers=Array.from({length:5},parkWalker)
 let peerClock=0,socialTime=0,talking=-1,talkMood:ParkMood='greet',talkStart=0
 const lastLines=new Map<string,number>()
 let riders:ReturnType<typeof friend>[]=[]
 const {buckle,unbuckle,boardingHud,walkIn,close:closeBelts,see}=rideBoarding(ui)
 let playing:Attraction='coaster'
 let order:SnackKind='popcorn'
 let cuts:number[]=[],tree=-1,cutDone=false,hintUntil=0
 let destination=-1,target=-1,boost=false,temporary=false,parkWorkMix=0
 let path:ReturnType<typeof route>=[],watch:Watch|''=''
 const eye=new T.Vector3(),look=new T.Vector3(),focus=new T.Vector3()
 const entryActive=(site:number)=>site>=4||!!park.sites[site]
 const walkClear=(x:number,z:number)=>(admitted||beforeTurnstile(x,z))&&parkClear(x,z,park.sites)&&parkEntryClear(x,z,entryActive)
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
  party=rideParty(seatRole(seat))
  key='kkuik.funfair.v1.'+seat
  park=readPark(islandStorageSafe(key))
  admitted=hasPass(park,ctx.now());asked=true
  cuts=readParkCuts(islandStorageSafe(key+'.trees'),ctx.now())
  env.sites.forEach((site,i)=>site.set(park.sites[i]??null))
  env.actors.forEach(a=>a.root.visible=false)
  actor=env.player(seatRole(seat))
  applyAvatar(actor.root,ctx.avatar())
  dressPlayer(actor.root,ctx.wearing(),ctx.hat?.())
  env.ferry.deck.add(actor.root)
  actor.root.visible=true
  actor.root.position.set(0,0,0)
  actor.root.rotation.set(0,0,0)
  actor.root.scale.setScalar(parkPeople)
  ui.hud.hidden=false
  document.body.classList.add('park-playing')
  ui.routes(park,go)
  state('ferry')
 }
 function islandStorageSafe(k:string){
  try{return islandStorage.getItem(k)}catch{temporary=true;return null}
 }
 function state(next:typeof mode){
  mode=next;elapsed=0;boost=false;destination=-1;path=[];watch=''
  ui.clear()
  ui.hud.dataset.mode=next
  ui.invite.replaceChildren();resetInvitations()
  ui.views(next==='coaster'?['1인칭','뒤따라가기','옆에서','하늘에서']:next==='race'?['경기장','1인칭','추적']:next==='ride'||next==='rail'?['바깥에서','1인칭']:[])
  ui.quick.hidden=next!=='walk'||!admitted
  ui.stick.hidden=next!=='walk'&&next!=='race'
  ui.action.disabled=false
  ui.action.hidden=next==='wait'||next==='coaster'||next==='snack'||next==='build'||next==='chop'
  ui.action.textContent=next==='haunt'?'바로 나가기':next==='rail'?'내리기':next==='ride'?'내리기':next==='race'?'부스트':next==='depart'?'바로 복귀':next==='ferry'?'바로 입장':'범퍼카 타러 가기'
  ui.hint.textContent=next==='depart'?'꾸익 섬으로 돌아가는 중':next==='ferry'?'꾸버랜드항에 들어가는 중':next==='race'?'화살표가 내 차예요 · 달리면서 부스트!':next==='build'?'놀이기구를 조립하고 있어요…':''
  ui.back.textContent=next==='wait'?'대기 취소':next==='coaster'?'내리기':next==='depart'?'바로 복귀':next==='race'?'경기 중단':next==='rail'?'내리기':next==='ride'?'내리기':'본섬 복귀'
  ui.back.disabled=next==='snack'||next==='build'||next==='chop'
  summary()
 }
 function summary(){
  ui.info.textContent='티켓 '+park.tickets+'장 · 최고 '+park.best+'점'+(temporary?' · 임시 저장':'')
 }
 function stand(index?:number){
  const {scene,rink}=world!
  if(mode==='rail')world!.railway.stop()
  if(mode==='race')rink.stop()
  if(mode==='coaster')world!.coaster.stop()
  if(mode==='ride')world!.sites[target]?.set(park.sites[target]??null)
  for(const other of riders)if(other!==actor){
   other.root.removeFromParent();other.root.visible=false
  }
  riders=[];slot=0;party.end();lastFrame=0;unbuckle()
  actor.root.visible=true
  const pos=index===undefined?travelArrivalPoint({x:0,z:13},seatRole(ctx.seat()),walkClear):parkGoal(index)
  scene.add(actor.root)
  actor.root.position.set(pos.x,.04,pos.z)
  actor.root.rotation.set(0,index===undefined?Math.PI:0,0)
  actor.root.scale.setScalar(parkPeople)
  actor.animate(time,0,false)
  target=index??-1
  state('walk')
 }
 const atTable=()=>!!document.querySelector('#fairTable[open],#standardCardRoom[open],#gostopRoom[open],#onlineCardRoom[open],#boksulTarotRoom[open],#strategyRoom[open]')
 const {boarding,packet,bonk,resetInvitations}=rideGroup({ui,seat:ctx.seat,mode:()=>mode,elapsed:()=>elapsed,actor:()=>actor,world:()=>world!,party:()=>party,target:()=>target,setTarget:i=>{target=i},state,stand,atTable,message,launch})
 function leave(){
  if(mode==='haunt'){stand(13);return}
  if(mode==='rail'){stand(15);return}
  if(atTable()||mode==='snack'||!open()||mode==='build'||mode==='chop')return
  if(mode==='wait'||mode==='coaster'||mode==='ride'){stand(target);return}
  if(mode==='race'){
   ui.dialog('경기를 그만둘까?','완주한 경기에만 티켓을 받아요.')
   ui.button('그만두기',()=>stand(4))
   ui.button('계속 달리기',()=>{})
   return
  }
  if(mode==='walk'){sayGoodbye();return}
  sail()
 }
 // The guide asks first; leaving is always free, with or without a pass.
 function sayGoodbye(){
  if(ui.card.open)return
  destination=-1;path=[];asked=true
  ui.dialog('안내원 '+ticketStaff.guide,admitted?farewell(ticketVisits++):'오늘은 그냥 돌아가시나요? 유람선은 언제든 무료로 태워 드려요.')
  // Friends land right beside the guide, so the way in is offered here too.
  if(!admitted)ui.button('입장권 사러 가기',toWindow).dataset.gateWalk=''
  ui.button('섬으로 돌아가기',sail).dataset.parkLeave=''
  ui.button(admitted?'더 놀기':'조금 더 둘러보기',()=>{}).dataset.parkClose=''
 }
 function sail(){
  if(mode==='walk'){
   state('depart')
   path=route(actor.root.position,{x:0,z:13},walkClear)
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
 // The ticket window. The pass is written before the miles leave the purse's
 // save, so a failed write can never charge twice for one day.
 function counter(){
  const purse=ctx.inventory()
  if(admitted){
   ui.dialog('매표원 '+ticketStaff.seller,ticketGreeting(park.tickets,ticketVisits++)+' 오늘 입장권은 밤 12시까지 쓸 수 있어요.')
   ui.dismiss();return
  }
  const short=dayPass.cost-purse.miles
  ui.dialog('매표원 '+ticketStaff.seller,sellerLine(ticketVisits++)+' 하루 입장권은 '+dayPass.cost+'마일이고 놀이 티켓 '+dayPass.gift+'장이 함께 나와요.'+
   (ctx.locked()?' 지금은 저장이 잠겨 있으니 오늘은 그냥 들어가세요.':short>0?' '+short+'마일이 모자라네요. 섬에서 나무를 하거나 물고기를 팔면 금방 모여요.':' 지금 '+purse.miles+'마일을 갖고 있어요.'))
  const pay=ui.button(ctx.locked()?'무료로 들어가기':'입장권 사기 · '+dayPass.cost+'마일',()=>{
   if(admitted)return
   if(ctx.locked()){admitted=asked=true;ui.quick.hidden=false;return}
   if(!buyPass(purse,park,ctx.now())){message('입장권을 사지 못했어요. 마일을 확인해 주세요.');return}
   save();ctx.save();admitted=true;asked=true
   ui.quick.hidden=false;summary()
   message('입장권을 받았어요! 개찰구로 들어가세요.')
  })
  pay.dataset.gatePay='';pay.disabled=short>0&&!ctx.locked()
  ui.button('섬으로 돌아가기',sail).dataset.parkLeave=''
  ui.button('조금 이따 살게요',()=>{}).dataset.parkClose=''
 }
 function toWindow(){
  if(nearTicketWindow(actor.root.position)){actor.root.rotation.y=Math.PI;counter();return}
  path=route(actor.root.position,ticketWindow,walkClear);destination=path.length?toCounter:-1
  if(!path.length)counter()
 }
 function race(){requestRide(4,'bumper')}
 function requestRide(i:number,kind:Attraction){
  if(mode!=='walk')return
  target=i
  const count=ui.count()
  if(count===1){launch(kind,[actor]);return}
  party.create(Math.max(1,Math.floor(ctx.now())),i,kind,count)
  state('wait')
 }
 function launch(kind:Attraction,people:typeof riders){
  playing=kind;riders=people;slot=riders.indexOf(actor)
  if(kind==='bumper'){
   state('race')
   world!.rink.start(actor,people.filter(p=>p!==actor),slot)
  }else if(kind==='coaster'){
   state('coaster')
   world!.coaster.start(people)
  }else{
   if(isRide(kind))world!.sites[target]!.set(kind)
   const ride=world!.frontier.get(target)??world!.sites[target]!.ride()!
   people.forEach(({root},i)=>{
    ride.seats[i]!.add(root)
    root.position.set(0,0,0);root.rotation.set(0,0,0);root.scale.setScalar(.65)
   })
   state('ride')
   ui.hint.textContent=rideNames[kind]
  }
  if(kind!=='bumper')buckle(kind,people)
 }
 function install(i:number,kind:RideKind|null){
  const pad=parkPads[i],p=actor.root.position
  if(kind&&pad&&activePlotBlocked(p.x-pad.x,p.z-pad.z)){message('안전선 밖으로 나온 뒤 놀이기구를 지어 주세요.');go(i);return}
  if(!changeRide(park,i,kind))return
  save()
  target=i
  world!.sites[i]!.set(kind)
  ui.routes(park,go)
  if(kind)state('build')
  else summary()
 }
 function refreshment(){
  ui.dialog('꾸버랜드 간식 수레','가진 티켓 '+park.tickets+'장 · 고른 간식은 바로 먹어요.')
  for(const food of concessions){
   const button=ui.button(food.label+' · 티켓 '+food.cost+'장',()=>{
    if(mode!=='walk'||!buySnack(park,food.kind))return
    order=food.kind
    save()
    state('snack')
    ui.hint.textContent=food.label+' 맛보는 중'
   })
   button.disabled=food.cost>park.tickets
   button.dataset.treat=food.kind
  }
  ui.dismiss()
 }
 function interact(i:number){
  if(ui.card.open||mode!=='walk')return
  target=i
  const fixed=landmark(i)
  if(i===gardenSite.site){
   ui.dialog('바람꽃 전망정원','바다 보면서 잠깐 쉬었다 가요. 바람꽃 정자 밑이 제일 시원해요.')
   ui.button('바다 전망 감상하기',()=>{watch='garden'}).dataset.gardenWatch=''
   ui.dismiss()
  }else if(i===15){
   ui.dialog('별빛 미니열차',ui.voice(15)+' 귀여운 열차를 타고 22초간 공원을 구경해요. 언제든 내리고 시점을 바꿀 수 있어요.')
   ui.button('탑승하기',()=>{world!.railway.start();world!.railway.seat.add(actor.root);actor.root.position.set(0,0,0);actor.root.rotation.set(0,0,0);actor.root.scale.setScalar(.65);state('rail')}).dataset.rail=''
   ui.dismiss()
  }else if(i===13){
   ui.dialog('달빛 귀신의 집',ui.voice(13)+' 18초 동안 귀여운 유령을 만나는 1인칭 산책이에요. 원하면 언제든 나올 수 있어요.')
   ui.button('입장하기',()=>{haunt??=hauntedInterior();actor.root.visible=false;state('haunt')}).dataset.haunt=''
   ui.dismiss()
  }else if(fixed)ui.featured(fixed,()=>requestRide(i,fixed.kind))
  else if(i===8)ui.coaster(()=>requestRide(8,'coaster'))
  else if(i===7){ui.clear();ctx.openBoard()}
  else if(i===petParkSite.site){
   ui.dialog('어린이동산','복슬이와 친구들이 자기만의 놀이를 즐기는 펫 전용 놀이터예요. 유치원에 맡긴 펫은 본섬에 그대로 있어요. 보호자는 펜스 밖에서 무료로 구경해요.')
   ui.button('펫들 구경하기',()=>{watch='pets'}).dataset.petWatch=''
   ui.dismiss()
  }
  else if(i===16){
   ui.dialog('꾸버 동물원',ui.voice(16)+' 기린, 코끼리, 얼룩말이 사는 초원이에요. 먹이는 사육사만 줄 수 있어요!')
   ui.button('동물 구경하기',()=>{watch='zoo';actor.root.rotation.y=-Math.PI/2}).dataset.zooWatch=''
   ui.dismiss()
  }else if(i===17){
   ui.dialog('꽃 축제',ui.voice(17)+' 화단 사이 길을 따라 산책해 보세요.')
   ui.dismiss()
  }
  else if(i===6)refreshment()
  else if(i===4)ui.race(park.best,race)
  else ui.build(park,i,()=>requestRide(i,park.sites[i]!),kind=>install(i,kind))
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
  const until=cuts[i]!-ctx.now()
  if(until>0){message('새 나무까지 '+Math.ceil(until/60000)+'분');return}
  if(!canChop())return
  tree=i
  const resource=parkTrees[i]!,p=actor.root.position
  const near=workStance(p,resource,2.04)
  if(start&&near.inPlace){beginChop();return}
  const goal=start&&Math.hypot(p.x-resource.x,p.z-resource.z)<2.76&&walkClear(near.x,near.z)?near:treeGoal(i)
  path=route(p,goal,walkClear)
  if(!path.length){message('나무 앞까지 가는 길을 찾지 못했어요.');return}
  destination=start?9:5
 }
 function beginChop(){
  const resource=parkTrees[tree]!,p=actor.root.position
  if(!canChop()||!atWorkReach(p,resource,2.04)){message('나무 근처의 빈 공간에서 다시 시도해 주세요.');return}
  actor.root.rotation.y=Math.atan2(resource.x-p.x,resource.z-p.z)
  cutDone=false;state('chop')
  ui.hint.textContent=resource.name+' 베는 중…'
 }
 function go(i:number){
  if(mode!=='walk'||ui.card.open||atTable())return
  if(!admitted){toWindow();return}
  watch=''
  if(i===5){
   const p=actor.root.position,now=ctx.now()
   const nearest=parkTrees.map(({x,z},index)=>({index,d:Math.hypot(x-p.x,z-p.z)}))
    .filter(a=>cuts[a.index]!<=now).sort((a,b)=>a.d-b.d)[0]
   if(nearest)approach(nearest.index,false)
   else message('모든 나무가 자라고 있어요. 남은 시간은 그루터기에서 확인해요.')
   return
  }
  destination=i
  path=route(actor.root.position,parkGoal(i),walkClear)
  if(!path.length){destination=-1;ui.hint.textContent='조금 옮겨서 다시 시도해 주세요.'}
 }
 function talkHost(i:number,choice?:number){
  talking=i
  const key=i+'/'+(choice??'greet'),last=lastLines.get(key)
  const line=choice===undefined?pickParkGreeting(i,Math.random(),last):pickParkReply(i,choice,Math.random(),last)
  lastLines.set(key,line.index);talkMood=line.mood;talkStart=socialTime
  ui.dialog(i===3?'조다현 · 규칙 안내원':'보따 · '+parkHostNames[i],line.text)
  for(const [n,label] of parkQuestions.entries())ui.button(label,()=>talkHost(i,n)).dataset.bottaChoice=String(n)
  if(i===3)ui.button('카드 게임방 안내',()=>{talking=-1;go(7)}).dataset.rulesGuide=''
  ui.button('다음에 또 봐!',()=>{talking=-1}).dataset.parkClose=''
 }
 const nearHost=()=>nearParkHost(actor.root.position,world!.fair.hosts())
 const nearStaff=()=>{const a=nearParkAttendant(actor.root.position);return a&&(a.site>=4||!!park.sites[a.site])?a:undefined}
 ui.back.onclick=leave
 ui.action.onclick=()=>{
  if(atTable())return
  if(mode==='depart'||mode==='haunt'||mode==='rail'){leave();return}
  if(mode==='race'){boost=true;return}
  if(mode==='ride'){stand(target);return}
  if(mode==='ferry'){stand();return}
  if(mode!=='walk')return
  if(watch){watch='';return}
  if(destination>=0){destination=-1;path=[];return}
  const host=nearHost(),staff=nearStaff()
  if(host>=0){talkHost(host);return}
  if(nearPassGuide(actor.root.position)){sayGoodbye();return}
  if(!admitted||nearTicketWindow(actor.root.position)){toWindow();return}
  if(staff){interact(staff.site);return}
  const woodlot=nearTree(actor.root.position)
  if(woodlot>=0){approach(woodlot,true);return}
  if(target===-1)go(4)
  else if(target>=0&&(target<4&&park.sites[target]||target===4||target===8||target===13||target===15||target===16||target===17||!!landmark(target)))go(target)
  else interact(target)
 }
 function walk(dt:number){
  const {x,z}=ui.input(),n=Math.hypot(x,z),p=actor.root.position
  if(time>=hintUntil)ui.hint.textContent=admitted?'':'매표소에서 하루 입장권을 사면 개찰구가 열려요'
  const distance=dt*6.4/Math.max(1,n),a=p.x,b=p.z
  if(n>.1){
   watch=''
   destination=-1;path=[]
   const next=parkFootstep(p,x*distance,z*distance,walkClear)
   p.x=next.x;p.z=next.z
  }else if(destination>=0){
   const q=stride(p,path,dt*(destination>=10||Math.abs(p.x)>37||p.z< -35?14:10))
   p.set(q.x,.04,q.z)
  }
  const step=Math.hypot(p.x-a,p.z-b)
  if(step>.001)actor.root.rotation.y=Math.atan2(p.x-a,p.z-b)
  actor.animate(time,step>.001?1:0,false,step)
  if(destination>=0&&!path.length){
   const i=destination;destination=-1
   if(i===toCounter){actor.root.rotation.y=Math.PI;counter();return}
   if(i===5||i===9){
    const resource=parkTrees[tree]!
    actor.root.rotation.y=Math.atan2(resource.x-p.x,resource.z-p.z)
    if(i===9){beginChop();return}
   }else{
    actor.root.rotation.y=i===6?-Math.PI/2:Math.PI
    interact(i)
   }
  }
  // Coming back out through the turnstile, the guide asks once.
  if(!inCourt(p)&&p.z<court.north-.6)asked=false
  else if(admitted&&!asked&&destination<0&&inCourt(p)&&p.z>court.north+1.1){sayGoodbye();return}
  target=parkPads.findIndex(pad=>Math.hypot(p.x-pad.x,p.z-pad.z)<7.4)
  if(Math.abs(p.x)<8.65&&p.z<=4&&p.z>=1.5)target=4
  for(const n of entrances){
   const q=parkGoal(n)
   if(Math.hypot(q.x-p.x,q.z-p.z)<1.92)target=n
  }
  const i=nearTree(p),fixed=landmark(target)
  const host=nearHost(),staff=nearStaff()
  ui.action.textContent=watch==='garden'?'전망 감상 마치기':watch?'구경 마치기':destination>=0?'걷기 중지':host>=0?'보따 · '+parkHostNames[host]+' 대화':nearPassGuide(p)?'안내원 '+ticketStaff.guide+'에게 말 걸기':!admitted?'입장권 사기 · '+dayPass.cost+'마일':nearTicketWindow(p)?'매표원 '+ticketStaff.seller+'에게 말 걸기':staff?guideVoice(staff.site).name+'에게 말 걸기':i>=0?(cuts[i]!>ctx.now()?'그루터기 보기':parkTrees[i]!.name+' 베기'):
   fixed?rideNames[fixed.kind]+' 타기':
   target===gardenSite.site?'바람꽃 정원 감상':target===petParkSite.site?'어린이동산 구경하기':target===16?'동물원 구경하기':target===17?'꽃 축제 둘러보기':target===15?'별빛 미니열차 타기':target===13?'귀신의 집 입장':target===8?'롤러코스터 타기':target===7?'보드게임 하기':target===6?'간식 사 먹기':target<0?'범퍼카 타러 가기':target===4?'범퍼카 경기':park.sites[target]?rideNames[park.sites[target]!]+' 타기':(target+1)+'번 자리에 짓기'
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
   harvested('wood',3)
   try{islandStorage.setItem(key+'.trees',JSON.stringify(cuts))}catch{temporary=true}
   ctx.save()
  }
  if(elapsed>=farmDuration){
   actor.work('',0)
   state('walk')
   message('목재 +3 · 30마일 획득! 한 시간 뒤에 다시 자라요.')
  }
 }
 let clockTick=2
 function frame(renderer:T.WebGLRenderer,delta:number,peers:readonly Pose[]){
  const {camera,scene,ferry,fair,sites,island,rink}=world!
  const modal=!!document.querySelector('dialog[open]')
  if(modal)ui.clear()
  const now=ctx.now()
  if((clockTick+=delta)>1){clockTick=0;world!.night.setTime(now)}
  boarding(peers,now)
  const shared=party.packet()
  const dt=document.hidden||(!shared&&modal)?0:Math.min(delta,.25)
  const rideTime=shared?.start?Math.max(0,(now-shared.start)/1000):elapsed+dt
  const board=boardingStage(rideTime),rideClock=board.ride
  camera.fov=44;camera.far=185;camera.up.copy(up)
  time+=dt;elapsed+=dt
  if(mode==='haunt'){
   world!.followers.clear()
   ui.info.textContent='달빛 귀신의 집 · '+Math.max(0,Math.ceil(hauntDuration-elapsed))+'초'
   ui.hint.textContent='1인칭 산책 · 언제든 나가기'
   if(haunt!.tick(elapsed,renderer)){stand(13);message('귀신의 집 완주! 유령 친구들이 인사했어.')}
   return
  }
  const aspect=camera.aspect=viewRatio()
  camera.updateProjectionMatrix()
  const view=(x:number,y:number,z:number,d:number,v:number,w:number)=>{
   look.set(x,y,z);eye.set(x,y+d*v,z+d*w)
  }
  island.tick(time)
  if(mode!=='ferry'&&mode!=='depart'){ferry.tick(time,1,false);ferry.sign.visible=false}
  let gate=1
  sites.forEach((s,i)=>s.tick(time,mode==='build'&&i===target?elapsed:undefined,mode==='ride'&&i===target?rideClock:undefined))
  if(mode!=='race')rink.idle(time)
  peerClock+=delta
  const present=remoteVisitors({world:world!,actor,riders,peers,now,mode,walkers,peerClock})
  const p=actor.root.position
  world!.weather(p.x,p.z,true,p.y)
  world!.frontier.tick(time,mode==='ride'?target:-1,rideClock,actor.root.parent===scene?p:undefined)
  world!.railway.tick(mode==='rail'?elapsed:0)
  if(mode==='ferry'||mode==='depart'){
   const leaving=mode==='depart',result=ferryFrame({world:world!,actor,path,elapsed,time,ui,focus,look,eye,dt,aspect,leaving})
   gate=result.shore;elapsed=result.elapsed
   if(result.finished){if(leaving)leave();else stand()}
  }else if(mode==='rail'){
   actor.root.visible=ui.angle()===0;actor.ridePose(elapsed,identity)
   camera.fov=ui.angle()===1?(aspect<.7?76:66):44
   world!.railway.camera(ui.angle()===1,aspect,eye,look)
   ui.info.textContent='별빛 미니열차 · '+Math.max(0,Math.ceil(railDuration-elapsed))+'초'
   if(elapsed>=railDuration){stand(15);message('별빛 열차 한 바퀴 완주!')}
  }else if(mode==='snack'){
   actor.animate(time,0,false)
   actor.snack({kind:order,age:elapsed})
   const u=tastingFocus(elapsed),d=Math.max(16,9.2/aspect)
   actor.root.rotation.y=-.32
   look.set(p.x,1,p.z-3.25).lerp(focus.set(p.x-Math.min(.48,.281*aspect),1.03,p.z),u)
   eye.set(p.x,1+d*.724,p.z-2.76+d*.934).lerp(focus.set(p.x+1.37,1.72,p.z+Math.max(3.82,2.73/aspect)),u)
   if(elapsed>=snackDuration){actor.animate(time,0,false);state('walk')}
  }else if(mode==='race'){
   const {x,z}=ui.input()
   const remotes=shared?.members.map(id=>{
    const peer=peers.find(p=>p.role===id)
    return peer&&party.match(peer)?.bumper
   })
   const result=rink.step(dt,x,z,boost,remotes,ui.angle())
   camera.fov=ui.angle()===1?78:ui.angle()===2?63:44
   boost=false
   ui.info.textContent=Math.ceil(result.remaining)+'초 · '+result.score+'점'
   ui.action.disabled=!result.boostReady
   ui.action.textContent=result.boostReady?'부스트':'충전 중'
   if(elapsed>4)ui.hint.textContent=''
   view(0,.4,-5,Math.max(21,25/aspect)*rinkScale*1.08,.858,.61)
   rink.camera(ui.angle(),eye,look)
   if(result.done&&!lastFrame)lastFrame=now
   if(result.done&&(!shared||slot>0||now-lastFrame>=2500)&&!ui.card.open){
    const earned=earnTickets(park,result.score)
    save();stand(4)
    ui.race(park.best,race,result.score,earned)
   }
  }else if(mode==='coaster'){
   // Boarding is watched from the platform beside the rider's car, under
   // the station roof; the chosen view takes over once the train leaves.
   const ride=world!.coaster.tick(rideClock,slot,board.id==='go'?ui.angle():2,camera,eye,look)
   if(board.id!=='go'){
    actor.root.getWorldPosition(focus)
    const gate=parkGoal(8),side=new T.Vector3(gate.x-focus.x,0,gate.z-focus.z).normalize()
    look.copy(focus);look.y+=.75
    // Step back along the platform so the canopy posts stay out of frame.
    const along=new T.Vector3(-side.z,0,side.x)
    eye.copy(look).addScaledVector(side,2.6).addScaledVector(along,2.2);eye.y+=1.1
    camera.fov=55;camera.up.copy(up)
   }
   for(const r of riders)r.ridePose(rideClock,identity,board.sit)
   walkIn(riders,board,parkGoal(8),time,focus)
   closeBelts(board.bar)
   const prep=boardingHud('coaster',board,rideTime,8)
   ui.info.textContent=prep||Math.round(ride.speed*3.6)+' km/h · '+riders.length+'인'
   if(ride.done){stand(8);message('한 바퀴 완주!')}
  }else if(mode==='ride'){
   const fixed=world!.frontier.get(target),site=fixed??sites[target]!.ride()!
   const spin=playing==='carousel'
   for(const r of riders){
    r.root.visible=r!==actor||ui.angle()===0||board.id!=='go'
    r.ridePose(rideClock,identity,board.sit)
   }
   walkIn(riders,board,parkGoal(target),time,focus)
   closeBelts(board.bar)
   const prep=boardingHud(playing,board,rideTime,target)
   if(prep)ui.info.textContent=prep
   else if(ui.info.textContent.includes('탑승 준비'))ui.info.textContent=rideNames[playing as RideKind]+' · '+riders.length+'인'
   actor.root.getWorldPosition(focus)
   site.root.getWorldPosition(look)
   const dx=focus.x-look.x,dz=focus.z-look.z
   look.lerp(focus,spin?.95:.65);look.y=focus.y+.85
   if(fixed){
    const tower=playing==='tower',dist=Math.max(tower?6.8:8.4,4.7/aspect)
    look.lerp(focus,.43);look.y=focus.y+.71
    eye.set(dx,tower?.48+focus.y*.046:1.97,dz).normalize().multiplyScalar(dist).add(look)
   }else if(spin)eye.copy(look).add(new T.Vector3(dx,.62,dz).normalize().multiplyScalar(5.6))
   else eye.copy(look).add(new T.Vector3(1.96,1.8,Math.max(9.7,6.4/aspect)))
   if(ui.angle()&&board.id==='go'){
    rideEyes(playing as 'wheel'|'carousel'|'ship'|'tower'|'cups'|'swing',site.seats[slot]!,actor.root.position.x,camera,eye,look)
   }
  }else if(mode==='build'){
   const base=parkPads[target]!
   const k=Math.min(1,elapsed/constructionSeconds)
   actor.animate(time,0,true)
   ui.hint.textContent='놀이기구 조립 중 · '+Math.floor(k*100)+'%'
   view(base.x,3.46,base.z,Math.max(15,13/aspect),.52,1)
   if(k>=1){state('walk');interact(target)}
  }else{
   if(mode==='chop')chop(ctx.now())
   else if(mode==='walk'&&!modal&&!atTable())walk(dt)
   // Closer and lower than the island camera so the rides tower over people.
   const distance=Math.max(13.5,7.6/aspect)
   parkWorkMix=T.MathUtils.damp(parkWorkMix,mode==='chop'?1:0,5,delta)
   view(p.x,.7,p.z-3.25*(1-parkWorkMix),distance,.6,1.02)
   if(parkWorkMix>.001){
    const yaw=angleDelta(frontWorkView(actor.root.rotation.y,0),0)*parkWorkMix
    eye.x=look.x+distance*1.02*Math.sin(yaw);eye.z=look.z+distance*1.02*Math.cos(yaw)
   }
  }
  if(watch&&mode==='walk')watchView(watch,eye,look,aspect)
  petVisitorsFrame({world:world!,actor,peers,present,petVisitors:ctx.petVisitors?.()??travelPetVisitors({role:seatRole(ctx.seat())}),mode,watchPets:watch==='pets',dt,time,now,walkClear})
  if(!ui.card.open)talking=-1
  socialTime+=document.hidden?0:Math.min(delta,.25)
  const walking=mode==='walk'||mode==='chop'||mode==='wait'||mode==='depart'&&path.length?p:undefined
  fair.tick(time,gate,walking,socialTime,talking,talkMood,socialTime-talkStart)
  world!.attendants(socialTime,walking,entryActive,(mode==='ride'||mode==='coaster')&&board.check>0?{site:mode==='coaster'?8:target,k:board.check}:undefined)
  world!.tickets(socialTime,actor.root.parent===scene?actor.root.position:undefined,admitted)
  world!.zoo(socialTime,camera.position,walking??null)
  island.timber(cuts,mode==='chop'?tree:-1,elapsed,ctx.now())
  bonk(peers,riders,(mode==='ride'||mode==='coaster')&&board.id==='go',rideClock,dt,eye,look);if(mode==='ride'||mode==='coaster'||mode==='rail')see(!actor.root.visible,mode==='rail'?[]:riders,actor,camera,eye,look,dt)
  camera.updateProjectionMatrix()
  if(mode==='walk'&&!watch)world!.sight.adjust(eye,look,p,delta)
  else world!.sight.reset()
  camera.position.copy(eye)
  camera.lookAt(look)
  const fog=scene.fog
  if(mode==='coaster'&&ui.angle()===3)scene.fog=null
  const wasVisible=actor.root.visible
  if(watch==='pets'&&mode==='walk')actor.root.visible=false
  // A full-screen card table hides the park: leave the whole GPU to it.
  try{if(!document.querySelector('dialog.at-table[open]'))renderer.render(scene,camera)}finally{actor.root.visible=wasVisible;scene.fog=fog}
 }
 return {chatView:()=>world?.camera,speaker:(role:number)=>world?.actors.get(role)?.root,open,enter,frame,packet,snack:()=>mode==='snack'?{kind:order,age:elapsed}:undefined,walking:()=>mode==='walk'||mode==='snack'||!!party.packet(),point:()=>actor.root}
}
