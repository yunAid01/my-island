import * as T from 'three'
import type {Floor} from '../../world/park/parade.ts'
import {seatLimit,vacant} from '../../world/homes/house-lots.ts'
import {yardCenter} from '../../world/homes/boksul-yard.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {nearYardFence} from '../../world/homestead/yard-fence.ts'
import {plotHome} from '../../world/build/plots.ts'
import {nearPetHouse,petHouseSolid,petSpot,toHouse,type Spot} from '../../world/pet-home/spot.ts'
import {crew} from '../../world/pet-home/stay.ts'
import {guestSeats} from '../../world/island-bus/seats.ts'
import {petStride} from '../../world/pets/pet-looks.ts'
import {seatRole} from '../online/island-storage.ts'
import type {CompanionModel} from '../travel/travel-pet-follow.ts'
import {commandStage} from '../pet-commands/stage.ts'
import {petCast,placeOf,type CastContext} from './cast.ts'
import {petCalling} from './calling.ts'
import {petCottage} from './house.ts'
import {boards,freePlay} from './play.ts'
import {schoolBuses} from './outing.ts'
import {pupils,type Pupil,type Trip} from './pupils.ts'

type Context=CastContext&{home:T.Scene,
 ground:(x:number,z:number)=>number|null,taken:(x:number,z:number)=>boolean,
 placed:(role:number)=>Spot|null|undefined,people:()=>readonly {root:T.Object3D}[],me:()=>T.Object3D,beds:(x:number,z:number)=>boolean,reset:()=>void,notice:(text:string)=>void}
