import type {Region} from '../../land/terrain.ts'
import {common,type Move} from './moves.ts'
import {own} from './island-moves.ts'
import {fade,still,type Pose} from './pose.ts'

type Habit=keyof typeof common
// Every cat knows every common move; its habits are the ones it falls back on.
const habits:Readonly<Record<Region,readonly Habit[]>>={
 home:['kneading','looking','flopping'],
 lava:['napping','scratching','stretching'],
 ice:['shaking','washing','pouncing'],
 sky:['looking','stretching','napping'],
 amazon:['pouncing','chasing','scratching'],
 deep:['washing','kneading','shaking'],
 desert:['flopping','napping','stretching'],
 moon:['chasing','looking','washing'],
 squirrel:['pouncing','chasing','kneading']
}
const all=Object.keys(common) as Habit[]
// Asleep in front of a visitor would be rude, and a cat on its side cannot greet.
const alone:readonly Habit[]=['napping','flopping']
/** The nth thing a cat does: its own trick every third time, never the same twice running. */
export function choose(id:Region,n:number,near:boolean):Habit|'own'{
 if(n%3===0)return 'own'
 const list=(n%3===1?habits[id]:all.filter(k=>!habits[id].includes(k))).filter(k=>!near||!alone.includes(k))
 return list[Math.floor(n/3)%list.length]!
}
export const moveOf=(id:Region,name:Habit|'own'):Move=>name==='own'?own[id]:common[name]
/** Keeps one cat busy. `free` is false while it walks, greets or talks. */
export function routine(id:Region){
 let n=0,name:Habit|'own'|undefined,start=0,held=0,weight=0,rest=NaN,last=0
 return {
  /** True while the paws have to stay where they are. */
  busy:()=>!!name,
  name:()=>name,
  at(t:number,free:boolean,near:boolean):Pose{
   const dt=Math.max(0,t-last);last=t
   if(Number.isNaN(rest))rest=t+2.5
   if(!name){
    if(!free)rest=Math.max(rest,t+1.2)
    else if(t>=rest){name=choose(id,n++,near);start=t;weight=1}
    if(!name)return still()
   }
   const move=moveOf(id,name),calm=free&&!(near&&name!=='own'&&alone.includes(name))
   // Interrupted: hold the moment and ease out of it.
   if(calm&&weight===1)held=t-start
   else weight=Math.max(0,weight-dt/.4)
   if(!weight||held>=move.length){
    name=undefined;held=0;rest=t+1.4+(n*1.7)%2.6
    return still()
   }
   const p=still();move.pose(p,held)
   return weight===1?p:fade(p,weight*weight*(3-2*weight))
  }
 }
}
