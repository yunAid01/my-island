import {route} from '../land/footpath.ts'
import {fieldSpawns} from '../monsters/field-spawns.ts'
import {rim} from '../land/basins.ts'
import {islandPaths} from '../land/island-paths.ts'
import type {IslandId} from '../land/islands.ts'
import {ground} from '../travel/journey.ts'
import {gap,lifeCycle,mix,timetable,type Moment,type Point} from './day-plan.ts'
import {likes,pairings} from './island-life-data.ts'
import {settle} from '../talk/community.ts'
import {pond} from '../waterpark/waters.ts'
import type {Region} from '../land/terrain.ts'

// Four neighbours on every travel island live by a shared clock: every two
// minutes each picks somewhere new to be. Friends meet to talk, the others
// fish, nap, read or dance as their own character likes. Nothing is stored
// or sent; both players work out the same day from the same time.
export {lifeCycle}
export type {Moment}

function village(id:IslandId&Exclude<Region,'home'>,seed:number){
 const {residents}=settle(id,seed),paths=islandPaths(id,seed),beasts=fieldSpawns(id,seed),salt=mix(seed*31+id.length*977+id.charCodeAt(0))
 const dry=(x:number,z:number)=>paths.clear(x,z)
 const open=(p:Point,r=1)=>dry(p.x,p.z)&&[0,1,2,3,4,5,6,7].every(k=>dry(p.x+r*Math.cos(k*Math.PI/4),p.z+r*Math.sin(k*Math.PI/4)))
 const wild=(p:Point)=>beasts.some(b=>gap(b,p)<5.5)
 const homes=residents.map((r,i)=>paths.stops.find(s=>s.key===`resident${i}`)?.goal??{x:r.x,z:r.z+1.35})
 const centre={x:homes.reduce((s,p)=>s+p.x,0)/homes.length,z:homes.reduce((s,p)=>s+p.z,0)/homes.length}
 const reach=new Map<string,Point[]>()
 // Walks are found once, when somebody first needs them.
 function way(a:Point,b:Point){
  if(gap(a,b)<.05)return [a]
  const key=[a.x,a.z,b.x,b.z].map(v=>v.toFixed(2)).join()
  let path=reach.get(key)
  if(!path){const legs=route(a,b,dry);path=legs.length?[a,...legs]:[];reach.set(key,path)}
  return path
 }
 // Level, dry and far from anything wild.
 function level(p:Point){
  const y=ground(id,seed,p.x,p.z)
  return y!==null&&(id==='deep'||y>=.12)&&!wild(p)&&open(p,1.25)&&
   Math.abs((ground(id,seed,p.x+.9,p.z)??9)-y)<=.4&&Math.abs((ground(id,seed,p.x,p.z+.9)??9)-y)<=.4
 }
 // Places worth going to: level clearings between and around the houses.
 const spots:Point[]=[]
 for(let i=0;i<520&&spots.length<9;i++){
  const near=homes[i%homes.length]!,a=i*2.4+salt%7,r=2.6+8.5*((i*37%101)/101)
  const p={x:(near.x*2+centre.x)/3+r*Math.cos(a),z:(near.z*2+centre.z)/3+r*Math.sin(a)}
  if(spots.some(q=>gap(p,q)<4.2)||homes.some(q=>gap(p,q)<2.6)||!level(p))continue
  if(!spots.length?homes.some(h=>!way(h,p).length):!way(spots[0]!,p).length)continue
  spots.push(p)
 }
 // One place on the bank for whoever brought a rod.
 const water=pond(id)
 // (the ice fjord's basin is cut off, so its anglers drill a hole instead)
 const bank=water&&id!=='ice'&&spots.length?Array.from({length:24},(_,i)=>{
  const a=i*Math.PI/12,r=rim(water,a)
  return {x:water.x+Math.sin(a)*(r+.95)*water.stretch,z:water.z+Math.cos(a)*(r+.95)}
 }).filter(p=>dry(p.x,p.z)&&!wild(p)).sort((a,b)=>gap(a,centre)-gap(b,centre)).slice(0,5).find(p=>gap(p,centre)<78&&way(spots[0]!,p).length):undefined
 const day=timetable({salt,homes,spots,way,favourites:likes[id],matches:pairings,meetings:[2,1,1,2,0,1],
  bank:bank&&{...bank,yaw:Math.atan2(water!.x-bank.x,water!.z-bank.z)},drills:id==='ice'})
 return {...day,way,level,salt,centre,spots,bank,homes,clear:dry,back:(a:Point,b:Point)=>route(a,b,dry)}
}
const cache=new Map<string,ReturnType<typeof village>>()
export function islandLife(id:Exclude<Region,'home'>,seed:number){
 const key=id+'/'+seed
 let here=cache.get(key)
 if(!here){if(cache.size>12)cache.clear();here=village(id,seed);cache.set(key,here)}
 return here
}
