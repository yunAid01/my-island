import { atlasEnvironment } from './atlas-environment.ts'
import { releaseRemote } from './atlas-resources.ts'
import { expeditionScale,spanFor } from '../../world/land/scale.ts'
import { expeditionOverviewExtent } from '../../world/travel/expedition-expansion.ts'
import { waymarks } from '../land/island-roads.ts'
import { islandForest } from '../land/island-forest.ts'
import { islandVerge3d } from '../land/island-verge.ts'
import type { Passenger } from '../people/together.ts'
import { fishingPool } from '../sea/pond.ts'
import { harbor } from '../../world/harbor/harbor.ts'
import type { Fares } from '../shops/fare-window.ts'
import { community } from '../talk/community.ts'
import { life } from '../quests/life.ts'
import { installChart } from './chart.ts'
import { pier } from '../sea/pier.ts'
import { sight } from '../hud/sight.ts'
import { weather } from '../sky/weather.ts'
import { voyage } from './voyage.ts'
import { span,rise } from '../../world/travel/journey.ts'
import { readSpot,type Spot } from '../../world/talk/resume.ts'
import { skyGarden } from '../sky/sky.ts'
import * as T from 'three'
import { ids,names } from '../../world/land/terrain.ts'
import { landscape } from '../land/land.ts'
import { landmarks } from '../quests/landmarks.ts'
import { skyline } from '../sky/skyline.ts'
import { skylineSites } from '../../world/sky/skyline.ts'

