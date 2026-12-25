import * as T from 'three'
import {batch,box,group,shape} from './toys.ts'
import {span,rise} from '../world/harbor.ts'
import {station,canBoardCity,cityBuildings,cityEntry,cityClear,cityStep,railMotion} from '../world/city.ts'
import {stationWorksite} from './station-worksite.ts'
import {commuterTerminal} from './station-terminal.ts'
import {guestStyle} from './guest-style.ts'
import {friend} from './friends.ts'
import {applyAvatar} from './player-avatar.ts'
import {dressPlayer} from './player-clothes.ts'
import type {Pose} from '../world/pair.ts'
import {cityRail,districtAt,cityStory,CityTour,stopNear,cameraView,type StopId} from '../world/city-district.ts'
import {cityDistrict} from './city-district.ts'
import {cityJourney,journeySeconds} from './city-journey.ts'
import {cityMetro} from './city-metro.ts'
import {cityWalkersView} from './city-walkers.ts'
import {nightGrade,nightGlow,keyLight} from './nightfall.ts'
import {CityTrafficFlow,cityFleet} from '../world/city-traffic.ts'
import {cityFleetView} from './city-vehicles.ts'
import {cityResidents} from './city-residents.ts'
import {cutawayView} from './city-kit.ts'
import {travelPetFollowers} from './travel-pet-follow.ts'
import {travelArrivalPoint} from '../world/travel-companion.ts'
import {parkPetVisitors,type PetVisitor} from '../world/park-pet-play.ts'
import {CityPlay,cityToyCars} from '../world/city-play.ts'
import {cityPlayView} from './city-play.ts'
import {CityFlight,cityHelipad} from '../world/city-flight.ts'
import {cityFlightView} from './city-flight.ts'

const cream=0xffeed6,wood=0xa76a48,roof=0xb85b43,teal=0x367f82,ink=0x35495c,trim=0xe9f1f2
function sign(parent:T.Object3D,text:string,x:number,y:number,z:number,w=3){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128
 const ctx=canvas.getContext('2d')!;ctx.fillStyle='#fff4d7';ctx.fillRect(0,0,512,128)
 ctx.fillStyle='#334b55';ctx.font='bold 62px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,65,480)
 const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),side:T.DoubleSide})
 const mesh=new T.Mesh(new T.PlaneGeometry(w,w/4),material)
 mesh.position.set(x,y,z);parent.add(mesh)
}
function track(p:T.Object3D,z:number,length:number){
 for(let x=-length/2+.5;x<length/2;x+=.85)box(p,0x80625a,x,.09,z,.25,.12,1.7)
 for(const d of [-.65,.65])box(p,0xa1aeb8,0,.145,z+d,length,.13,.085)
}
function train(p:T.Object3D,x:number,z:number,color:number,modern:boolean){
 const root=group(p,x,.32,z),g=group(root)
 const wheelModel=new T.CylinderGeometry(.29,.29,.15,12)
 for(let car=0;car<(modern?3:2);car++){
  const u=-car*4.6
  box(g,color,u,.91,0,4.25,1.65,1.55)
  box(g,cream,u,1.7,0,4.1,.24,1.62)
  for(const side of [-1,1]){
   for(let k=-1;k<=1;k++)box(g,0x456475,u+k*1.05,1.17,side*.78,.74,.6,.05)
   box(g,0xffda9d,u,.49,side*.788,4.1,.12,.04)
   for(const wheel of [-1.32,1.32])shape(g,wheelModel,ink,u+wheel,.14,side*.64).rotation.x=Math.PI/2
  }
  box(g,0x4a6676,u+2.17,1.16,0,.09,.69,1.13)
  for(const s of [-1,1])box(g,0xffe4a7,u+2.22,.59,s*.48,.10,.21,.24)
 }
 batch(g);return root
}
export function countryStation(home:T.Scene){
 const site=group(home,station.x/span,0,station.z/span)
 site.scale.set(1/span,1/rise,1/span)
 site.name='country-train-terminal'
 if(!canBoardCity()){
  stationWorksite(site)
  sign(site,'꾸익역 · 공사 중',0,1.65,2.87,3.2)
  sign(site,'열차 운행 중단',0,2.42,.65,2.7)
  return site
 }
 commuterTerminal(site)
 const rails=group(site);track(rails,-2.72,7.2);batch(rails)
 sign(site,'꾸익역',0,2.76,2.43,2.65)
 sign(site,'미래도시행',0,2.17,1.03,1.65)
 const local=train(site,1.64,-2.58,teal,false);local.scale.setScalar(.65)
 return site
}

