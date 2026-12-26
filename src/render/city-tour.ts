import * as T from 'three'
import {canBoardCity,cityClear,cityEntry} from '../world/city.ts'
import {barber,cityStory,CityTour,districtAt,nearBarber,stopNear,type StopId} from '../world/city-district.ts'
import {cameraView} from '../world/city-camera.ts'
import {cityHelipad} from '../world/city-flight.ts'
import type {Pose} from '../world/pair.ts'
import {bodyCircles,rideSpec} from '../world/city-rides.ts'
import {travelArrivalPoint} from '../world/travel-companion.ts'
import {travelPetVisitors,type TravelPetVisitor} from '../world/travel-pet-visitors.ts'
import {barberSalon,type HairChoice} from './barber-salon.ts'
import {cityHud} from './city-hud.ts'
import {journeySeconds} from './city-journey.ts'
import {cutawayView} from './city-kit.ts'
import {cityScene,seats} from './city-scene.ts'
import {selectedWorld} from './island-storage.ts'
import {applyAvatar} from './player-avatar.ts'
import {dressPlayer} from './player-clothes.ts'

export type CityOptions={sellReturn?:(go:()=>void)=>void,role:()=>number,avatar:()=>string|undefined,hair?:HairChoice,wearing:()=>number,hat:()=>number|undefined,online:boolean,petVisitors?:()=>readonly TravelPetVisitor[],openChat:()=>void,reset:()=>void,leave:()=>void}
const withPartner=(name:string)=>{const end=(name.charCodeAt(name.length-1)-0xac00)%28;return name+(end?'과':'와')+' 이야기 · E'}
export function cityTour(ctx:CityOptions){
 let world:ReturnType<typeof cityScene>|undefined,salon:(()=>void)|undefined
 let mode:'idle'|'outbound'|'city'|'inbound'='idle',elapsed=0,started=0
 let point={...cityEntry},yaw=0,px=0,pz=0,pointer=-1
 const keys=new Set<string>(),hud=cityHud(),{root,pad,knob,talkBox,buttons}=hud
 // The map-piece story lasts for this play session; city visits are never saved.
 const tour=new CityTour(),lens={x:5,y:10,z:10}
 let greeted=false,said={x:0,z:0},sayUntil=0,nearby:StopId|'barber'|undefined
 const open=()=>mode!=='idle',walking=()=>mode==='city',paused=()=>!!document.querySelector('dialog[open]')
 // The world, when the visitor is out and about with nothing in front of it.
 const free=()=>mode==='city'&&!paused()?world:undefined
 function reset(){keys.clear();px=pz=0;pointer=-1;knob.style.transform='none'}
 function say(who:string,line:string,hold=9){hud.who.textContent=who;hud.line.textContent=line;talkBox.hidden=false;said={...point};sayUntil=elapsed+hold}
 const acts={
  heli(){const w=free();if(!w)return;if(w.flight.active)w.flight.returnToPad();else if(w.flight.board(point,w.play.stars,!!w.play.riding)){point={...cityHelipad};reset()}},
  car(){
   const w=free();if(!w||w.flight.active)return
   const c=w.play.riding?w.play.exit():w.play.enter(point)
   if(c){point=c;yaw=w.play.car()?.yaw??yaw;talkBox.hidden=true}
  },
  bonk(){
   const w=free();if(!w||w.flight.active)return
   if(w.play.riding)w.play.jobs.spray()
   else if(w.play.bonkPolice(point)){yaw=Math.atan2(w.play.police.x-point.x,w.play.police.z-point.z);reset()}
  },
  siren(){const w=free();if(w&&!w.flight.active)w.play.siren()},
  job(){const w=free();if(w&&!w.flight.active)w.play.work()},
  talk(){
   const w=free();if(!w||!nearby||w.play.riding||w.flight.active)return
   if(nearby!=='barber'){const r=tour.talk(nearby);say(r.who,r.line,12);return}
   if(!ctx.hair)return
   reset();talkBox.hidden=true
   salon??=barberSalon(ctx.hair,line=>say(barber.who,line??'언제든 들러요. 싹둑싹둑 기다릴게요!',7))
   salon()
  }
 }
 for(const id of Object.keys(acts) as (keyof typeof acts)[])buttons[id].onclick=acts[id]
 // Holding the hose button keeps the water running.
 let hose=0
 buttons.bonk.onpointerdown=()=>{clearInterval(hose);hose=window.setInterval(()=>{if(world?.play.riding)acts.bonk()},500)}
 for(const e of ['pointerup','pointercancel','pointerleave'])buttons.bonk.addEventListener(e,()=>clearInterval(hose))
 hud.skip.onclick=()=>{if(mode==='outbound'||mode==='inbound')started=elapsed-journeySeconds}
 const waiting=(id:StopId)=>id==='station'?!greeted||tour.pieces()===3&&!tour.complete():id==='archive'?tour.pieces()===3&&!tour.complete():!tour.has(id)
 function depart(){if(mode!=='city')return;mode='inbound';world?.flight.reset();started=elapsed;reset()}
 const goHome=()=>{if(mode!=='city')return;reset();if(ctx.sellReturn)ctx.sellReturn(depart);else depart()}
 hud.back.onclick=goHome
 hud.chat.onclick=()=>{reset();ctx.openChat()}
 function drag(e:PointerEvent){
  if(e.pointerId!==pointer)return
  const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,n=Math.max(30,Math.hypot(x,z))
  px=x/n;pz=z/n;knob.style.transform='translate('+px*26+'px,'+pz*26+'px)'
 }
 pad.onpointerdown=e=>{pointer=e.pointerId;pad.setPointerCapture(pointer);drag(e)}
 pad.onpointermove=drag;pad.onlostpointercapture=reset
 window.addEventListener('blur',reset)
 const shortcuts:Record<string,()=>void>={KeyF:acts.car,KeyL:acts.heli,KeyJ:acts.job,KeyR:acts.siren}
 window.addEventListener('keydown',e=>{
  if(!open()||paused())return
  const stop=()=>{e.preventDefault();e.stopImmediatePropagation()},shortcut=shortcuts[e.code]
  if(e.code==='Escape'){stop();goHome()}
  else if(shortcut){stop();if(!e.repeat)shortcut()}
  else if(e.code==='KeyH'){stop();if(!e.repeat||world?.play.riding)acts.bonk()}
  else if(e.code==='KeyE'||e.code==='Space'||e.code==='Enter'){stop();if(mode==='city')acts.talk();else hud.skip.click()}
  else if(/^(Key[WASD]$|Arrow)/.test(e.code)){stop();keys.add(e.code)}
 },true)
 window.addEventListener('keyup',e=>keys.delete(e.code),true)
 function enter(){
  if(!canBoardCity()||open())return
  world??=cityScene();point=travelArrivalPoint(cityEntry,ctx.role(),cityClear);yaw=Math.PI;elapsed=started=0
  world.play.reset();world.flight.reset();hud.card.hidden=true
  mode='outbound';root.hidden=false;document.body.classList.add('city-playing');ctx.reset();reset()
 }
 function finish(){mode='idle';root.hidden=true;hud.card.hidden=true;document.body.classList.remove('city-playing');ctx.reset();reset();ctx.leave()}
 const upright=new T.Quaternion()
 function rideTrain(w:NonNullable<typeof world>,renderer:T.WebGLRenderer,clock:number){
  const {person,actors,journey,followers,play}=w
  talkBox.hidden=true;for(const b of Object.values(buttons))b.hidden=true
  // The player rides the observation car, dressed as they are, waving.
  const rider=person(ctx.role())
  actors.forEach(a=>{a.root.visible=a===rider})
  journey.ride(rider.root)
  followers.aboard(rider.root.parent!,ctx.petVisitors?.()??travelPetVisitors({role:ctx.role()},selectedWorld()),clock,true)
  applyAvatar(rider.root,ctx.avatar());dressPlayer(rider.root,ctx.wearing(),ctx.hat());rider.animate(clock,0,true,0)
  const caption=journey.frame((elapsed-started)/journeySeconds,mode==='inbound',clock,innerWidth/innerHeight)
  hud.title.innerHTML=(mode==='outbound'?'미래도시행 열차':play.captured?'장난 추방 · 꾸익역행 열차':'꾸익역행 열차')+'<small>'+caption+'</small>'
  renderer.render(journey.scene,journey.camera)
 }
 function frame(renderer:T.WebGLRenderer,dt:number,clock:number,peers:readonly Pose[]){
  if(!world||!open())return
  elapsed+=Math.min(.2,dt)
  const {scene,camera,actors,person,residents,journey,followers,play,playView,jobView,flight,flightView,visitors}=world
  if(mode!=='city'&&elapsed-started>=journeySeconds){
   if(mode==='inbound'){finish();return}
   mode='city'
   if(!greeted){greeted=true;say('미래도시 이야기',cityStory.intro,10)}
  }
  const travelNow=mode!=='city'
  hud.card.hidden=hud.hint.hidden=pad.hidden=travelNow;hud.back.disabled=travelNow;hud.skip.hidden=!travelNow
  // The trip has its own staged scene: platform, island fields, sea viaduct, city.
  if(travelNow){rideTrain(world,renderer,clock);return}
  // Drivers stop for the player, parked rides and anyone else visiting on foot.
  const guests=peers.filter(p=>p.zone==='travel'&&p.city)
  world.street(clock,dt,[...(flight.active?[]:[point]),...play.cars.flatMap(c=>bodyCircles(c,rideSpec(c.id).kind)),...guests])
  const role=ctx.role(),me=person(role)
  if(me.root.parent!==scene){journey.ride();scene.add(me.root)}
  actors.forEach(a=>{a.root.visible=false})
  if(paused())reset()
  const pressed=(k:string,a:string)=>Number(keys.has('Key'+k)||keys.has('Arrow'+a))
  const dx=px+pressed('D','Right')-pressed('A','Left'),dz=pz+pressed('S','Down')-pressed('W','Up')
  const next=flight.active?flight.tick(dx,dz,dt):play.riding?play.drive(dx,dz,dt,[...world.around(clock),...guests])??point:play.walk(point,dx,dz,dt),d=Math.hypot(next.x-point.x,next.z-point.z)
  if(flight.active)yaw=flight.yaw;else if(play.riding)yaw=play.car()!.yaw;else if(d>.001)yaw=Math.atan2(next.x-point.x,next.z-point.z)
  point=next
  // Native dialogs pause the local toy chase; the city never changes a save.
  if(!flight.active&&!paused())play.tick(point,dt)
  if(play.captured){depart();return}
  const car=play.car(),seat=car&&seats[car.id],up=flight.active
  playView.tick(clock,{...point,yaw});flightView.tick(clock);world.drawFleet(clock);jobView.tick(clock,{...point,y:car?car.y+(seat![0]>.9?1.6:.6):0});jobView.root.visible&&=!up
  const forward=seat?.[1]??0
  me.root.position.set(point.x+Math.sin(yaw)*forward,up?flight.y+.7:car?car.y+seat![0]:.12,point.z+Math.cos(yaw)*forward);me.root.rotation.y=yaw;me.root.scale.setScalar(up?.53:seat?.[2]??1);me.root.visible=true
  applyAvatar(me.root,ctx.avatar());dressPlayer(me.root,ctx.wearing(),ctx.hat())
  if(up||car)me.ridePose(clock,upright);else me.animate(clock,d>.001?1:0,false,d)
  const owners=up||car?[]:[{root:me.root,pets:ctx.petVisitors?.()??travelPetVisitors({role},selectedWorld())}]
  owners.push(...visitors(peers,role,clock))
  followers.walk(owners,dt,clock,cityClear)
  // Ease toward a view whose eye is clear of buildings (see cameraView); a
  // faster car sees further down the road.
  const view=cameraView(point.x,point.z),ease=1-Math.exp(-dt*5),wide=1+(car?.12+car.speed*.018:0)
  lens.x+=((up?12:view.dx*wide)-lens.x)*ease;lens.y+=((up?flight.y+20:view.dy*wide)-lens.y)*ease;lens.z+=((up?20:view.dz*wide)-lens.z)*ease
  camera.position.set(point.x+lens.x,lens.y,point.z+lens.z);camera.lookAt(point.x,up?flight.y-4:1.2,point.z)
  cutawayView.eye.value.copy(camera.position);cutawayView.player.value.set(point.x,.12,point.z);cutawayView.radius.value=car?3.2:2.6
  residents.tick(clock,point,waiting)
  const near=stopNear(point.x,point.z),chair=!near&&!!ctx.hair&&nearBarber(point.x,point.z)
  nearby=near?.id??(chair?'barber':undefined)
  hud.show(play,flight,point,up||car?undefined:chair?'이발소 · 머리 하기 · E':near&&withPartner(near.who.split(' ').pop()!))
  if(!talkBox.hidden&&(elapsed>sayUntil||Math.hypot(point.x-said.x,point.z-said.z)>6))talkBox.hidden=true
  hud.title.innerHTML=up?'구름 관광 비행<small>방향키 / 조이스틱 · L 착륙</small>':'미래도시 · '+districtAt(point.x,point.z)+'<small>'+tour.goal()+'</small>'
  // Portrait phones get a wider lens so the street around the player stays in view.
  camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?58:43;camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 return {enter,open,walking,frame,chatView:()=>world?.camera,speaker:(role:number)=>world?.actors.get(role)?.root,point:()=>world?.flight.active?{x:cityHelipad.x,y:.12,z:cityHelipad.z,yaw}:{x:point.x,y:.12,z:point.z,yaw}}
}
