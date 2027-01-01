import type {Floor} from '../park/parade.ts'

// What the pets get up to while their owner stands still. Every page works it
// out from the island clock, so friends see the same play without a message.
export const span=14,patience=3.5
export const games=['tag','pat','tumble','ring','nap'] as const
export type Pastime=typeof games[number]
export const gags={boksul:'blanket',park:'blanket',tiger:'dizzy',curl:'sneeze',dragon:'puff',siru:'zoomies',wawa:'yap',nyang:'yap',tosil:'zoomies',mongsil:'blanket'} as const
export type Gag=typeof gags[keyof typeof gags]
type Point={x:number,z:number}
export type Pet={place:number,kind:string}
export type Part={what:Pastime|Gag,centre:Point,turn:number,index:number,count:number}

/** A small seeded dice; the same seed rolls the same numbers everywhere. */
export function dice(seed:number){
 let s=Math.imul(seed^0x9e3779b9,0x85ebca6b)>>>0
 return ()=>{
  s=s+0x6d2b79f5>>>0
  let v=Math.imul(s^s>>>15,s|1)
  v^=v+Math.imul(v^v>>>7,v|61)
  return ((v^v>>>14)>>>0)/4294967296
 }
}
export const shuffled=<V>(list:readonly V[],roll:()=>number)=>{
 const out=[...list]
 for(let i=out.length-1;i>0;i--){const k=Math.floor(roll()*(i+1));[out[i],out[k]]=[out[k]!,out[i]!]}
 return out
}
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const eight=[0,1,2,3,4,5,6,7].map(i=>i*Math.PI/4)
/** Level ground all round, so nobody plays over a step or through a wall. */
export function roomy(p:Point,reach:number,floor:Floor){
 const y=floor(p.x,p.z)
 return y!==null&&eight.every(a=>[.5,1].every(r=>{
  const h=floor(p.x+reach*r*Math.sin(a),p.z+reach*r*Math.cos(a))
  return h!==null&&Math.abs(h-y)<.2
 }))
}
// Beside and in front of the owner first: behind them nobody would see it.
const sides=[1.45,-1.45,.6,-.6,2.2,-2.2]
export type Other=Point&{role?:number}
/** Everybody's pets keep to their own side. Two owners on one spot split it left and right. */
function mine(p:Point,owner:Point,role:number,o:Other){
 if(gap(p,o)<=1.9)return false
 if(o.role===undefined)return true
 return gap(owner,o)<.8?(p.x-owner.x)*(role<o.role?-1:1)>.5:gap(p,o)>gap(p,owner)+.25
}
/** Playgrounds near the owner. Behind them only further off, where they do not hide the play. */
export function playgrounds(owner:Point,role:number,others:readonly Other[],count:number,floor:Floor,roll:()=>number){
 const found:Point[]=[]
 const angles=[...shuffled(sides.slice(0,4),roll),...shuffled(sides.slice(4),roll),Math.PI]
 for(const far of [2.5,3.3,4.1])for(const a of angles){
  if(Math.abs(a)>2&&far<(a===Math.PI?4:3))continue
  const p={x:owner.x+far*Math.sin(a),z:owner.z+far*Math.cos(a)}
  if(found.length<count&&found.every(q=>gap(p,q)>2.7)&&others.every(o=>mine(p,owner,role,o))&&roomy(p,1.45,floor))found.push(p)
 }
 return found
}
/** Who plays what for one stretch of the clock. A pet without a part simply waits by its owner. */
export function planPlay(role:number,block:number,pets:readonly Pet[],owner:Point,others:readonly Other[],floor:Floor){
 const roll=dice(block*4+role),parts=new Map<number,Part>()
 const surprise=roll()<.45,order=shuffled(pets,roll),what=shuffled(games,roll)
 // Each pet's own little habit turns up now and then, one at a time. Boksul's is the favourite.
 const star=surprise||pets.length===1?order.find(p=>gags[p.kind as keyof typeof gags]==='blanket'&&roll()<.5)??order[0]:undefined
 const rest=order.filter(p=>p!==star)
 const teams:Pet[][]=rest.length>3?[rest.slice(0,2),rest.slice(2)]:rest.length>1?[rest]:[]
 const spots=playgrounds(owner,role,others,teams.length+(star?1:0),floor,roll)
 const gag=star&&gags[star.kind as keyof typeof gags],centre=star&&spots.shift()
 if(star&&gag&&centre)parts.set(star.place,{what:gag,centre,turn:roll()*6,index:0,count:1})
 teams.forEach((team,i)=>{
  const centre=spots[i],turn=roll()*6
  if(centre)team.forEach((p,index)=>parts.set(p.place,{what:what[i]!,centre,turn,index,count:team.length}))
 })
 return parts
}