const descriptions=['본섬 · 우리 집과 등불 축제','용암 골짜기','구름길','빙하 해협','밀림의 강','해저 마을','오아시스','여섯 뿌리 거목','달빛 철도']
const el=(id:string)=>document.getElementById(id)!
export function atlas(scene:T.Scene,home:T.Scene,camera:T.OrthographicCamera,restore:()=>void,actors:T.Group[],target:T.Vector3,toDock:(arrive:()=>void,alone:boolean)=>void,active:()=>number,invite?:(index:number,seed:number)=>void,guestRow=false,fares:Fares={offer:(_from,_to,go)=>go(),collect:()=>{}}){
 let dockView=false
 let index=0,seed=0,yaw=0,pitch=.68,scale=1
 let visit:(t:number,p?:T.Vector3)=>string=()=>''
 let update=(t:number)=>{}
 let verge:ReturnType<typeof islandVerge3d>|undefined
 const remote=new T.Group()
 const forest=islandForest(remote,active)
 const environment=atlasEnvironment(scene,()=>!home.visible&&ids[index]==='moon',()=>visible())
 scene.add(remote)
 const panel=el('atlas'),canvas=el('view')
 const visible=()=>!panel.hidden
 function clear(){
  releaseRemote(remote)
  visit=()=>'';verge=undefined
  forest.clear()
  remote.clear()
  environment(false)
  remote.position.set(0,0,0)
  update=()=>{}
 }
 const trip=voyage(scene,home,remote,actors,target,restore,clear,guestRow)
 el('depart').onclick=()=>depart(false)
 el('solo').onclick=()=>depart(true)
 // The guide sells the ticket first; miles are taken when the ride leaves.
 function depart(alone:boolean){fares.offer('home',ids[index]!,()=>board(alone))}
 function board(alone:boolean){
  if(!alone&&invite){invite(index,seed);return}
  panel.hidden=true;remote.visible=false;home.visible=true;actors.forEach(a=>a.visible=true)
  el('game').classList.remove('tour')
  environment(false);restore()
  toDock(()=>{fares.collect('home',ids[index]!);trip.fly(ids[index]!,seed,alone?active():-1)},alone)
 }
 function select(i:number){
  clear()
  remote.scale.setScalar(1)
  remote.visible=true
  index=(i+ids.length)%ids.length
  const id=ids[index]!
  if(id==="sky")pitch=.47
  else if(pitch===.47)pitch=.68
  home.visible=index===0
  environment(id==='deep')
  el('solo').hidden=el('depart').hidden=index===0
  actors.forEach(a=>a.visible=index===0)
  el('region').textContent=names[index]!
  el('subtitle').textContent=descriptions[index]!+(id==='home'?'':' · '+skylineSites[id].name)
  dockView=false
  el('shuffle').hidden=index!==0
  el('shuffle').textContent='부두 보기'
  if(index){
   // Only normalized terrain is stretched. Visitors and buildings use world metres.
   const terrain=new T.Group()
   remote.add(terrain)
   terrain.scale.set(expeditionScale,1,expeditionScale)
   update=landscape(terrain,id,seed)
   if(id==='sky'){
    const drift=update,flow=skyGarden(terrain,seed)
    update=t=>{drift(t);flow(t)}
   }
   else landmarks(terrain,id,seed)
   const monument=skyline(remote,id,seed)
   visit=community(remote,id,seed)
   const pool=fishingPool(remote,id,seed)
   const flag=pier(remote,id,seed)
   if(id!=='home'){forest.show(id,seed);waymarks(remote,id,seed);verge=islandVerge3d(remote,id,seed)}
   const reveal=sight(remote,actors,id==='home'?undefined:remote.getObjectByName(skylineSites[id].name))
   const inhabitants=life(remote,id,seed),landscapeFrame=update,air=weather(terrain,id,seed,remote)
   update=t=>{
    landscapeFrame(t);monument(t);air(t);pool?.(t);flag(t);verge?.frame(t)
    inhabitants(t,visible()||trip.busy()?undefined:actors[active()]?.position)
    reveal(!visible())
   }
   remote.scale.set(span,rise,span)
  }
 }
 const chart=installChart(i=>{
  if(!visible())el('openAtlas').click()
  select(i)
 },alone=>depart(alone))
 el('mapBtn').onclick=()=>chart.show('home')
 el('atlasMap').onclick=()=>chart.show(ids[index]!)
 el('openAtlas').onclick=()=>{
  if(trip.where()!=='home'){
   fares.offer(trip.where(),'home',()=>toDock(()=>{fares.collect(trip.where(),'home');trip.fly(trip.where(),trip.seed(),invite?active():-1)},!!invite||trip.solo()>=0))
   return
  }
  panel.hidden=false
  el('game').classList.add('tour')
  yaw=0;pitch=.68;scale=1
  seed=0;select(0)
 }
 el('prev').onclick=()=>select(index-1)
 el('next').onclick=()=>select(index+1)
 el('shuffle').onclick=()=>{
  if(index===0){
   dockView=!dockView
   yaw=0;pitch=dockView?.93:.68;scale=1
   el('subtitle').textContent=dockView?'리스항구 · 여덟 정박지':descriptions[0]!
   el('shuffle').textContent=dockView?'섬 전체':'부두 보기'
  }
 }
 el('magnify').onclick=()=>{scale=scale===1?.72:scale===.72?.5:1}
 el('back').onclick=()=>{
  panel.hidden=true;home.visible=true;clear();actors.forEach(a=>a.visible=true)
  el('game').classList.remove('tour')
  restore()
 }
 let lastX=0,lastY=0
 canvas.onpointerdown=e=>{
  if(!visible())return
  canvas.setPointerCapture(e.pointerId)
  lastX=e.clientX;lastY=e.clientY
 }
 canvas.onpointermove=e=>{
  if(!visible()||!canvas.hasPointerCapture(e.pointerId))return
  yaw-=(e.clientX-lastX)*.008
  pitch=Math.min(1.39,Math.max(.32,pitch+(e.clientY-lastY)*.008))
  lastX=e.clientX;lastY=e.clientY
 }
 function resume(spot:Spot){
  const saved=readSpot(spot)
  if(!saved||trip.busy())return
  panel.hidden=true
  seed=saved.seed
  select(ids.indexOf(saved.zone))
  trip.resume(saved,active())
 }
 function join(i:number,variant:number){
  if(visible()||trip.busy()||trip.where()!=='home'||i<=0)return
  if(variant!==0)return
  seed=0
  select(i)
  depart(true)
 }
 function pairDock(i:number,variant:number,ready:()=>void){
  if(chart.opened())el('fold').click()
  if(!visible()||index!==i||variant!==seed){seed=variant;select(i)}
  panel.hidden=true;remote.visible=false;home.visible=true
  actors.forEach(a=>a.visible=true)
  el('game').classList.remove('tour')
  environment(false);restore()
  toDock(ready,true)
 }
 function localCrossing(seat:number){
  if(location.hostname!=='127.0.0.1'||trip.busy()||trip.where()!=='home')throw Error('Closed')
  seed=0;select(ids.indexOf('lava'));remote.visible=false;home.visible=true
  trip.fly('lava',0,seat)
 }
 const lightRegion=()=>home.visible?'home' as const:ids[index]!
 function pairSail(passengers:Passenger[]){
  const me=active()+2*Number(guestRow)
  const withPartner=passengers.some(p=>p.role===(me^1))
  trip.fly(ids[index]!,seed,withPartner?-1:active(),passengers)
 }
 return {forest,localCrossing,tilled:(plots:readonly {x:number,z:number}[])=>verge?.clear(plots),resume,pairDock,lightRegion,pairSail,join,visible,chart,trip,moonVisible:()=>!home.visible&&!trip.view()&&ids[index]==='moon',visit:(t:number,p:T.Vector3)=>visit(t,p),updateWorld:(t:number)=>{environment(!home.visible&&ids[index]==='deep');update(t)},render(t:number){
  if(index){update(t);visit(t)}
  const a=innerWidth/innerHeight,extent=35+4*Math.abs(Math.sin(2*yaw))
  const h=dockView?Math.max(26,13/a)*scale:(index===0?Math.max(30,extent/a):expeditionOverviewExtent(a))*scale*spanFor(ids[index]!)
  const distance=index?340:Math.max(340,h/Math.tan(pitch)+40)
  // Reserve the title strip above the northern horizon on the full view.
  const lift=index&&scale===1?Math.max(0,15*expeditionScale*Math.cos(yaw)):0
  Object.assign(camera,{top:h+lift,bottom:-h+lift,left:-h*a,right:h*a,far:2*distance+130})
  camera.updateProjectionMatrix()
  camera.position.set(distance*Math.sin(yaw)*Math.cos(pitch),distance*Math.sin(pitch)+1.5,distance*Math.cos(yaw)*Math.cos(pitch))
  const dock=harbor('home',0)
  const focus=dockView?dock.end-23.5:0
  camera.position.z+=focus
  camera.lookAt(0,1.5,focus)
 }}
}
