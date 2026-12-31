import * as T from 'three'
import {sheet,yard,type V} from '../boats/boat-form.ts'
import {boardingSpot,sunDeck} from '../../world/cruise/route.ts'
import {paint} from './paint.ts'

// Decks are drawn from one rounded outline each: walls, windows, planks and
// railings all follow it, so nothing hangs over or falls short.
type Yard=ReturnType<typeof yard>
export type Outline={z0:number,z1:number,half:number}
/** A deck floor with its cabins below it, and how tall those are. */
export type Deck={floor:Outline,wall:Outline,y:number,h:number,windows:number,sill:number,tall:number,band:number}
/** Heights here count from 1.5 m above the water line; the liner lifts them. */
export const sun=7.62,raised=1.5
export const decks:readonly Deck[]=[
 {floor:{z0:-15.6,z1:10.5,half:3.92},wall:{z0:-13.9,z1:9.2,half:2.95},y:2.4,h:2.62,windows:.98,sill:.62,tall:1.22,band:paint.gold},
 {floor:{z0:-15.4,z1:9.75,half:3.62},wall:{z0:-12.4,z1:7.3,half:2.75},y:5.02,h:2.6,windows:1.12,sill:.6,tall:1.2,band:paint.teal},
 {floor:{z0:4.9,z1:8.3,half:3.05},wall:{z0:4.5,z1:7.5,half:2.5},y:sun,h:2.1,windows:.86,sill:.72,tall:.92,band:paint.red}
]
const side=.34,front=.62
export function edge({z0,z1,half}:Outline,t:number){
 const a=t*Math.PI*2,c=Math.cos(a),s=Math.sin(a),mid=(z0+z1)/2,l=(z1-z0)/2
 return {x:half*Math.sign(c)*Math.abs(c)**side,z:mid+l*Math.sign(s)*Math.abs(s)**(s>0?front:.3)}
}
/** A thin rail with one bend per point, far lighter than a full tube. */
export function wire(y:Yard,color:number,points:readonly V[],r:number,closed=true,sides=5){
 y.put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed),points.length*(closed?1:2),r,sides,closed),color)
}
// The same outline by its true length, so corners stay round.
const laps=new Map<string,ReturnType<typeof round>>()
export function lap(o:Outline,k:number){
 const key=[o.z0,o.z1,o.half].join();let all=laps.get(key)
 if(!all)laps.set(key,all=round(o,.42))
 return all[Math.round(k*all.length)%all.length]!
}
const turns=(o:Outline)=>{lap(o,0);return laps.get([o.z0,o.z1,o.half].join())!.length}
// Even steps along the outline, with the way it faces.
export function round(o:Outline,gap:number){
 const fine=Array.from({length:721},(_,i)=>edge(o,i/720)),runs=[0]
 for(let i=1;i<fine.length;i++)runs.push(runs[i-1]!+Math.hypot(fine[i]!.x-fine[i-1]!.x,fine[i]!.z-fine[i-1]!.z))
 const all=runs.at(-1)!,n=Math.round(all/gap);let k=0
 return Array.from({length:n},(_,i)=>{
  const d=(i+.5)*all/n;while(runs[k+1]!<d)k++
  const a=fine[k]!,b=fine[k+1]!,m=(d-runs[k]!)/(runs[k+1]!-runs[k]!||1)
  return {x:a.x+(b.x-a.x)*m,z:a.z+(b.z-a.z)*m,yaw:Math.atan2(b.z-a.z,-(b.x-a.x))}
 })
}
const reach=(o:Outline,x:number)=>{
 // Where a plank at x meets the outline, found along its own edge.
 const c=Math.min(1,Math.abs(x)/o.half)**(1/side),s=Math.sqrt(Math.max(0,1-c*c)),mid=(o.z0+o.z1)/2,l=(o.z1-o.z0)/2
 return [mid-l*s**.3,mid+l*s**front] as const
}
export function deckFloor(y:Yard,d:Deck,top=d.y){
 const planks=(o:Outline,h:number)=>{
  const n=Math.floor(o.half*2/.42)
  for(let i=0;i<n;i++){const w=o.half*2/n,x=-o.half+(i+.5)*w,[a,b]=reach(o,Math.abs(x)+w*.32);y.put(new T.BoxGeometry(w-.02,.07,b-a),i%2?0xe0ac74:0xd59d64,[x,h-.035,(a+b)/2])}
 }
 const lip=(o:Outline,h:number,color:number)=>{
  const loop=(k:number,q:number):V=>{const p=lap(o,k);return [p.x,h-.24+q*.22,p.z]}
  y.put(sheet(turns(o),1,loop),color);y.put(sheet(turns(o),1,(k,q)=>{const p=lap(o,k),m=(o.z0+o.z1)/2;return [p.x*q,h-.22,m+(p.z-m)*q]}),paint.white)
  wire(y,paint.gold,round(o,.6).map(p=>[p.x,h-.02,p.z] as V),.075)
 }
 planks(d.floor,top);lip(d.floor,top,paint.white)
 if(d.y===sun-2.6){planks(sunDeck,sun);lip(sunDeck,sun,paint.white)}
 if(d.y===sun){const o={...d.wall,z0:d.wall.z0-.3,z1:d.wall.z1+.45,half:d.wall.half+.3},h=sun+d.h+.2;y.put(sheet(6,turns(o),(u,k)=>{const p=lap(o,k),m=(o.z0+o.z1)/2;return [p.x*(1-u),h+.34*Math.sin(u*Math.PI/2),m+(p.z-m)*(1-u)]}),paint.white);lip(o,h,paint.red)}
}
export function cabins(y:Yard,panes:Yard,d:Deck){
 const {wall:o,y:base,h}=d,skin=(from:number,to:number,out:number,color:number)=>{const skin={z0:o.z0-out,z1:o.z1+out,half:o.half+out};y.put(sheet(turns(skin),1,(k,q)=>{const p=lap(skin,k);return [p.x,from+(to-from)*q,p.z]}),color)}
 skin(base,base+h-.2,0,paint.white);skin(base,base+.34,.03,d.band);skin(base+h-.5,base+h-.4,.03,paint.gold)
 for(const [i,p] of round(o,d.windows).entries()){
  const nx=Math.sin(p.yaw),nz=Math.cos(p.yaw),mid=base+d.sill+d.tall/2,at=(out:number,up=0):V=>[p.x+nx*out,mid+up,p.z+nz*out],w=d.windows*.56
  if(d.y===2.4&&i%9===4){
   // A panelled door between the windows of the promenade.
   y.put(new T.BoxGeometry(w+.2,1.98,.08),paint.teal,at(.02,-.24),[0,p.yaw,0]);panes.put(new T.BoxGeometry(w-.1,.62,.05),undefined,at(.06,.2),[0,p.yaw,0]);y.put(new T.SphereGeometry(.05,6,5),paint.gold,at(.1,-.32));continue
  }
  y.put(new T.BoxGeometry(w+.16,d.tall+.16,.07),paint.gold,at(.015),[0,p.yaw,0])
  panes.put(new T.BoxGeometry(w,d.tall,.06),undefined,at(.045),[0,p.yaw,0])
  y.put(new T.BoxGeometry(w,.05,.05),paint.white,at(.075,d.tall*.18),[0,p.yaw,0])
 }
}
/** The gates in the top rail on either side, where a gangway lands. */
export const deckGate={x:3.28,wide:1.5} as const
/** One gate of three bars, drawn from its hinge toward the bow. */
export function gateLeaf(y:Yard){
 const w=deckGate.wide-.16
 for(const [h,r,c] of [[.98,.055,paint.oak],[.66,.025,paint.white],[.36,.025,paint.white]] as const)y.put(new T.CylinderGeometry(r,r,w,6),c,[0,h,.08+w/2],[Math.PI/2,0,0])
 for(const z of [.1,w/2+.08,w+.06])y.put(new T.CylinderGeometry(.03,.03,.94,6),paint.white,[0,.51,z])
}
export function rails(y:Yard,d:Deck){
 const fence=(o:Outline,base:number,open=false)=>{
  const inside={z0:o.z0+.12,z1:o.z1-.12,half:o.half-.12},gate=(p:{z:number},more:number)=>open&&Math.abs(p.z-boardingSpot)<deckGate.wide/2+more,posts=round(inside,1.05).filter(p=>!gate(p,.25))
  for(const p of posts)y.put(new T.CylinderGeometry(.035,.045,.96,6),paint.white,[p.x,base+.48,p.z])
  for(const [h,r,c] of [[.98,.055,paint.oak],[.66,.025,paint.white],[.36,.025,paint.white]] as const){
   const line=round(inside,.6)
   if(!open){wire(y,c,line.map(p=>[p.x,base+h,p.z] as V),r);continue}
   // Two runs, round the bow and round the stern, with the gates between them.
   for(const e of [-1,1]){
    const ends=[-1,1].map(s=>[s*deckGate.x,base+h,boardingSpot+e*deckGate.wide/2] as V),run=line.filter(p=>(p.z-boardingSpot)*e>deckGate.wide/2+.2),at=run.findIndex((p,i)=>{const b=run[(i+run.length-1)%run.length]!;return Math.hypot(p.x-b.x,p.z-b.z)>1})
    const way=[...run.slice(at),...run.slice(0,at)].map(p=>[p.x,base+h,p.z] as V),first=Math.sign(way[0]![0])<0?0:1
    wire(y,c,[ends[first]!,...way,ends[1-first]!],r,false)
   }
  }
  if(open)for(const s of [-1,1])for(const e of [-1,1]){const z=boardingSpot+e*deckGate.wide/2;y.put(new T.CylinderGeometry(.06,.07,1.08,8),paint.white,[s*deckGate.x,base+.54,z]);y.put(new T.SphereGeometry(.09,10,8),paint.gold,[s*deckGate.x,base+1.12,z])}
 }
 if(d.y===sun)return
 if(d.y>2.4)fence(d.floor,d.y)
 if(d.y===sun-2.6)fence(sunDeck,sun,true)
 // Slim pillars carry the deck above along the promenade.
 for(const p of round({...d.floor,z0:d.floor.z0+.3,z1:d.floor.z1-.5,half:d.floor.half-.3},3.1))if(p.z<(d.y>2.4?d.wall.z1:5))y.put(new T.CylinderGeometry(.06,.07,d.h-.16,8),paint.white,[p.x,d.y+d.h/2-.08,p.z])
}
