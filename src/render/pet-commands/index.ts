import {seatLimit} from '../../world/homes/house-lots.ts'
import * as T from 'three'
import type {Floor} from '../../world/park/parade.ts'
import type {Pose} from '../../world/talk/pair.ts'
import type {Game} from '../../world/social/game-pose.ts'
import {petStride} from '../../world/pets/pet-looks.ts'
import {ownerOf,petAt} from '../../world/social/pet-dash.ts'
import {isDance} from '../../world/quests/dance.ts'
import type {Order} from '../../world/pet-commands/acts.ts'
import {landing} from '../../world/pet-commands/fetch.ts'
import {commandMail,petCommands,readCommand,toys,type PetCommand,type Said,type Toy} from '../../world/pet-commands/data.ts'
import {biteTarget,tricks} from '../../world/pet-commands/bite.ts'
import {worldNames} from '../online/island-storage.ts'
import {enabled} from '../pets/toy-hammer.ts'
import type {petTeams} from '../pets/pet-teams.ts'
import type {travelPetFollowers} from '../travel/travel-pet-follow.ts'
import {commandBar} from './bar.ts'
import {fetching,type Thrower} from './fetching.ts'
import {gathering} from './gathering.ts'
import {idling} from './idling.ts'
import {snowFight} from './snow-fight.ts'
import {commandStage,type Actor} from './stage.ts'

