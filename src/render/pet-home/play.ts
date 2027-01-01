import type * as T from 'three'
import type {Floor} from '../../world/park/parade.ts'
import {route} from '../../world/land/footpath.ts'
import {still,type Act} from '../../world/pet-commands/acts.ts'
import {breathe,idleAct,ready} from '../../world/pet-commands/idle-acts.ts'
import {roomy,type Pet} from '../../world/pet-commands/idle-plan.ts'
import {petHouse} from '../../world/pet-home/data.ts'
import {along,doorstep,gather,isGame,meadows,pathLength,planRoam,stretch,type Errand} from '../../world/pet-home/roam.ts'
import {petStride} from '../../world/pets/pet-looks.ts'
import {onFloor,type Spot} from '../../world/pet-home/spot.ts'
import {idleProps} from '../pet-commands/idle-props.ts'
import type {commandStage} from '../pet-commands/stage.ts'

type Point={x:number,z:number}
type Walk={from:Point,path:Point[],length:number,start:number,pace:number}
export type Guest=Pet&{tall?:boolean}
const {sin,PI}=Math
/** One family of pets running free round its house. */
export function freePlay(scene:T.Object3D,stage:ReturnType<typeof commandStage>,role:number){
 let props:ReturnType<typeof idleProps>|undefined,lawn:Point[]|undefined,surveyed=NaN,key='',game={},u=0,late=0
 let errands=new Map<number,Errand>(),before=new Map<number,Errand>()
 const walks=new Map<number,Walk>()
 function plan(block:number,pets:readonly Guest[],s:Spot,floor:Floor,night:boolean){
  const survey=Math.floor(block/8),look=()=>{lawn=meadows(s,floor);surveyed=survey}
  if(!lawn||survey!==surveyed)look()
  let next=planRoam(role,block,pets,s,lawn!,night)
  // Something new was built on the chosen lawn.
  if([...next.values()].some(e=>isGame(e)&&!roomy(e.centre,1.5,floor))){look();next=planRoam(role,block,pets,s,lawn!,night)}
  return next
 }
 function clear(){key='';walks.clear();errands.clear();props?.hide()}
 const goal=(s:Spot,e:Errand):Point=>e.what==='indoors'?doorstep(s):isGame(e)?idleAct(e,e.centre,0,0):e.centre
 function walk(slot:number,place:number,s:Spot,e:Errand,floor:Floor):Walk{
  const was=before.get(place),here=stage.where(slot),from=here?{x:here.x,z:here.z}:was?{...was.centre}:doorstep(s)
  // Out through the little door first, and in through it last.
  const lead=was?.what==='indoors'&&Math.hypot(from.x-was.centre.x,from.z-was.centre.z)<.8?[onFloor(s,0,.35),doorstep(s)]:[]
  const middle=route(lead.at(-1)??from,goal(s,e),(x,z)=>floor(x,z)!==null,.35)
  const path=[...lead,...middle,...e.what==='indoors'?[onFloor(s,0,.35),e.centre]:[]]
  const length=pathLength(from,path),start=late+.25+(place%5)*.3
  return {from,path,length,start,pace:Math.max(2.3,Math.min(6.4,length/Math.max(1.5,gather-start-.7)))}
 }
 function chase(seconds:number,pets:readonly Guest[],s:Spot,floor:Floor,night:boolean){
  const block=Math.floor(seconds/stretch),next=block+':'+pets.map(p=>p.place)
  u=seconds-block*stretch
  if(next!==key){
   const [was]=key.split(':'),running=was===String(block-1)||was===String(block)
   // Somebody came or went in the middle of a game: the new one starts from here.
   late=was===String(block)&&u>1?u:0
   before=running?errands:plan(block-1,pets,s,floor,night)
   errands=plan(block,pets,s,floor,night);key=next;walks.clear();game={}
  }
  return {key:game,act(place:number,pos:Point,_:Point,settled:number):Act|undefined{
   const e=errands.get(place),act:Act={...pos,yaw:s.angle,run:false,roll:0,hop:0,speed:2.6}
   if(!e)return {...act,pose:still(.12,.1)}
   let w=walks.get(place)
   if(!w){w=walk(role*petStride+place,place,s,e,floor);walks.set(place,w)}
   const gone=(u-w.start)*w.pace
   if(gone<0)return {...act,pose:still(.2,.1,{nod:.1*sin(u*5)})}
   if(gone<w.length){
    const skip=u*2.1+place*.37,hop=place%2?.16*Math.max(0,sin(skip*2*PI)):.07*Math.max(0,sin(skip*4*PI))
    return {...act,...along(w.from,w.path,gone),run:true,hop:w.pace>3?hop:0,speed:w.pace+1.6,lead:e.what==='indoors'}
   }
   if(isGame(e))return idleAct(e,pos,Math.max(0,u-gather+ready),settled)
   if(e.what==='eat'){
    const munch=Math.max(0,sin(u*7.5)),up=sin(u*.9+place)>.72?1:0
    return {...act,...e.centre,yaw:s.angle-PI/2,pose:still(.2,.3,{nod:up?.02:.5+.16*munch,bob:up?0:-.12-.03*munch})}
   }
   const pose=breathe(u,place,{bob:-.34,nod:.3+.05*sin(u*1.7+place)})
   for(const limb of pose.limbs)limb.kick=.36
   return {...act,...e.centre,yaw:s.angle,lead:true,asleep:true,pose}
  }}
 }
 function draw(floor:Floor,dt:number){
  for(const [place,e] of errands){
   if(e.what!=='blanket'&&e.what!=='puff'&&!(e.what==='nap'&&e.index===0))continue
   const pos=stage.where(role*petStride+place)
   if(!pos||Math.hypot(pos.x-e.centre.x,pos.z-e.centre.z)>1.3||u<gather-ready)continue
   ;(props??=idleProps(scene)).draw(e.what as 'blanket'|'puff'|'nap',{x:e.centre.x,y:floor(e.centre.x,e.centre.z)??pos.y,z:e.centre.z},stage.facing(role*petStride+place),u-gather+ready,dt)
   return
  }
  props?.hide()
 }
 return {chase,draw,clear,errand:(place:number)=>errands.get(place)}
}
/** The boards and the step under a pet's feet, above the lawn. */
export function boards(u:number,v:number){
 const {half,deep,base}=petHouse
 if(Math.abs(u)<half&&Math.abs(v)<=deep+.12)return base+.045
 return Math.abs(u)<.68&&v>0&&v<deep+.7?.15:Math.abs(u)<.8&&v>0&&v<deep+.98?.07:undefined
}
