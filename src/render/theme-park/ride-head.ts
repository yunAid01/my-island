import * as T from 'three'
import type {parkPanel} from '../park/park-panel.ts'
import {turnLook} from '../vehicles/ride-eyes.ts'

type Rider={root:T.Object3D}
const reach={yaw:1.75,pitch:.6},holdFor=1.1,glance=1.15,roomy=1.2
const hintLine='화면을 옆으로 밀거나 ← → 키로 고개를 돌려요'
const mine=new T.Vector3(),theirs=new T.Vector3(),ahead=new T.Vector3()
// First-person ride views follow the rider's own head: drag the scene or hold
// an arrow key to look aside, let go and the face eases back to the front.
export function rideHead(ui:ReturnType<typeof parkPanel>){
 let yaw=0,pitch=0,goalYaw=0,goalPitch=0,idle=0,on=false,told=false,taught=false,finger=-1,px=0,py=0,name=''
 const nods=new WeakMap<Rider,number>()
 window.addEventListener('pointerdown',e=>{
  if(!on||finger>=0||!(e.target instanceof HTMLCanvasElement))return
  finger=e.pointerId;px=e.clientX;py=e.clientY
 })
 window.addEventListener('pointermove',e=>{
  if(e.pointerId!==finger)return
  const span=Math.min(innerWidth,900)*.42
  goalYaw=T.MathUtils.clamp(goalYaw+(e.clientX-px)/span*reach.yaw,-reach.yaw,reach.yaw)
  goalPitch=T.MathUtils.clamp(goalPitch-(e.clientY-py)/span,-reach.pitch,reach.pitch)
  px=e.clientX;py=e.clientY;idle=0
 })
 const release=(e:PointerEvent)=>{if(e.pointerId===finger)finger=-1}
 window.addEventListener('pointerup',release)
 window.addEventListener('pointercancel',release)
 window.addEventListener('blur',()=>{finger=-1})
 function rest(){yaw=pitch=goalYaw=goalPitch=idle=0;finger=-1}
 function hint(){
  if(!told&&!taught){name=ui.hint.textContent??'';ui.hint.textContent=hintLine;told=true}
  if(told&&!taught&&Math.abs(yaw)>.7){taught=true;ui.hint.textContent=name}
 }
 // Someone you look at from the next seat turns to meet your eyes.
 function meet(riders:readonly Rider[],me:Rider,eye:T.Vector3,look:T.Vector3,dt:number){
  ahead.copy(look).sub(eye).normalize()
  let lean=0
  for(const r of riders){
   const head=r===me?undefined:r.root.getObjectByName('portrait-head')
   if(!head?.parent)continue
   head.getWorldPosition(theirs)
   const gap=theirs.distanceTo(eye),seen=gap<2.4&&theirs.sub(eye).normalize().dot(ahead)>.72
   const nod=T.MathUtils.damp(nods.get(r)??0,seen?1:0,5,dt)
   nods.set(r,nod)
   if(nod<.01)continue
   lean=Math.max(lean,nod*(roomy-gap))
   head.parent.worldToLocal(mine.copy(eye)).sub(head.position)
   const turn=T.MathUtils.clamp(Math.atan2(mine.x,mine.z),-glance,glance)
   head.rotation.y=T.MathUtils.lerp(head.rotation.y,turn,nod)
  }
  // Shoulders touch on a bench, so lean back until the whole face fits.
  eye.addScaledVector(ahead,-lean);look.addScaledVector(ahead,-lean)
 }
 return function see(first:boolean,riders:readonly Rider[],me:Rider,camera:T.PerspectiveCamera,eye:T.Vector3,look:T.Vector3,dt:number){
  if(!first){
   if(on)rest()
   if(told&&!taught&&ui.hint.textContent===hintLine)ui.hint.textContent=name
   on=told=false
   return
  }
  on=true;hint()
  const key=ui.input().x
  if(key){goalYaw=T.MathUtils.clamp(goalYaw+key*2.6*dt,-reach.yaw,reach.yaw);idle=0}
  else if(finger<0&&(idle+=dt)>holdFor){goalYaw=T.MathUtils.damp(goalYaw,0,2.6,dt);goalPitch=T.MathUtils.damp(goalPitch,0,2.6,dt)}
  yaw=T.MathUtils.damp(yaw,goalYaw,9,dt);pitch=T.MathUtils.damp(pitch,goalPitch,9,dt)
  turnLook(camera,eye,look,yaw,pitch)
  meet(riders,me,eye,look,dt)
 }
}
