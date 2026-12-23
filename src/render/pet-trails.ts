import type {Group} from 'three'
import type {Port} from '../world/harbor.ts'
import type {trail,Conversation,Floor} from '../world/parade.ts'
import type {walker} from './walker.ts'
import type {DanceStep} from '../world/dance.ts'

type Team={follow:ReturnType<typeof trail>,pets:Pick<ReturnType<typeof walker>,'root'|'move'>[]}
type Frame={
 staying?:(root:Group)=>boolean
 active:number,casting:boolean,key:string,dt:number,elapsed:number,t:number,
 floor:Floor,port?:Port,shot?:Conversation,dance?:(seat:number)=>DanceStep|undefined
}

export function movePetTeams(teams:readonly Team[],players:readonly {root:Group}[],frame:Frame){
 const {active,casting,key,dt,elapsed,t,floor,port,shot}=frame
 teams.forEach((team,i)=>{
  if(!players[i]!.root.visible)return
  if(i===active&&casting){
   team.pets.forEach((pet,j)=>{if(!frame.staying?.(pet.root))pet.move(t+i*1.2+j*.68,0,dt)})
   return
  }
  const visit=i===active||shot?.groupShot?shot:undefined
  const dance=frame.dance?.(i)
  const petDt=visit?Math.min(elapsed,.125):dt
  const poses=team.follow(players[i]!.root.position,key,petDt,floor,visit,port)
  team.pets.forEach((pet,j)=>{
   if(frame.staying?.(pet.root))return
   const pose=poses[j]!
   pet.root.position.set(pose.x,pose.y+.008,pose.z)
   pet.root.rotation.y=dance?0:pose.yaw
   pet.move(t+i*1.2+j*.68,pose.distance,petDt,dance)
  })
 })
}
