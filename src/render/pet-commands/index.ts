import type * as T from 'three'
import type {Floor} from '../../world/parade.ts'
import type {Pose} from '../../world/pair.ts'
import type {Game} from '../../world/social/game-pose.ts'
import {ownerOf,petAt} from '../../world/social/pet-dash.ts'
import {isDance} from '../../world/dance.ts'
import type {Order} from '../../world/pet-commands/acts.ts'
import {commandMail,petCommands,readCommand,type PetCommand} from '../../world/pet-commands/data.ts'
import type {petTeams} from '../pet-teams.ts'
import type {travelPetFollowers} from '../travel-pet-follow.ts'
import {commandBar} from './bar.ts'
import {commandStage,type Actor} from './stage.ts'

type Live={get:(role:number)=>Pose|null,visit:(to:number,mail:object)=>boolean,visits:(hear:(from:number,mail:unknown)=>void)=>void}
type Context={
 actors:readonly {root:T.Object3D}[],role:()=>number,live:Live|null,
 companions:Pick<ReturnType<typeof petTeams>,'model'>,followers:Pick<ReturnType<typeof travelPetFollowers>,'model'>,
 staying:(root:T.Group)=>boolean,dash:()=>Game|undefined,now:()=>number,notice:(text:string)=>void
}
const roles=[0,1,2,3],places=[0,1,2,3,4],nobody=places.map(()=>undefined)
export function petOrders(ctx:Context){
 const {live}=ctx,stage=commandStage(),orders:(Order|undefined)[]=[],heard:(PetCommand|undefined)[]=[]
 const show=commandBar(give)
 let clock=0,last=-Infinity,allowed=false
 function model(slot:number):Actor|undefined{
  const id=petAt(slot),owner=ownerOf(slot)
  if(!id)return
  const actor:Actor|undefined=id==='siru'||(owner>>1)!==(ctx.role()>>1)?ctx.followers.model(slot):ctx.companions.model(owner%2 as 0|1,id)
  return actor?.root.visible&&!ctx.staying(actor.root)?actor:undefined
 }
 function begin(role:number,command:PetCommand){
  const {x,z}=ctx.actors[role]!.root.position
  orders[role]=command==='come'?undefined:{command,start:clock,x,z}
 }
 function give(command:PetCommand){
  if(!allowed||clock-last<.35)return
  last=clock
  begin(ctx.role(),command)
  ctx.notice(petCommands[command].say)
  for(const to of roles)if(to!==ctx.role())live?.visit(to,commandMail(command))
 }
 live?.visits((from,mail)=>{const command=readCommand(mail);if(command&&roles.includes(from)&&from!==ctx.role())heard[from]=command})
 function tick(t:number,dt:number,floor:Floor,free:boolean,trick:boolean){
  // Away for a while: indoors, sailing or on another island. A slow phone's
  // long frame is not an absence.
  if(t-clock>3){stage.clear();orders.length=heard.length=0}
  clock=t
  const carried=new Set<number>()
  for(const role of roles){
   const game=role===ctx.role()?ctx.dash():live?.get(role)?.game
   if(game?.kind==='dash'&&game.until>ctx.now())carried.add(game.slot)
  }
  const people=ctx.actors.map(({root:{position:{x,z},rotation}})=>({x,z,yaw:rotation.y})),near=people.filter((_,i)=>ctx.actors[i]!.root.visible)
  for(const role of roles){
   const own=role===ctx.role(),peer=own?undefined:live?.get(role),root=ctx.actors[role]?.root
   if(!root||live&&!own&&!peer){for(const i of places)stage.giveBack(role*5+i);continue}
   const command=heard[role]
   if(command){heard[role]=undefined;if(root.visible)begin(role,command)}
   const able=root.visible&&(own?free&&!trick:!!peer&&!isDance(peer.action)&&!peer.vehicle&&!peer.tubes&&!peer.rail||!live)
   if(own&&trick)for(const i of places)stage.giveBack(role*5+i,false)
   const pets=places.map(i=>carried.has(role*5+i)?undefined:model(role*5+i))
   if(own)allowed=able&&pets.some(Boolean)
   if(!stage.play(role*5,able?pets:nobody,people[role],orders[role],t,dt,floor,near))orders[role]=undefined
  }
  show(allowed,orders[ctx.role()]?.command)
 }
 return {tick}
}
