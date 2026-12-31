import * as T from 'three'
import type {Floor} from '../../world/park/parade.ts'
import type {Act} from '../../world/pet-commands/acts.ts'
import {seatLimit,vacant} from '../../world/homes/house-lots.ts'
import {yardCenter} from '../../world/homes/boksul-yard.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {nearYardFence} from '../../world/homestead/yard-fence.ts'
import {plotHome} from '../../world/build/plots.ts'
import {nearPetHouse,petHouseSolid,petSpot,toHouse,type Spot} from '../../world/pet-home/spot.ts'
import {travelPetVisitors} from '../../world/pets/travel-pet-visitors.ts'
import {seatRole} from '../online/island-storage.ts'
import type {CompanionModel} from '../travel/travel-pet-follow.ts'
import {commandStage} from '../pet-commands/stage.ts'
import {petCast,placeOf,type CastContext,type State} from './cast.ts'
import {petCottage} from './house.ts'
import {boards,freePlay} from './play.ts'
import {schoolBuses} from './outing.ts'
import {pupils,type Pupil,type Trip} from './pupils.ts'

type Context=CastContext&{home:T.Scene,world:string,
 ground:(x:number,z:number)=>number|null,taken:(x:number,z:number)=>boolean,
 placed:(role:number)=>Spot|null|undefined,people:()=>readonly {root:T.Object3D}[],me:()=>T.Object3D,beds:(x:number,z:number)=>boolean,reset:()=>void,notice:(text:string)=>void}
