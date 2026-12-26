import * as T from 'three'
import {islandCalendar} from '../../../world/life-calendar.js'
import {easelAt,easels,painterAt,painterFloor} from '../../../world/residents/painter/day.ts'
import {painterLines} from '../../../world/residents/painter/talk.ts'
import {contactShade} from '../../daylight.ts'
import {travelDialogue} from '../../travel-dialogue.ts'
import {home} from '../newcomers/cast-home.ts'
import {newcomer} from '../newcomers/newcomer.ts'
import {easel} from './easel.ts'

const person=home[0]!
const turnTo=(from:number,to:number)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))
// The tenth neighbour of the home island. Built the first time somebody comes
// near; stops to talk, then catches up with the shared clock on foot.
export function painter(scene:T.Object3D,reset:()=>void){
 const chat=travelDialogue(),told:string[]=[]
 let model:T.Group|undefined,perform:ReturnType<typeof newcomer>['perform'],stand:ReturnType<typeof easel>,brush:T.Object3D|undefined
 let last=-1,behind=0,view:{x:number,z:number}|undefined
 function build(){
  model=new T.Group();perform=newcomer(model,person,3.7).perform;stand=easel(scene)
  brush=model.getObjectByName('new-held')?.parent?.parent??undefined
  contactShade(model,1.3)();scene.add(model)
 }
 function tick(p:T.Vector3,visible:boolean,t:number){
  const dt=t-last,smooth=last>=0&&dt>0&&dt<=.3,talking=chat.open()
  last=t
  if(talking&&!visible)chat.close()
  // While the talk lasts the walk waits, and afterwards it hurries a little.
  behind=talking&&smooth?behind+dt:smooth?Math.max(0,behind-dt*.35):talking?behind:0
  const at=painterAt(t-behind),far=Math.hypot(p.x-at.x,p.z-at.z)
  if(!visible||far>46){if(model)model.visible=false;stand?.hide();return}
  if(!model)build()
  const y=painterFloor(at.x,at.z)??model!.position.y,near=far<2.9,face=Math.atan2(p.x-at.x,p.z-at.z)
  const want=talking||near&&at.kind!=='paint'?face:at.yaw,first=!model!.visible
  model!.visible=true
  model!.rotation.y+=turnTo(model!.rotation.y,want)*(smooth&&!first?1-Math.exp(-dt*8):1)
  const look=T.MathUtils.clamp(turnTo(model!.rotation.y,face),-.68,.68),voice=chat.now()
  perform(t,at.x,at.z,model!.rotation.y,talking?0:at.speed,near&&!talking&&at.kind!=='paint',near||talking?look:0,painterFloor,y,talking?voice?.speaking?'talk':'hear':at.kind==='gaze'?'gaze':undefined)
  model!.position.set(at.x,y,at.z)
  if(at.kind==='paint'&&!talking&&brush){brush.rotation.x=-1.18+.13*Math.sin(t*2.3);brush.rotation.z=.12+.17*Math.sin(t*1.15)}
  if(at.kind==='walk')stand.hide()
  else{const spot=easelAt(at.stop),e=easels[at.stop]!;stand.show(e.view,spot.x,painterFloor(spot.x,spot.z)??y,spot.z,e.yaw)}
  if(!near||talking)return
  return {label:person.name+' · 이야기 나누기',run:()=>{
   const hour=islandCalendar(Date.now())?.hour??12,lines=painterLines(at.kind==='walk'?'walk':easels[at.stop]!.view,hour,told)
   // From beside the visitor, on the side the easel leaves open, so the face shows.
   const e=easels[at.stop]!.yaw,side=Math.sin(face-e)>=0?1:-1,from=face+.75*side
   view={x:Math.sin(from),z:Math.cos(from)}
   chat.start({names:[person.name],members:[0],lines:lines.map(text=>({who:0,text})),reset,leave:'그만 듣기',last:'또 만나!'})
  }}
 }
 return {tick,open:chat.open,shot:()=>chat.open()&&view&&model?{point:model.position,view,groupShot:false,wide:true}:undefined}
}
