import type {Floor} from '../park/parade.ts'
import {over,ready} from '../pet-commands/idle-acts.ts'
import {dice,gags,games,roomy,shuffled,type Part,type Pet} from '../pet-commands/idle-plan.ts'
import {petHouse} from './data.ts'
import {hidden,onFloor,type Spot} from './spot.ts'

// Pets let loose at home go their own way. Every page works out the same day
// from the island clock, so friends see the same play without a message.
type Point={x:number,z:number}
/** Seconds to run over, then the game itself. */
export const gather=7.6,stretch=gather+over-ready+1
/** `indoors` and `eat` are for one pet; every other errand is a game out on the lawn. */
export type Errand=Part|{what:'eat'|'indoors',centre:Point,turn:number,index:number,count:1}
export const isGame=(e:Errand):e is Part=>e.what!=='eat'&&e.what!=='indoors'

/** Open lawn round the pets' house, nearest first, where a game has room. */
export function meadows(s:Spot,floor:Floor,most=8):Point[]{
 const found:Point[]=[]
 const tries:Point[]=[],door=doorstep(s)
 // Straight over from the door: not across the fence into somebody's flower beds.
 const open=(p:Point)=>{const n=Math.ceil(Math.hypot(p.x-door.x,p.z-door.z)/.4);for(let i=1;i<n;i++)if(floor(door.x+(p.x-door.x)*i/n,door.z+(p.z-door.z)*i/n)===null)return false;return true}
 // In front of the house and beside it. Behind it nobody would see them.
 for(const far of [3.9,5.8,7.6,9.4])for(let i=0;i<13;i++){const a=(i-6)*Math.PI/10.6;tries.push({x:s.x+far*1.15*Math.sin(a),z:s.z+1.6+far*Math.cos(a)})}
 // Nor under a crown, which stands between them and the camera.
 const covered=(p:Point)=>hidden(p,4,9.5)
 for(const shade of [false,true])for(const p of tries)if((shade?found.length<3:!covered(p))&&found.length<most&&open(p)&&found.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>3.6)&&roomy(p,1.7,floor))found.push(p)
 return found
}
/** Three cushions at the back of the room and the two bowls beside the step. */
export const cushion=(s:Spot,i:number)=>onFloor(s,[-.95,.95,0][i%3]!,[-.42,-.42,-.6][i%3]!)
export const doorstep=(s:Spot,out=1.25)=>onFloor(s,0,petHouse.deep+out)
export const bowl=(s:Spot)=>onFloor(s,2.24,petHouse.deep+.74)
/** Who does what for one stretch. `tall` pets do not fit through the little door. */
export function planRoam(role:number,block:number,pets:readonly (Pet&{tall?:boolean})[],s:Spot,lawn:readonly Point[],night=false){
 const roll=dice(block*8+role+0x5e7),out=new Map<number,Errand>(),spots=shuffled(lawn,roll),what=shuffled(games,roll)
 let rest=shuffled(pets,roll)
 // Somebody is often hungry or sleepy, and more of them are sleepy at night.
 const beds=night?2:roll()<.4?1:0
 for(let i=0;i<beds&&rest.length>1;i++){
  const p=rest.find(p=>!p.tall)
  if(!p)break
  out.set(p.place,{what:'indoors',centre:cushion(s,i),turn:0,index:i,count:1});rest=rest.filter(q=>q!==p)
 }
 if(rest.length!==2&&roll()<.45){const p=rest.shift();if(p)out.set(p.place,{what:'eat',centre:bowl(s),turn:0,index:0,count:1})}
 const own=roll()<.4&&rest.length!==2?rest.shift():undefined
 const alone=own?[own]:[],teams=rest.length>5?[rest.slice(0,2),rest.slice(2,Math.ceil(rest.length/2)+1),rest.slice(Math.ceil(rest.length/2)+1)]:rest.length>3?[rest.slice(0,2),rest.slice(2)]:rest.length>1?[rest]:(alone.push(...rest),[])
 teams.forEach((team,i)=>{
  const centre=spots.shift(),turn=roll()*6
  if(centre)team.forEach((p,index)=>out.set(p.place,{what:what[i]!,centre,turn,index,count:team.length}))
 })
 for(const p of alone){
  const centre=spots.shift(),turn=roll()*6
  if(centre)out.set(p.place,{what:gags[p.kind as keyof typeof gags]??'nap',centre,turn,index:0,count:1})
 }
 return out
}
/** A place `metres` along a path that starts at `from`. */
export function along(from:Point,path:readonly Point[],metres:number):Point{
 let a=from,left=Math.max(0,metres)
 for(const b of path){
  const d=Math.hypot(b.x-a.x,b.z-a.z)
  if(left<=d)return d<1e-6?b:{x:a.x+(b.x-a.x)*left/d,z:a.z+(b.z-a.z)*left/d}
  left-=d;a=b
 }
 return a
}
export const pathLength=(from:Point,path:readonly Point[])=>path.reduce((n,p,i)=>{const q=i?path[i-1]!:from;return n+Math.hypot(p.x-q.x,p.z-q.z)},0)
