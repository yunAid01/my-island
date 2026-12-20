import {petFriend} from './render/pet-friends.ts'
import {companionParty,spawnFollower,stepFollower,type Follower} from './world/companions.ts'
import {community} from './render/community.ts'
import {phenomenon,settle} from './world/community.ts'
import {life} from './render/life.ts'
import {pier} from './render/pier.ts'
import {harbor} from './world/harbor.ts'
import {breeze} from './render/breeze.ts'
import {advance,ground,span,rise} from './world/journey.ts'
import {atlas} from './render/atlas.ts'
import {landscape} from './render/land.ts'
import {landmarks} from './render/landmarks.ts'
import * as T from 'three'
import {friend} from './render/friends.ts'
import {village} from './render/village.ts'
import {places} from './world/walk.ts'

const el=(id:string)=>document.getElementById(id)!
const renderer=new T.WebGLRenderer({antialias:true,canvas:el('view')})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
const gl=renderer.getContext()
const ext=gl.getExtension('WEBGL_debug_renderer_info')
const software=ext&&/SwiftShader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
renderer.shadowMap.enabled=!software
if(software)renderer.setPixelRatio(.52)
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,5,-5,.1,90)
scene.background=new T.Color(0x96e3ec)
const sun=new T.DirectionalLight(0xffedd1,2.25)
sun.position.set(99,155,85)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-138,right:138,top:138,bottom:-138,near:.2,far:380})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(2048,2048)
sun.shadow.normalBias=.028
sun.shadow.bias=-.00035
scene.add(sun,new T.HemisphereLight(0xfff8ed,0xffddca,1.65))
const home=new T.Scene()
scene.add(home)
const water=landscape(home,'home',0)
landmarks(home,'home',0)
const gifts=village(home),players=[friend(scene,false),friend(scene,true)] as const
const gust=breeze(home)
players[0].root.position.set(-.86,0,1.6)
players[1].root.position.set(.86,0,1.6)
const pets=companionParty.map(slot=>({slot,model:petFriend(scene,slot.kind),state:null as Follower|null}))
pets.forEach(pet=>pet.model.root.visible=false)
let petRegion=''
let active:0|1=0, wave=0,zoom=1,until=0
const keys=new Set<string>(),clock=new T.Clock()
const pad=el('pad'),knob=el('knob')
let dx=0,dz=0,touch=-1
function steer(e:PointerEvent){
 if(e.pointerId!==touch)return
 const rect=pad.getBoundingClientRect()
 dx=(e.clientX-rect.left-rect.width/2)/35
 dz=(e.clientY-rect.top-rect.height/2)/35
 const len=Math.max(1,Math.hypot(dx,dz))
 dx/=len;dz/=len
 knob.style.transform='translate('+dx*31+'px,'+dz*31+'px)'
}
pad.onpointerdown=e=>{touch=e.pointerId;pad.setPointerCapture(touch);steer(e)}
pad.onpointermove=steer
function reset(){dx=dz=0;touch=-1;knob.style.transform='none';keys.clear()}
pad.onlostpointercapture=reset
window.onblur=reset
window.onkeydown=e=>{
 if(tour.trip.busy()||tour.chart.opened())return
 if(tour.visible()){
  if(e.code==='Escape')el('back').click()
  if(e.code==='ArrowRight')el('next').click()
  if(e.code==='ArrowLeft')el('prev').click()
  return
 }
 if(e.repeat)return
 if(e.code==='KeyE'){
  const p=players[active].root.position,port=harbor(tour.trip.where(),tour.trip.seed())
  if(Math.abs(p.x-port.x)<2&&p.z>port.start-.5)el('openAtlas').click()
  else notice('남쪽 깃발이 보이는 부두로 가거나 오른쪽 위 메뉴를 눌러 줘!')
  return
 }
 keys.add(e.code)
 if(e.code==='Space'){e.preventDefault();greet()}
 if(e.code==='KeyQ')swap()
}
window.onkeyup=e=>keys.delete(e.code)
function notice(text:string){
 el('note').textContent=text
 until=clock.elapsedTime+3.4
 el('note').hidden=false
}
function greet(){wave=clock.elapsedTime+1.65;players[active].root.rotation.y=0}
function swap(){
 active=active===0?1:0
 el('switch').textContent=(active?'박꾸익':'윤꾸익')+'  ⇄'
 notice(active?'박꾸익의 산책':'윤꾸익의 산책')
 greet()
}
function resize(){
 const a=innerWidth/innerHeight,h=(a<1?6.6:5.35)*zoom
 Object.assign(camera,{top:h,bottom:-h,left:-h*a,right:h*a})
 camera.updateProjectionMatrix()
 renderer.setSize(innerWidth,innerHeight)
}
window.onresize=resize
el('switch').onclick=swap
el('wave').onclick=greet
el('zoom').onclick=()=>{
 zoom=zoom===1?1.85:1
 el('zoom').textContent=zoom===1?'멀리 보기':'가까이 보기'
 resize()
}
resize()
const bag=new Set<number>()
function score(){
 el('score').textContent='선물  '+bag.size+' / '+gifts.length
 el('again').hidden=bag.size!==gifts.length
}
el('again').onclick=()=>{bag.clear();gifts.forEach(g=>g.visible=true);score();notice('선물을 다시 숨겼어!')}
const target=new T.Vector3(0,0,.18)
const held=(a:string,b:string)=>Number(keys.has(a)||keys.has(b))
const snow=new T.BufferGeometry(),pts=new Float32Array(750)
for(let i=0;i<pts.length;i++)pts[i]=(Math.random()-.5)*(i%3===1?12:28)
snow.setAttribute('position',new T.BufferAttribute(pts,3))
const flakes=new T.Points(snow,new T.PointsMaterial({color:0xffffff,size:.048,transparent:true,opacity:.8}))
scene.add(flakes)
const neighbors=community(home,'home',0)
const animateHome=life(home,'home',0)
pier(home,'home',0)
home.scale.set(span,rise,span)
const tour=atlas(scene,home,camera,()=>{reset();resize()},players.map(p=>p.root),target)
let previous=0
let villageKey=''
let homes:{x:number,z:number}[]=[]
const label=el('encounter')
const closeView=new T.Vector3(0,13,13*Math.sqrt(3))
const farView=new T.Vector3(0,18,20)
function frame(){
 const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime
 const elapsed=t-previous;previous=t
 water(t);gust(t);animateHome(t)
 if(home.visible&&tour.visible())neighbors(t)
 flakes.visible=home.visible&&!tour.trip.busy()&&!tour.visible()
 const sailing=tour.trip.tick(elapsed,t)
 if(sailing||tour.visible())pets.forEach(pet=>pet.model.root.visible=false)
 if(sailing)petRegion=''
 if(sailing){
  tour.updateWorld(t)
  const lens=tour.trip.view()
  players.forEach((a,i)=>a.ridePose(t+i*.45,tour.trip.joints[i]!,tour.trip.seated[i]!))
  if(lens)scene.fog=null
  const turn=1.1*Math.sin(tour.trip.progress()*Math.PI*2)
  camera.position.copy(target).add(new T.Vector3(16*Math.sin(turn),7,16*Math.cos(turn)))
  camera.lookAt(target)
  renderer.render(scene,lens??camera)
  return
 }
 if(tour.visible()){
  tour.render(t)
  renderer.render(scene,camera)
  return
 }
 const p=players[active].root
 if(tour.chart.opened())reset()
 const x=dx+held('ArrowRight','KeyD')-held('ArrowLeft','KeyA')
 const z=dz+held('ArrowDown','KeyS')-held('ArrowUp','KeyW')
 const id=tour.trip.where()
 if(id!=='home')tour.updateWorld(t)
 const effect=phenomenon(id,t,p.position.x,p.position.z)
 const near=id==='home'?neighbors(t,p.position):tour.visit(t,p.position)
 const message=effect.message||near
 if(label.textContent!==message){label.textContent=message;label.hidden=!message}
 const rooted=effect.fall||tour.chart.opened()
 const beforeX=p.position.x,beforeZ=p.position.z
 const next=advance(id,tour.trip.seed(),p.position.x,p.position.z,rooted?0:x+effect.x,rooted?0:z+effect.z,dt)
 for(const actor of players)actor.root.rotation.z=T.MathUtils.damp(actor.root.rotation.z,actor.root===p&&effect.fall?1.25:0,12,dt)
 const other=players[active===0?1:0].root.position
 const key=id+'/'+tour.trip.seed()
 if(villageKey!==key){
  villageKey=key
  homes=id==='deep'?[]:settle(id,tour.trip.seed()).residents
 }
 const blocked=homes.some(h=>Math.abs(h.x-next.x)<(id==='home'?2.04:1.67)&&Math.abs(h.z-1.45-next.z)<(id==='home'?1.86:1.42))
 if(!blocked&&Math.hypot(next.x-other.x,next.z-other.z)>1.16)p.position.set(next.x,next.y,next.z)
 const speed=rooted?0:Math.min(1,Math.hypot(x,z))
 if(speed>.04)p.rotation.y=Math.atan2(x,z)
 const moved=Math.hypot(p.position.x-beforeX,p.position.z-beforeZ)
 players.forEach((actor,i)=>actor.animate(t+i*.46,i===active&&moved>.001?1:0,t<wave,i===active?moved:0))
 // Each companion belongs to a player, not the active camera. A voyage
 // establishes fresh terrain positions after disembarking.
 if(petRegion!==key){petRegion=key;pets.forEach(pet=>pet.state=null)}
 pets.forEach((pet,i)=>{
  const owner=players[pet.slot.owner].root
  const leader={x:owner.position.x,z:owner.position.z,yaw:owner.rotation.y}
  const floor=(px:number,pz:number)=>{
   const y=ground(id,tour.trip.seed(),px,pz)
   if(y===null||homes.some(h=>Math.abs(h.x-px)<(id==='home'?2.04:1.67)&&Math.abs(h.z-1.45-pz)<(id==='home'?1.86:1.42)))return null
   const occupied=(o:{x:number,z:number},radius:number)=>{
    const d=Math.hypot(o.x-px,o.z-pz)
    return d<radius&&(!pet.state||d<=Math.hypot(o.x-pet.state.x,o.z-pet.state.z))
   }
   if(players.some(actor=>occupied(actor.root.position,.79)))return null
   if(pets.some(other=>other!==pet&&other.state&&occupied(other.state,.74)))return null
   return y
  }
  pet.state=pet.state?stepFollower(pet.state,leader,pet.slot,dt,floor):spawnFollower(leader,pet.slot,floor)
  const state=pet.state
  pet.model.root.visible=state!==null
  if(state){
   pet.model.root.position.set(state.x,state.y,state.z)
   pet.model.root.rotation.y=state.yaw
   pet.model.animate(t+i*.47,state.moved)
  }
 })

 if(id==='home')gifts.forEach((g,i)=>{
  g.position.y=.46+.09*Math.sin(3*t+i)
  g.rotation.y=t*.75
  if(!g.visible||Math.hypot(g.position.x*span-p.position.x,g.position.z*span-p.position.z)>.97)return
  g.visible=false;bag.add(i);score();greet()
  notice(bag.size===places.length?'메리 크리스마스! 선물을 다 찾았어 ♥':'선물을 찾았어!  '+bag.size+' / 5')
 })
 for(let i=1;i<pts.length;i+=3)pts[i]=pts[i]! < -1 ? 10 : pts[i]! - dt*.76
 snow.attributes.position!.needsUpdate=true
 flakes.position.x=Math.sin(t*.54)*1.7+p.position.x*.75
 flakes.position.z=p.position.z*.75
 target.lerp(new T.Vector3(p.position.x,p.position.y,p.position.z-.92),1-Math.exp(-dt*5))
 camera.position.copy(target).add(zoom===1?closeView:farView)
 camera.lookAt(target)
 if(t>until)el('note').hidden=true
 renderer.render(scene,camera)
}
score()
notice('광장과 해안에서 선물 5개를 찾아봐!')
el('game').hidden=false
el('login').hidden=true
renderer.setAnimationLoop(frame)