type Live={get:(role:number)=>Pose|null,visit:(to:number,mail:object)=>boolean,visits:(hear:(from:number,mail:unknown)=>void)=>void}
type Context={
 scene:T.Object3D,lens:T.PerspectiveCamera,actors:readonly Thrower[],role:()=>number,live:Live|null,
 companions:Pick<ReturnType<typeof petTeams>,'model'>,followers:Pick<ReturnType<typeof travelPetFollowers>,'model'>,
 staying:(root:T.Group)=>boolean,dash:()=>Game|undefined,hidden:(role:number)=>boolean,now:()=>number,notice:(text:string)=>void
}
const places=Array.from({length:petStride},(_,i)=>i),nobody=places.map(()=>undefined),eye=new T.Vector3()
export function petOrders(ctx:Context){
 const {live}=ctx,stage=commandStage(),orders:(Order|undefined)[]=[],heard:(Said|undefined)[]=[]
 const roles=Array.from({length:seatLimit()},(_,i)=>i),games=roles.map(role=>fetching(ctx.scene,stage,role)),idle=roles.map(role=>idling(ctx.scene,stage,role)),fights=roles.map(role=>snowFight(ctx.scene,stage,role))
 const gather=gathering(stage),show=commandBar(give,pitch,sic)
 let clock=0,last=-Infinity,allowed=false,turn=Math.floor(Math.random()*petStride),ground:Floor=()=>null
 function model(slot:number):Actor|undefined{
  const id=petAt(slot),owner=ownerOf(slot)
  // Those of somebody at play watch from beside the court.
  if(!id||ctx.actors[owner]?.root.userData.sideline)return
  const actor:Actor|undefined=id==='siru'||(owner>>1)!==(ctx.role()>>1)?ctx.followers.model(slot):ctx.companions.model(owner%2 as 0|1,id)
  return actor?.root.visible&&!ctx.staying(actor.root)?actor:undefined
 }
 function begin(role:number,said:Said){
  const {root}=ctx.actors[role]!,{x,z}=root.position
  orders[role]=undefined;fights[role]!.stop()
  if('bite' in said){
   games[role]!.stop();fights[role]!.begin(said.bite,places.filter(i=>model(role*petStride+i)),clock)
   if(role!==ctx.role()&&said.bite.target===ctx.role())ctx.notice(worldNames[role]+'네 펫들이 눈을 던진다!')
   return
  }
  if('toss' in said){games[role]!.begin(said.toss,root,clock);return}
  games[role]!.stop()
  // Called over, they stay by their owner for a while.
  if(said.command==='come')idle[role]!.stop(clock+15)
  if(said.command!=='come')orders[role]={command:said.command,start:clock,x,z}
 }
 function say(said:Said,words:string){
  last=clock
  begin(ctx.role(),said)
  // On a phone the words would lie over the buttons; the lit button says enough.
  if(innerWidth>675)ctx.notice(words)
  for(const to of roles)if(to!==ctx.role())live?.visit(to,commandMail(said))
 }
 const early=()=>!allowed||clock-last<.35
 function give(command:PetCommand){if(!early())say({command},petCommands[command].say)}
 /** On screen, and not behind the buttons in the lower corner. */
 function seen({x,y,z}:{x:number,y:number,z:number}){
  const p=eye.set(x,y,z).project(ctx.lens),tall=ctx.lens.aspect<1
  return Math.abs(p.x)<.86&&p.y<.8&&p.y>(tall?-.16:-.6)&&!(p.x>.5&&p.y<.05)
 }
 function pitch(toy:Toy){
  const role=ctx.role()
  if(early())return
  if(games[role]!.toy()){ctx.notice('지금 물어오는 중이야!');return}
  const {root}=ctx.actors[role]!,to=landing({x:root.position.x,z:root.position.z,yaw:root.rotation.y},toy,ground,seen)
  if(!to){ctx.notice('조금 더 넓은 곳에서 던져 줘!');return}
  // Everyone gets a turn at winning.
  const here=places.filter(i=>model(role*petStride+i)),first=here[(turn+=1)%here.length]
  if(first!==undefined)say({toss:{toy,to,first}},toys[toy].say)
 }
 /** The hammer's rule for who may be teased, from further away. */
 function near(){
  const me=ctx.role()
  return biteTarget(roles.flatMap(role=>{
   const root=ctx.actors[role]?.root,pose=role===me?undefined:live?.get(role)
   if(!root?.visible||ctx.hidden(role)||live&&role!==me&&!pose)return []
   const {x,y,z}=root.position,off=live&&role!==me?pose!.hammerOff:!enabled(role)
   return [{role,x,y,z,hammerOff:off||undefined,vehicle:pose?.vehicle,carpool:pose?.carpool,fall:pose?.fall}]
  }),me)?.role
 }
 function sic(){
  const here=places.filter(i=>model(ctx.role()*petStride+i)),target=near()
  if(early()||fights[ctx.role()]!.busy()||target===undefined||!here.length)return
  // Boksul walks first in every family; if they are away, the next pet steps in.
  say({bite:{trick:tricks[turn=(turn+1)%10%2]!,target,first:here[0]!}},'복슬아, 물어!')
 }
 live?.visits((from,mail)=>{const said=readCommand(mail);if(said&&roles.includes(from)&&from!==ctx.role()&&!('bite' in said&&(said.bite.target===from||said.bite.target===ctx.role()&&!enabled(ctx.role()))))heard[from]=said})
 function tick(t:number,dt:number,floor:Floor,free:boolean,trick:boolean){
  // Away for a while: indoors, sailing or on another island. A slow phone's
  // long frame is not an absence.
  if(t-clock>3){stage.clear();orders.length=heard.length=0;for(const g of [...games,...idle,...fights,gather])g.stop()}
  clock=t;ground=floor
  const carried=new Set<number>()
  for(const role of roles){
   const game=role===ctx.role()?ctx.dash():live?.get(role)?.game
   // "until" only names the claim; a pet is held until its owner tags the carrier.
   if(game?.kind==='dash')carried.add(game.slot)
  }
  const people=ctx.actors.map(({root:{position:{x,z},rotation}})=>({x,z,yaw:rotation.y})),around=people.filter((_,i)=>ctx.actors[i]!.root.visible)
  const company=(role:number)=>people.flatMap((p,i)=>i!==role&&ctx.actors[i]!.root.visible?[{...p,role:i}]:[])
  for(const role of roles){
   const own=role===ctx.role(),peer=own?undefined:live?.get(role),root=ctx.actors[role]?.root
   if(!root||live&&!own&&!peer){for(const i of places)stage.giveBack(role*petStride+i);games[role]!.stop();idle[role]!.stop();fights[role]!.stop();continue}
   const said=heard[role],game=games[role]!
   if(said){heard[role]=undefined;if(root.visible)begin(role,said)}
   const able=root.visible&&(own?free&&!trick:!!peer&&!isDance(peer.action)&&!peer.vehicle&&!peer.tubes&&!peer.rail||!live)
   if(own&&trick)for(const i of places)stage.giveBack(role*petStride+i)
   const pets=places.map(i=>carried.has(role*petStride+i)?undefined:model(role*petStride+i))
   if(own)allowed=able&&pets.some(Boolean)
   const me=people[role]!,fight=fights[role]!,target=ctx.actors[fight.target()??-1],fetch=able?game.acts(me,t,floor,places.filter(i=>pets[i]))??fight.acts(me,target,t,floor)??(own&&!orders[role]?gather.acts(role*petStride,places.filter(i=>pets[i]),i=>stage.where(role*petStride+i)??pets[i]?.root.position,me,t,floor):undefined):undefined,rest=idle[role]!
   if(!able||fetch||orders[role])rest.stop()
   const play=able&&!fetch&&!orders[role]?rest.acts(places.filter(i=>pets[i]).map(i=>({place:i,kind:petAt(role*petStride+i)!})),me,company(role),ctx.now()/1000,t,floor):undefined
   if(!stage.play(role*petStride,able?pets:nobody,me,orders[role],t,dt,floor,around,fetch??play))orders[role]=undefined
   if(able){game.draw(ctx.actors[role]!,t,floor);rest.draw(floor,dt)}
   else game.stop()
   if(able)fight.draw(target,t,floor,target?Math.hypot(target.root.position.x-people[ctx.role()]!.x,target.root.position.z-people[ctx.role()]!.z):0)
   else fight.stop()
  }
  const foe=allowed&&!fights[ctx.role()]!.busy()?near():undefined
  show(allowed,orders[ctx.role()]?.command??games[ctx.role()]!.toy(),foe===undefined?undefined:worldNames[foe])
 }
 return {tick}
}