type Lot={spot?:Spot,placed?:boolean,checked:number,house?:ReturnType<typeof petCottage>,play?:ReturnType<typeof freePlay>,class?:ReturnType<typeof pupils>}
const sight=78,names=[0,1,2,3,4]
/** The pets' house beside every home, and the pets let loose there. Arrives after the start. */
export function petLife(ctx:Context){
 // The island is drawn in its own small units; in here a metre is a metre.
 const yard=new T.Group();yard.name='pet-homes';yard.scale.set(1/span,1/rise,1/span);ctx.home.add(yard)
 const taken=(x:number,z:number)=>ctx.taken(x,z)||ctx.beds(x,z),{models,state,model,appear}=petCast(yard,ctx)
 const buses=schoolBuses(yard,taken),stage=commandStage(),lots:Lot[]=[]
 let clock=0,called:number|undefined,scouted=0
 function scout(role:number,lot:Lot,t:number){
  if(lot.spot&&t-lot.checked<20)return
  lot.checked=t
  if(lot.spot&&standing(lot.spot))return
  lot.spot=petSpot(role,ctx.ground,taken)
  if(lot.house&&lot.spot)settle(lot)
 }
 const standing=(s:Spot)=>names.every(i=>!taken(s.x+(i-2)*.7,s.z)&&!taken(s.x,s.z+(i-2)*.5))
 /** Where its owner put it goes before the place it finds by itself. */
 function follow(role:number,lot:Lot,put:Spot|null|undefined){
  const was=lot.spot
  if(!put){if(put===null||lot.placed)delete lot.spot;lot.placed=false}
  else{lot.placed=true;if(was?.x!==put.x||was.z!==put.z||was.angle!==put.angle)lot.spot=put}
  if(was===lot.spot)return
  rest(role)
  if(lot.house&&lot.spot)settle(lot)
 }
 function settle(lot:Lot){const {x,z,angle}=lot.spot!;lot.house!.root.position.set(x,ctx.ground(x,z)??0,z);lot.house!.root.rotation.y=angle}
 function rest(role:number){
  for(const i of names){const m=models.get(role*5+i);if(!m)continue;stage.giveBack(role*5+i);m.model.root.visible=false}
  lots[role]?.play?.clear();lots[role]?.class?.clear()
 }
 function run(role:number,lot:Lot,mine:State,t:number,dt:number,seconds:number,walkable:Floor,night:boolean,trip:ReturnType<ReturnType<typeof schoolBuses>['tick']>){
  const s=lot.spot!,base=ctx.ground(s.x,s.z)??0
  const lawn:Floor=(x,z)=>nearYardFence(x,z,.5)||ctx.beds(x,z)?null:walkable(x,z),floor:Floor=(x,z)=>{const {u,v}=toHouse(s,x,z),up=boards(u,v);return up===undefined?walkable(x,z):base+up}
  const pets=travelPetVisitors({...mine,loose:undefined},ctx.world).map(v=>({v,place:placeOf(v),kind:v.id as string,tall:v.id==='siru'}))
  const actors:(CompanionModel|undefined)[]=[],outside=new Map<number,NonNullable<ReturnType<ReturnType<typeof pupils>['plan']>>>(),list:Pupil[]=[]
  const play=lot.play??=freePlay(yard,stage,role),lessons=lot.class??=pupils(stage,role),outing:Trip|undefined=trip&&{...trip,count:pets.length}
  let fresh=1
  pets.forEach(({v,place},index)=>{
   const slot=role*5+place
   if(!models.has(slot)&&fresh--<=0)return
   const m=model(v,slot),at=stage.where(slot),{root}=m
   if(at)root.position.copy(at)
   const pupil={place,index,id:v.id,root,...(m.rig?{rig:m.rig}:{})},job=outing&&lessons.plan(pupil,outing,s,lawn,outing.run.k);list.push(pupil)
   if(job)outside.set(place,job)
   if(!root.visible){
    const goal=job?.act?.(root.position,0),p=goal??appear(role,v,s,walkable)
    root.position.set(p.x,floor(p.x,p.z)??base,p.z);root.rotation.y=s.angle;root.visible=true
   }
   actors[place]=m
   if(job?.seat!==undefined){
    stage.giveBack(slot);root.rotation.set(0,lessons.sit(pupil,outing!,job.seat,root.position),0);root.matrixAutoUpdate=true
    m.move(t+place*.4,0,dt);actors[place]=undefined
   }
  })
  for(const i of names)if(!actors[i]&&outside.get(i)?.seat===undefined&&models.get(role*5+i)?.model.root.visible){stage.giveBack(role*5+i);models.get(role*5+i)!.model.root.visible=false}
  lot.house?.bags.forEach((b,i)=>{b.visible=!lessons.wearing(i,list)})
  const people=ctx.people().filter(p=>p.root.visible).map(p=>({x:p.root.position.x,z:p.root.position.z,yaw:0}))
  const free=role===roleOf()&&called!==undefined?gathering():play.chase(seconds,pets,s,lawn,night)
  stage.play(role*5,names.map(i=>actors[i]),{x:s.x,z:s.z,yaw:0},undefined,t,dt,floor,people,{key:free.key,act:(place,pos,spot,settled)=>outside.get(place)?.act?.(pos,settled)??free.act(place,pos,spot,settled)})
  play.draw(floor,dt)
 }
 const roleOf=()=>seatRole(ctx.active())
 const over={}
 /** Called back: everybody comes running before they walk along again. */
 function gathering(){
  const p=ctx.me().position
  return {key:over,act:(place:number):Act=>({x:p.x+1.15*Math.sin(place*1.26+2.2),z:p.z+1.15*Math.cos(place*1.26+2.2),yaw:0,run:true,roll:0,hop:0,speed:8,lead:true})}
 }
 function toggle(){
  const seat=ctx.active()
  if(called!==undefined)return
  ctx.reset()
  if(ctx.freedom.since(seat)===undefined){ctx.freedom.toggle(seat);ctx.notice('펫들을 풀어놨어. 이제 마음대로 뛰어놀 거야!')}
  else{
   // Whoever is at school or on the bus is back at once; the others come running.
   const p=ctx.me().position,close=names.some(i=>{const at=stage.where(roleOf()*5+i);return at&&Math.hypot(at.x-p.x,at.z-p.z)<20})
   if(close)called=clock;else ctx.freedom.toggle(seat)
   ctx.notice('얘들아, 이리 와!')
  }
 }
 function hide(){buses.rest();for(let role=0;role<seatLimit();role++)rest(role);if(called!==undefined){ctx.freedom.toggle(ctx.active());called=undefined}}
 return {
  /** `on` is false on other islands, at sea and under the map. */
  tick(t:number,dt:number,seconds:number,on:boolean,at:{x:number,z:number},floor:Floor,night:boolean){
   if(t-clock>3)stage.clear()
   clock=t
   if(!on){hide();return}
   ctx.freedom.hide()
   const crowd=ctx.people().filter(p=>p.root.visible).map(p=>p.root.position),me=ctx.me().position,aside=buses.push(me,(x,z)=>floor(x,z)!==null)
   if(aside){me.x=aside.x;me.z=aside.z}
   if(called!==undefined&&t-called>1.7){ctx.freedom.toggle(ctx.active());called=undefined}
   for(let role=0;role<seatLimit();role++){
    const h=plotHome(role),lot=lots[role]??={checked:0}
    if(!h||vacant(role))continue
    const near=Math.hypot(h.x-at.x,h.z-at.z)<sight+20,mine=state(role)
    const put=ctx.placed(role);follow(role,lot,put)
    // One lot at a time, so nobody notices the survey.
    if(put===undefined&&(near&&scouted!==role||!lot.spot&&(Math.floor(t*4)%seatLimit()===role))){scout(role,lot,t);scouted=role}
    if(lot.house)lot.house.root.visible=near&&!!lot.spot
    const trip=buses.tick(role,mine?.loose,seconds,t,dt,crowd,at)
    if(near&&lot.spot&&!lot.house){lot.house=petCottage(yard,role);settle(lot)}
    const away=trip&&(trip.coach.seen||Math.hypot(yardCenter.x-at.x,yardCenter.z-at.z)<sight)
    if(mine&&lot.spot&&(away||near))run(role,lot,mine,t,dt,seconds,floor,night,trip)
    else{rest(role);lot.house?.bags.forEach(b=>{b.visible=true})}
   }
  },
  spot:(role:number)=>lots[role]?.spot,
  // One set down by its owner blocks the way as a built piece.
  blocked:(x:number,z:number)=>buses.blocked(x,z)||lots.some(l=>!!l?.spot&&!l.placed&&petHouseSolid(l.spot,x,z)),
  nearby(x:number,z:number){
   const role=seatRole(ctx.active()),s=lots[role]?.spot
   if(!s||!nearPetHouse(s,x,z))return
   return {label:ctx.freedom.since(ctx.active())===undefined?'펫 풀어두기':'펫 다시 데리고 다니기',run:toggle}
  },
 }
}
