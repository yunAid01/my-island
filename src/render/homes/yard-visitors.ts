import * as T from 'three'
import {yardCenter} from '../../world/homes/boksul-yard.ts'
import {playAt} from '../../world/accounts/enrollment.ts'
import type {PetId} from '../../world/pets/pet-looks.ts'
import type {Pose} from '../../world/talk/pair.ts'
import type {petTeams} from '../pets/pet-teams.ts'
import {enrollment} from '../hud/enrollment.ts'
import type {petFreedom} from '../pet-home/freedom.ts'
import {nurseryMenu,type Activity} from './nursery-menu.ts'
const places={sled:-7.22,slide:5.14,gym:7.22,ball:0}
type Teams=ReturnType<typeof petTeams>
type Visit={id:PetId,seat:0|1,model:ReturnType<Teams['model']>,origin:T.Vector3,rotation:T.Euler}
export function yardVisitors(teams:Teams,online:boolean,seat:0|1,reset:()=>void,free:ReturnType<typeof petFreedom>){
 const roster=enrollment(online,seat)
 const school=nurseryMenu(reset)
 const here=new Map<T.Group,Visit>()
 let game:Activity|undefined,until=0
 function refresh(){
  for(const seat of [0,1] as const)free.enrol(seat,roster.list(seat))
  for(const [root,v] of here){
   if(roster.list(v.seat).includes(v.id))continue
   root.position.copy(v.origin);root.rotation.copy(v.rotation)
   here.delete(root)
  }
  for(const seat of [0,1] as const)for(const id of roster.list(seat)){
   const model=teams.model(seat,id),root=model.root
   if(!here.has(root))here.set(root,{seat,id,model,origin:root.position.clone(),rotation:root.rotation.clone()})
  }
 }
 refresh()
 function open(seat:0|1,now:()=>number,greet:()=>void){
  if(game){game=undefined;return}
  school.open(seat,roster.list(seat),id=>{roster.toggle(seat,id);refresh()},greet,
   choice=>{game=choice;until=now()+14})
 }
 function focus(t:number,canWatch:boolean){
  if(t>=until||!canWatch)game=undefined
  return game
 }
 function frame(lens:T.Camera,u:number,target:T.Vector3,aspect:number){
  const x=game?places[game]:0,wide=!game||game==='ball'
  const aim=new T.Vector3(yardCenter.x+x,wide?.91:1.34,yardCenter.z+(wide?.43:0))
  const eye=new T.Vector3(!game?.12:wide?.18:x<0?.86:-.86,.66,1).normalize()
  const reach=wide?Math.max(9.2,7.56/aspect):Math.max(8.2,6.1/aspect)
  lens.position.lerp(eye.multiplyScalar(reach).add(aim),u)
  lens.lookAt(target.clone().lerp(aim,u))
 }
 function tick(t:number,dt:number,onHome:boolean){
  for(const [root,{seat,id,model}] of here){
   root.visible=onHome
   if(!onHome)continue
   const pose=playAt(seat,id,t)
   const x=yardCenter.x+pose.x,z=yardCenter.z+pose.z
   const step=Math.hypot(x-root.position.x,z-root.position.z)
   root.position.set(x,pose.y,z)
   root.rotation.y=pose.yaw
   model.move(t,Math.min(step,4.5*dt),dt)
  }
 }
 return {open,opened:school.opened,focus,frame,tick,packet:(seat:0|1)=>({...roster.packet(seat),...free.packet(seat)}),staying:(root:T.Group)=>here.has(root)||free.holds(root),
  observe:(peer?:Pose|null)=>{roster.observe(peer);free.observe(peer);refresh()}}
}