function cityScene(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.1,260)
 // Sky dome, haze and sea come with the district (city-sky.ts).
 const sky=new T.HemisphereLight(0xfff7e7,0xb6c9de,2.05),sun=new T.DirectionalLight(0xffead5,2.2)
 sun.position.set(-15,30,18);scene.add(sky,sun)
 // The district (streets, buildings, garden, promenade and station viaduct)
 // is built in city-district.ts from the same footprints the rules use.
 const district=cityDistrict(scene)
 const walkers=cityWalkersView(scene),flow=new CityTrafficFlow()
 const metro=cityMetro(),rail=metro.root;rail.position.set(0,3.42,cityRail.z);scene.add(rail)
 const cars=cityFleetView(scene)
 const actors=new Map<number,ReturnType<typeof friend>>()
 const person=(role:number)=>{
  if(!actors.has(role)){const actor=friend(scene,role%2===1);if(role===2||role===3)guestStyle(actor.root,role);actors.set(role,actor)}
  return actors.get(role)!
 }
 const residents=cityResidents(scene)
 const journey=cityJourney()
 const followers=travelPetFollowers(scene,.85)
 const play=new CityPlay(),playView=cityPlayView(scene,play),flight=new CityFlight(),flightView=cityFlightView(scene,flight)
 // Day and night on the island's Korean clock: sky, sea, light, lamps, signs.
 const glow=nightGlow(scene),grade=nightGrade(Date.now()),key=new T.Vector3()
 function setTime(epochMs:number){
  nightGrade(epochMs,grade)
  sky.color.copy(grade.sky);sky.groundColor.copy(grade.ground);sky.intensity=2.05*grade.skyI
  sun.color.copy(grade.sun);sun.intensity=2.2*grade.sunI;sun.position.copy(keyLight(grade,key)).multiplyScalar(40)
  district.night(grade);glow(grade.night)
 }
 setTime(Date.now())
 return {setTime,scene,camera,rail,metro,walkers,flow,cars,person,actors,district,residents,journey,followers,play,playView,flight,flightView}
}
type Options={sellReturn?:(go:()=>void)=>void,role:()=>number,avatar:()=>string|undefined,wearing:()=>number,hat:()=>number|undefined,online:boolean,petVisitors?:()=>readonly PetVisitor[],openChat:()=>void,reset:()=>void,leave:()=>void}
export function cityTour(ctx:Options){
 let world:ReturnType<typeof cityScene>|undefined
 let mode:'idle'|'outbound'|'city'|'inbound'='idle',elapsed=0,started=0
 let point={...cityEntry},yaw=0,px=0,pz=0,pointer=-1
 const keys=new Set<string>(),hud=document.createElement('section')
 hud.id='futureCity';hud.hidden=true
 hud.innerHTML='<style>body.city-playing #game>:not(canvas,.speech){visibility:hidden!important}body.city-playing #game .speech{z-index:21}#futureCity{position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui,sans-serif;color:#405267}#futureCity[hidden],#futureCity [hidden]{display:none!important}#futureCity .citybar{position:absolute;top:12px;left:12px;right:12px;display:flex;justify-content:space-between;align-items:start;gap:6px}#futureCity output{border-radius:22px;background:#fff7df;padding:12px;font-weight:800;max-width:60vw}#futureCity button{pointer-events:auto;background:#327a80;color:white;border:2px solid #fff2dc;border-radius:22px;font-weight:bold;padding:12px;min-height:42px}#futureCity .citypad{position:absolute;bottom:22px;left:18px;width:98px;height:98px;border-radius:50%;border:3px solid white;background:#fff5d9a5;pointer-events:auto;touch-action:none;display:grid;place-items:center}#futureCity i{display:block;width:44px;height:44px;border-radius:50%;background:#327a80;border:3px solid white}#futureCity .cityhint{position:absolute;bottom:24px;right:15px;max-width:55vw;background:#203e55dd;color:white;border-radius:15px;padding:9px;text-align:right}#futureCity output small{display:block;font-weight:700;font-size:.82em;color:#5a7182;margin-top:3px}#futureCity .citytalk{position:absolute;left:50%;bottom:136px;transform:translateX(-50%);width:min(560px,calc(100vw - 36px));margin:0;background:#fffaf0;border:3px solid #f1d9a8;border-radius:22px;padding:14px 18px;box-shadow:0 6px 0 #d9b98055;line-height:1.5;color:#3c4f5e}#futureCity .citytalk b{display:inline-block;background:#327a80;color:#fff;border-radius:12px;padding:2px 10px;margin-bottom:5px;font-size:.9em}#futureCity .citytalk span{display:block}#futureCity [data-city-talk]{position:absolute;right:15px;bottom:78px;background:#f6b94a;color:#4a3420}#futureCity [data-city-skip]{position:absolute;right:15px;bottom:24px;background:#203e55dd}@media (max-width:600px){#futureCity .citytalk{bottom:150px}#futureCity .cityhint{display:none}}</style><div class="citybar"><output></output><div><button type="button" data-city-chat>대화 · C</button> <button type="button" data-city-return>꾸익역 행 열차</button></div></div><div class="citypad"><i></i></div><span class="cityhint">방향키 / WASD · 산책 · E 이야기</span><p class="citytalk" hidden><b></b><span></span></p><button type="button" data-city-talk hidden></button><button type="button" data-city-skip hidden>빨리 가기 ▸</button>'
 document.body.append(hud)
 const gameHud=document.createElement('div');gameHud.className='city-play-tools';gameHud.hidden=true
 gameHud.innerHTML=`<style>#futureCity .city-play-tools{position:absolute;right:12px;top:104px;width:min(270px,80vw);padding:9px;border:2px solid #f5e3b7;border-radius:18px;background:#fff8e9f2;color:#405267;box-shadow:0 4px #b1a88e44;pointer-events:auto}#futureCity .city-play-tools strong{font-size:14px;color:#3b7780}#futureCity .city-stars{display:block;letter-spacing:3px;font-size:20px;color:#cb903d;line-height:1.3}#futureCity .city-play-note{display:block;min-height:2.6em;font-size:12px;line-height:1.3;margin:4px 0;word-break:keep-all}#futureCity .city-play-actions{display:flex;gap:5px}#futureCity .city-play-actions button{min-height:42px;flex:1;font-size:12px;padding:7px 4px;background:#578ea1;border-radius:12px}#futureCity .city-play-actions button:disabled{background:#b7bebf;color:#5c696f;opacity:.9}#futureCity [data-city-bonk]{background:#c47883}@media(max-width:600px){#futureCity .city-play-tools{top:148px;right:8px;width:178px;padding:6px}#futureCity .city-stars{font-size:17px}#futureCity .city-play-note{font-size:11px;min-height:2.6em}#futureCity .city-play-actions button{font-size:11px}}</style><strong>장난 순찰대 · 놀이터</strong><span class="city-stars" aria-live="polite"></span><span class="city-play-note"></span><div class="city-play-actions"><button type="button" data-city-car>차 타기 · F</button><button type="button" data-city-bonk>뿅망치 · H</button></div>`
 hud.append(gameHud)
 const heliButton=document.createElement('button');heliButton.type='button';heliButton.dataset.cityHeli='';heliButton.style.cssText='width:100%;min-height:42px;margin-top:4px;font-size:12px;background:#548e83';heliButton.textContent='남쪽 헬기장 · L';gameHud.append(heliButton)
 function heliAction(){
  if(mode!=='city'||!world||document.querySelector('dialog[open]'))return
  const f=world.flight
  if(f.active)f.returnToPad()
  else if(f.board(point,world.play.stars,!!world.play.riding)){point={...cityHelipad};reset()}
 }
 heliButton.onclick=heliAction
 const carButton=gameHud.querySelector<HTMLButtonElement>('[data-city-car]')!,bonkButton=gameHud.querySelector<HTMLButtonElement>('[data-city-bonk]')!,stars=gameHud.querySelector<HTMLSpanElement>('.city-stars')!,playNote=gameHud.querySelector<HTMLSpanElement>('.city-play-note')!
 function carAction(){
  if(mode!=='city'||!world||world.flight.active||document.querySelector('dialog[open]'))return
  const c=world.play.riding?world.play.exit():world.play.enter(point)
  if(c){point=c;yaw=world.play.car()?.yaw??yaw;reset()}
 }
 function bonkAction(){
  if(mode!=='city'||!world||world.flight.active||document.querySelector('dialog[open]'))return
  if(world.play.bonkPolice(point)){yaw=Math.atan2(world.play.police.x-point.x,world.play.police.z-point.z);reset()}
 }
 carButton.onclick=carAction;bonkButton.onclick=bonkAction
 function showPlay(play:CityPlay){
  const near=play.nearCar(point),riding=play.riding
  const label=riding?'차 내리기 · F':near?cityToyCars.find(c=>c.id===near.id)!.name+' · F':'차 타기 · F'
  if(carButton.textContent!==label)carButton.textContent=label;carButton.disabled=!riding&&!near
  bonkButton.disabled=!play.canBonk(point)||!!world?.flight.active
  carButton.disabled ||= !!world?.flight.active
  const f=world!.flight
  heliButton.textContent=f.active?(f.phase==='tour'?'헬기장 착륙 · L':f.phase==='lift'?'구름 위로…':'착륙장으로 돌아가는 중'):'남쪽 헬기장 · L'
  heliButton.disabled=f.active?f.phase!=='tour':!f.canBoard(point,play.stars,!!riding)
  gameHud.dataset.flight=f.phase
  const score='★'.repeat(play.stars)+'☆'.repeat(5-play.stars)
  if(stars.textContent!==score)stars.textContent=score
  stars.setAttribute('aria-label','장난 별 '+play.stars+'/5')
  const msg=play.message+(play.quiet>0?' · 쉬어가기 '+Math.ceil(7-play.quiet)+'초':'')
  if(playNote.textContent!==msg)playNote.textContent=msg
  gameHud.dataset.stars=String(play.stars);gameHud.dataset.riding=riding??''
 }
 const chat=hud.querySelector<HTMLButtonElement>('[data-city-chat]')!,back=hud.querySelector<HTMLButtonElement>('[data-city-return]')!,title=hud.querySelector('output')!,pad=hud.querySelector<HTMLDivElement>('.citypad')!,knob=pad.querySelector('i')!
 const talkBox=hud.querySelector<HTMLParagraphElement>('.citytalk')!,talkWho=talkBox.querySelector('b')!,talkLine=talkBox.querySelector('span')!
 const talkButton=hud.querySelector<HTMLButtonElement>('[data-city-talk]')!,skip=hud.querySelector<HTMLButtonElement>('[data-city-skip]')!,hint=hud.querySelector<HTMLSpanElement>('.cityhint')!
 // The map-piece story lasts for this play session; city visits are never saved.
 const tour=new CityTour()
 const lens={x:5,y:10,z:10}
 let greeted=false,said={x:0,z:0},sayUntil=0,nearby:StopId|undefined
 function say(who:string,line:string,hold=9){talkWho.textContent=who;talkLine.textContent=line;talkBox.hidden=false;said={...point};sayUntil=elapsed+hold}
 function talk(){
  if(mode!=='city'||!nearby||world?.play.riding||world?.flight.active)return
  const r=tour.talk(nearby);say(r.who,r.line,12)
 }
 talkButton.onclick=talk
 skip.onclick=()=>{if(mode==='outbound'||mode==='inbound')started=elapsed-journeySeconds}
 const waiting=(id:StopId)=>id==='station'?!greeted||tour.pieces()===3&&!tour.complete():id==='archive'?tour.pieces()===3&&!tour.complete():!tour.has(id)
 const open=()=>mode!=='idle',walking=()=>mode==='city'
 function reset(){keys.clear();px=pz=0;pointer=-1;knob.style.transform='none'}
 function depart(){if(mode!=='city')return;mode='inbound';world?.flight.reset();started=elapsed;reset()}
 const goHome=()=>{if(mode!=='city')return;reset();if(ctx.sellReturn)ctx.sellReturn(depart);else depart()}
 back.onclick=goHome
 chat.hidden=false;chat.onclick=()=>{reset();ctx.openChat()}
 function drag(e:PointerEvent){
  if(e.pointerId!==pointer)return
  const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,n=Math.max(30,Math.hypot(x,z))
  px=x/n;pz=z/n;knob.style.transform='translate('+px*24+'px,'+pz*24+'px)'
 }
 pad.onpointerdown=e=>{pointer=e.pointerId;pad.setPointerCapture(pointer);drag(e)}
 pad.onpointermove=drag;pad.onlostpointercapture=reset
 window.addEventListener('blur',reset)
 window.addEventListener('keydown',e=>{
  if(!open()||document.querySelector('dialog[open]'))return
  if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();goHome()}
  else if(e.code==='KeyF'||e.code==='KeyH'||e.code==='KeyL'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){if(e.code==='KeyF')carAction();else if(e.code==='KeyH')bonkAction();else heliAction()}}
  else if(e.code==='KeyE'||e.code==='Space'||e.code==='Enter'){e.preventDefault();e.stopImmediatePropagation();if(mode==='city')talk();else skip.click()}
  else if(/^(Key[WASD]$|Arrow)/.test(e.code)){e.preventDefault();e.stopImmediatePropagation();keys.add(e.code)}
 },true)
 window.addEventListener('keyup',e=>keys.delete(e.code),true)
 function enter(){
  if(!canBoardCity()||open())return
  world??=cityScene();point=travelArrivalPoint(cityEntry,ctx.role(),cityClear);yaw=Math.PI;elapsed=started=0
  world.play.reset();world.flight.reset();gameHud.hidden=true
  mode='outbound';hud.hidden=false;document.body.classList.add('city-playing');ctx.reset();reset()
 }
 function finish(){mode='idle';hud.hidden=true;gameHud.hidden=true;document.body.classList.remove('city-playing');ctx.reset();reset();ctx.leave()}
 const upright=new T.Quaternion()
 let clockTick=0
 function frame(renderer:T.WebGLRenderer,dt:number,clock:number,peers:readonly Pose[]){
  if(!world||!open())return
  elapsed+=Math.min(.2,dt)
  const {setTime,scene,camera,rail,metro,walkers,flow,cars,actors,person,district,residents,journey,followers,play,playView,flight,flightView}=world
  if(mode!=='city'&&elapsed-started>=journeySeconds){
   if(mode==='inbound'){finish();return}
   mode='city'
   if(!greeted){greeted=true;say('미래도시 이야기',cityStory.intro,10)}
  }
  if(!open())return
  const travelNow=mode!=='city'
  gameHud.hidden=travelNow
  back.disabled=!walking();pad.hidden=!walking();chat.disabled=false;skip.hidden=!travelNow;hint.hidden=travelNow
  // The trip has its own staged scene: platform, island fields, sea viaduct, city.
  if(travelNow){
   talkBox.hidden=true;talkButton.hidden=true
   // The player rides the observation car, dressed as they are, waving.
   const rider=person(ctx.role())
   actors.forEach(a=>{a.root.visible=a===rider})
   journey.ride(rider.root)
   followers.aboard(rider.root.parent!,ctx.petVisitors?.()??parkPetVisitors({role:ctx.role()}),clock,true)
   applyAvatar(rider.root,ctx.avatar());dressPlayer(rider.root,ctx.wearing(),ctx.hat());rider.animate(clock,0,true,0)
   const caption=journey.frame((elapsed-started)/journeySeconds,mode==='inbound',clock,innerWidth/innerHeight)
   title.innerHTML=(mode==='outbound'?'미래도시행 열차':play.captured?'장난 추방 · 꾸익역행 열차':'꾸익역행 열차')+'<small>'+caption+'</small>'
   renderer.render(journey.scene,journey.camera);return
  }
  district.tick(clock)
  if((clockTick+=dt)>1){clockTick=0;setTime(Date.now())}
  const train=railMotion(clock);rail.position.x=train.x;metro.tick(dt,train.doorsOpen)
  // Drivers stop for the player and anyone else visiting the city on foot.
  const people=[...(flight.active?[]:[point]),...play.cars,...peers.filter(p=>p.zone==='travel'&&p.city).map(p=>({x:p.x,z:p.z}))]
  const live=flow.step(clock,dt,people);cars.tick(clock,live);walkers.tick(clock)
  const traffic=live.flatMap((v,i)=>v.visible?[-1,0,1].map(side=>({x:v.x+Math.sin(v.yaw)*side*cityFleet[i]!.length*.34,z:v.z+Math.cos(v.yaw)*side*cityFleet[i]!.length*.34})):[])
  const role=ctx.role(),me=person(role)
  if(me.root.parent!==scene){journey.ride();scene.add(me.root);me.root.scale.setScalar(1)}
  actors.forEach(a=>{a.root.visible=false})
  const pressed=(k:string,a:string)=>Number(keys.has('Key'+k)||keys.has('Arrow'+a))
  if(document.querySelector('dialog[open]'))reset()
  const dx=px+pressed('D','Right')-pressed('A','Left'),dz=pz+pressed('S','Down')-pressed('W','Up')
  const inFlight=flight.active
  const next=inFlight?flight.tick(dx,dz,dt):play.riding?play.drive(dx,dz,dt,traffic)??point:play.walk(point,dx,dz,dt),d=Math.hypot(next.x-point.x,next.z-point.z)
  if(inFlight)yaw=flight.yaw;else if(play.riding)yaw=play.car()!.yaw;else if(d>.001)yaw=Math.atan2(next.x-point.x,next.z-point.z)
  point=next
  // Native dialogs pause the local toy chase; the city never changes a save.
  if(!flight.active&&!document.querySelector('dialog[open]'))play.tick(point,dt)
  if(play.captured){depart();return}
  playView.tick(clock,{...point,yaw});flightView.tick(clock);showPlay(play)
  me.root.position.set(point.x,flight.active?flight.y+.7:play.riding?.48:.12,point.z);me.root.rotation.y=yaw;me.root.scale.setScalar((flight.active||play.riding)?.53:1);me.root.visible=true
  applyAvatar(me.root,ctx.avatar());dressPlayer(me.root,ctx.wearing(),ctx.hat())
  if(flight.active||play.riding)me.ridePose(clock,upright);else me.animate(clock,d>.001?1:0,false,d)
  const owners=flight.active?[]:[{root:me.root,pets:ctx.petVisitors?.()??parkPetVisitors({role})}]
  for(const p of peers){
   if(p.zone!=='travel'||!p.city||!cityClear(p.x,p.z)||p.role===role)continue
   const other=person(p.role),d=Math.hypot(p.x-other.root.position.x,p.z-other.root.position.z)
   other.root.visible=true;other.root.position.set(p.x,.12,p.z);other.root.rotation.y=p.yaw
   applyAvatar(other.root,p.avatar);dressPlayer(other.root,p.wearing,p.hat);other.animate(clock,d>.03?1:0,false,Math.min(d,.25))
   owners.push({root:other.root,pets:parkPetVisitors(p)})
  }
  followers.walk(owners,dt,clock,cityClear)
  // Ease toward a view whose eye is clear of buildings (see cameraView).
  const view=cameraView(point.x,point.z),ease=1-Math.exp(-dt*5)
  lens.x+=((flight.active?12:view.dx)-lens.x)*ease;lens.y+=((flight.active?flight.y+20:view.dy)-lens.y)*ease;lens.z+=((flight.active?20:view.dz)-lens.z)*ease
  camera.position.set(point.x+lens.x,lens.y,point.z+lens.z);camera.lookAt(point.x,flight.active?flight.y-4:1.2,point.z)
  cutawayView.eye.value.copy(camera.position);cutawayView.player.value.set(point.x,.12,point.z)
  residents.tick(clock,point,waiting)
  const near=stopNear(point.x,point.z)
  nearby=near?.id
  talkButton.hidden=!near||!!play.riding||flight.active
  if(near){const name=near.who.split(' ').pop()!,end=(name.charCodeAt(name.length-1)-0xac00)%28;talkButton.textContent=name+(end?'과':'와')+' 이야기 · E'}
  if(!talkBox.hidden&&(elapsed>sayUntil||Math.hypot(point.x-said.x,point.z-said.z)>6))talkBox.hidden=true
  title.innerHTML=flight.active?'구름 관광 비행<small>방향키 / 조이스틱 · L 착륙</small>':'미래도시 · '+districtAt(point.x,point.z)+'<small>'+tour.goal()+'</small>'
  // Portrait phones get a wider lens so the street around the player stays in view.
  camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?58:43;camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 return {enter,open,walking,frame,chatView:()=>world?.camera,speaker:(role:number)=>world?.actors.get(role)?.root,point:()=>world?.flight.active?({x:cityHelipad.x,y:.12,z:cityHelipad.z,yaw}):({x:point.x,y:.12,z:point.z,yaw})}
}
