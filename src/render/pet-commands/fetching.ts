import {petStride} from '../../world/pets/pet-looks.ts'
import * as T from 'three'
import type {Floor} from '../../world/park/parade.ts'
import type {Owner} from '../../world/pet-commands/acts.ts'
import type {Toss} from '../../world/pet-commands/data.ts'
import {fetchAct} from '../../world/pet-commands/fetch-acts.ts'
import {advance,ramp,release,toyAt,type Chase,type Throw} from '../../world/pet-commands/fetch.ts'
import type {Chasing,commandStage} from './stage.ts'
import {toyForm} from './toy-form.ts'

export type Thrower={root:T.Object3D,toss:(age:number,flat:boolean)=>T.Object3D}
const spot=new T.Vector3(),palm=new T.Vector3()
/** One owner's game of fetch: the throw, the toy and whose mouth it is in. */
export function fetching(scene:T.Object3D,stage:ReturnType<typeof commandStage>,role:number){
 const forms=new Map<string,ReturnType<typeof toyForm>>()
 let thrown:Throw|undefined,chase:Chase={phase:'done',since:0},turned=0
 const slot=()=>role*petStride+thrown!.first
 function stop(){for(const f of forms.values())f.show(false);thrown=undefined}
 function begin({toy,to,first}:Toss,owner:T.Object3D,now:number){
  stop()
  const {x,y,z}=owner.position,d=Math.hypot(to.x-x,to.z-z)||1,yaw=Math.atan2(to.x-x,to.z-z)
  // Leave from beside the body, where the hand lets go.
  thrown={toy,to,first,start:now,from:{x:x+(to.x-x)/d*.5+.3*Math.cos(yaw),y,z:z+(to.z-z)/d*.5-.3*Math.sin(yaw)}}
  chase={phase:'chase',since:now};turned=yaw
 }
 /** Before the pets move: whoever acts in this throw. */
 const acts=(owner:Owner,now:number,floor:Floor,places:readonly number[]):Chasing|undefined=>{
  const t=thrown,others=t?places.filter(p=>p!==t.first):[]
  return t&&{key:t,act:(place,pos,from)=>fetchAct(t,chase,{place,pos,spot:from,order:Math.max(0,others.indexOf(place))},owner,now,floor)}
 }
 /** After the pets moved: the toy follows the hand, the air or the mouth. */
 function draw(actor:Thrower,now:number,floor:Floor){
  const t=thrown
  if(!t)return
  const winner=stage.where(slot()),{root}=actor,age=now-t.start
  if(!winner||!root.visible){stop();return}
  chase=advance(chase,t,winner,root.position,now)
  if(chase.phase==='done'){stop();return}
  let form=forms.get(t.toy);if(!form){form=toyForm(scene,t.toy);forms.set(t.toy,form)}
  const {toy}=form,since=now-chase.since,flat=t.toy==='disc'
  if(age<.9){
   if(age<release)root.rotation.y=turned
   const arm=actor.toss(age,flat)
   if(age<release){root.updateWorldMatrix(true,true);arm.localToWorld(palm.set(0,-.36,.05))}
  }
  toy.rotation.set(0,0,0);toy.scale.setScalar(1)
  if(age<release)toy.position.copy(palm)
  else if(chase.phase==='chase'||chase.phase==='grab'&&since<.2){
   const at=toyAt(t,now),out=age-release
   toy.position.set(at.x,at.y,at.z)
   // Blend out of the hand, so nothing jumps at the release.
   if(out<.12)toy.position.lerp(palm,1-out/.12)
   if(flat)toy.rotation.set(at.tilt,at.turn,0)
   else toy.rotation.set(at.turn*Math.cos(turned),0,-at.turn*Math.sin(turned))
  }else{
   stage.mouth(slot(),spot)
   toy.rotation.set(flat?.25:0,stage.facing(slot()),0,'YXZ')
   if(chase.phase==='grab')toy.position.lerp(spot,ramp((since-.2)/.12))
   else if(chase.phase==='back')toy.position.lerp(spot,Math.min(1,.35+since*4))
   else{
    // Handed over in a small arc and tucked away.
    const u=ramp((since-.3)/.4),p=root.position
    toy.position.copy(spot).lerp(palm.set(p.x+.35*Math.sin(root.rotation.y),p.y+.95,p.z+.35*Math.cos(root.rotation.y)),u)
    toy.position.y+=.35*Math.sin(Math.PI*u)
    toy.scale.setScalar(Math.max(.001,1-ramp((since-.7)/.2)))
   }
  }
  form.show(since<.9||chase.phase!=='give',floor(toy.position.x,toy.position.z)??t.to.y)
 }
 return {begin,acts,draw,stop,toy:()=>thrown?.toy}
}