type Lot={spot?:Spot,placed?:boolean,checked:number,house?:ReturnType<typeof petCottage>,play?:ReturnType<typeof freePlay>,class?:ReturnType<typeof pupils>,crew?:{k:number,places:number[]}}
type Family=NonNullable<ReturnType<ReturnType<typeof petCast>['family']>>
const sight=78,names=Array.from({length:petStride},(_,i)=>i),across=[0,1,2,3,4]
/** The pets' house beside every home, and the pets let loose there. Arrives after the start. */
export function petLife(ctx:Context){
 // The island is drawn in its own small units; in here a metre is a metre.
 const yard=new T.Group();yard.name='pet-homes';yard.scale.set(1/span,1/rise,1/span);ctx.home.add(yard)
 const taken=(x:number,z:number)=>ctx.taken(x,z)||ctx.beds(x,z),{models,family,model,appear}=petCast(yard,ctx)
 const buses=schoolBuses(yard,taken),stage=commandStage(),lots:Lot[]=[],calling=petCalling(ctx,stage)
 let clock=0,scouted=0
 function scout(role:number,lot:Lot,t:number){
  if(lot.spot&&t-lot.checked<20)return
  lot.checked=t
  if(lot.spot&&standing(lot.spot))return
  lot.spot=petSpot(role,ctx.ground,taken)
  if(lot.house&&lot.spot)settle(lot)
 }
 const standing=(s:Spot)=>across.every(i=>!taken(s.x+(i-2)*.7,s.z)&&!taken(s.x,s.z+(i-2)*.5))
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
  for(const i of names){const m=models.get(role*petStride+i);if(!m)continue;stage.giveBack(role*petStride+i);m.model.root.visible=false}
  lots[role]?.play?.clear();lots[role]?.class?.clear()
 }
 function run(role:number,lot:Lot,here:Family,t:number,dt:number,seconds:number,walkable:Floor,night:boolean,trip:ReturnType<ReturnType<typeof schoolBuses>['tick']>){
  const s=lot.spot!,base=ctx.ground(s.x,s.z)??0
  const lawn:Floor=(x,z)=>nearYardFence(x,z,.5)||ctx.beds(x,z)?null:walkable(x,z),floor:Floor=(x,z)=>{const {u,v}=toHouse(s,x,z),up=boards(u,v);return up===undefined?walkable(x,z):base+up}
  const pets=here.pets.map(v=>({v,place:placeOf(v),kind:v.id as string,tall:v.id==='siru'}))
  const actors:(CompanionModel|undefined)[]=[],outside=new Map<number,NonNullable<ReturnType<ReturnType<typeof pupils>['plan']>>>(),list:Pupil[]=[]
  const play=lot.play??=freePlay(yard,stage,role),lessons=lot.class??=pupils(stage,role),outing:Trip|undefined=trip&&{...trip,count:0}
  if(outing){
   // Settled when the trip begins; one that is let loose later waits for the next.
   if(lot.crew?.k!==outing.run.k)lot.crew={k:outing.run.k,places:crew(outing.run.k,pets.map(p=>p.place),guestSeats.length)}
   outing.count=lot.crew.places.length
  }
  let fresh=1
  pets.forEach(({v,place})=>{
   const slot=role*petStride+place
   if(!models.has(slot)&&fresh--<=0)return
   const m=model(v,slot),at=stage.where(slot),{root}=m
   if(at)root.position.copy(at)
   const index=outing?lot.crew!.places.indexOf(place):-1,pupil={place,index,id:v.id,root,...(m.rig?{rig:m.rig}:{})},job=outing&&index>=0?lessons.plan(pupil,outing,s,lawn,outing.run.k):undefined;list.push(pupil)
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
  for(const i of names){
   const gone=models.get(role*petStride+i)?.model.root
   if(!gone?.visible||actors[i]||outside.get(i)?.seat!==undefined)continue
   stage.giveBack(role*petStride+i);gone.visible=false;lessons.drop(i)
  }
  lot.house?.bags.forEach((b,i)=>{b.visible=!lessons.wearing(i,list)})
  const people=ctx.people().filter(p=>p.root.visible).map(p=>({x:p.root.position.x,z:p.root.position.z,yaw:0}))
  const free=play.chase(seconds,pets,s,lawn,night)
  stage.play(role*petStride,names.map(i=>actors[i]),{x:s.x,z:s.z,yaw:0},undefined,t,dt,floor,people,{key:free.key,act:(place,pos,spot,settled)=>calling.act(role,place)??outside.get(place)?.act?.(pos,settled)??free.act(place,pos,spot,settled)})
  play.draw(floor,dt)
 }
 function hide(){buses.rest();for(let role=0;role<seatLimit();role++)rest(role);calling.finish()}
 return {
  /** `on` is false on other islands, at sea and under the map. */
  tick(t:number,dt:number,seconds:number,on:boolean,at:{x:number,z:number},floor:Floor,night:boolean){
   if(t-clock>3)stage.clear()
   clock=t
   if(!on){hide();return}
   ctx.freedom.hide()
   const crowd=ctx.people().filter(p=>p.root.visible).map(p=>p.root.position),me=ctx.me().position,aside=buses.push(me,(x,z)=>floor(x,z)!==null)
   if(aside){me.x=aside.x;me.z=aside.z}
   calling.tick(t)
   for(let role=0;role<seatLimit();role++){
    const h=plotHome(role),lot=lots[role]??={checked:0}
    if(!h||vacant(role))continue
    const near=Math.hypot(h.x-at.x,h.z-at.z)<sight+20,here=family(role)
    const put=ctx.placed(role);follow(role,lot,put)
    // One lot at a time, so nobody notices the survey.
    if(put===undefined&&(near&&scouted!==role||!lot.spot&&(Math.floor(t*4)%seatLimit()===role))){scout(role,lot,t);scouted=role}
    if(lot.house)lot.house.root.visible=near&&!!lot.spot
    const trip=buses.tick(role,here?.since,seconds,t,dt,crowd,at)
    if(near&&lot.spot&&!lot.house){lot.house=petCottage(yard,role);settle(lot)}
    const away=trip&&(trip.coach.seen||Math.hypot(yardCenter.x-at.x,yardCenter.z-at.z)<sight)
    if(here&&lot.spot&&(away||near))run(role,lot,here,t,dt,seconds,floor,night,trip)
    else{rest(role);lot.house?.bags.forEach(b=>{b.visible=true})}
   }
  },
  spot:(role:number)=>lots[role]?.spot,
  // One set down by its owner blocks the way as a built piece.
  blocked:(x:number,z:number)=>buses.blocked(x,z)||lots.some(l=>!!l?.spot&&!l.placed&&petHouseSolid(l.spot,x,z)),
  nearby(x:number,z:number){
   const role=seatRole(ctx.active()),s=lots[role]?.spot
   if(!s||!nearPetHouse(s,x,z))return
   return {label:'같이 다닐 펫 고르기',run:calling.choose}
  },
 }
}
