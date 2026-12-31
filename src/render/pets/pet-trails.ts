import type {Group} from 'three'
import type {Port} from '../../world/harbor/harbor.ts'
import type {trail,Conversation,Floor} from '../../world/park/parade.ts'
import type {walker} from '../people/walker.ts'
import type {DanceStep} from '../../world/quests/dance.ts'
import {aboardNow} from '../../world/expedition/raft.ts'
import {petPlace} from '../../world/expedition/raft-riders.ts'
import {petsWaitAt} from '../../world/build/waiting.ts'
import {petIdleClock,petSocialCues} from '../../world/pets/pet-social.ts'

// On a raft pets sit along the edge of the deck until everyone is ashore.
function sitOnRaft(pets:Team['pets'],owner:Group,seat:number,{dt,t,staying}:Frame){
 const raft=aboardNow(owner.position)
 if(!raft)return false
 pets.forEach((pet,j)=>{
  if(staying?.(pet.root)||pet.root.userData.commanded)return
  const p=petPlace(raft,seat,j),r=pet.root,k=Math.hypot(r.position.x-p.x,r.position.z-p.z)>7?1:1-Math.exp(-dt*7)
  r.position.set(r.position.x+(p.x-r.position.x)*k,p.y,r.position.z+(p.z-r.position.z)*k);r.rotation.y=turnToward(r.rotation.y,p.yaw,dt)
  pet.move(t+seat*1.2+j*.68,0,dt)
 })
 return true
}

type Team={follow:ReturnType<typeof trail>,pets:(Pick<ReturnType<typeof walker>,'root'|'move'>&{socialReady?:()=>boolean})[]}
type Frame={
 staying?:(root:Group)=>boolean
 /** The shared clock, which places everyone on a moving ride. */
 seconds?:number
 active:number,casting:boolean,key:string,dt:number,elapsed:number,t:number,
 floor:Floor,port?:Port,shot?:Conversation,dance?:(seat:number)=>DanceStep|undefined
}

const socialClocks=new WeakMap<Team,ReturnType<typeof petIdleClock>>()
const clocks=(team:Team)=>{let clock=socialClocks.get(team);if(!clock){clock=petIdleClock();socialClocks.set(team,clock)}return clock}
const turnToward=(from:number,to:number,dt:number)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*(1-Math.exp(-Math.max(0,dt)*9))

export function movePetTeams(teams:readonly Team[],players:readonly {root:Group}[],frame:Frame){
 const {active,casting,key,dt,elapsed,t,floor,port,shot}=frame
 teams.forEach((team,i)=>{
  const clock=clocks(team)
  if(!players[i]!.root.visible){clock.reset();return}
  if(i===active&&casting){
   clock.reset()
   team.pets.forEach((pet,j)=>{if(!frame.staying?.(pet.root)&&!pet.root.userData.commanded)pet.move(t+i*1.2+j*.68,0,dt)})
   return
  }
  if(sitOnRaft(team.pets,players[i]!.root,i,frame)){clock.reset();return}
  const owner=petsWaitAt(players[i]!.root.position,frame.seconds??t,floor)
  const visit=i===active||shot?.groupShot?shot:undefined
  const dance=frame.dance?.(i)
  const petDt=visit?Math.min(elapsed,.125):dt
  const poses=team.follow(owner,key,petDt,floor,visit,port)
  const eligible=team.pets.flatMap((pet,j)=>{
   const pose=poses[j]!
   return !pet.root.visible||frame.staying?.(pet.root)||!pet.root.matrixAutoUpdate||pet.socialReady?.()===false?[]:[{index:j,x:pose.x,y:pose.y+.008,z:pose.z,dragon:pet.root.name==='dragon'}]
  })
  const idle=clock.advance(key,owner,petDt,!visit&&!dance&&eligible.length>0&&eligible.every(p=>poses[p.index]!.distance<=Math.max(.003,petDt*.12)))
  const cues=petSocialCues(owner,eligible,idle,floor)
  team.pets.forEach((pet,j)=>{
   if(frame.staying?.(pet.root))return
   const pose=poses[j]!
   pet.root.position.set(pose.x,pose.y+.008,pose.z)
   const cue=cues.find(c=>c.index===j)
   pet.root.rotation.y=dance?0:cue?turnToward(pet.root.rotation.y,cue.yaw,petDt):pose.distance>.002||visit?pose.yaw:turnToward(pet.root.rotation.y,pose.yaw,petDt)
   // A pet carrying out an order takes its own steps this frame.
   if(!pet.root.userData.commanded)pet.move(t+i*1.2+j*.68,pose.distance,petDt,dance??cue?.pose)
  })
 })
}
