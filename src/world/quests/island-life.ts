import {route} from '../land/footpath.ts'
import {fieldSpawns} from '../monsters/field-spawns.ts'
import {rim} from '../land/basins.ts'
import {haunts} from './haunts.ts'
import {islandPaths} from '../land/island-paths.ts'
import type {IslandId} from '../land/islands.ts'
import {stillGround as ground} from '../travel/journey.ts'
import {gap,lifeCycle,mix,timetable,type Moment,type Point} from './day-plan.ts'
import {likes,pairings} from './island-life-data.ts'
import {isleHomes} from '../residents/roster/isle-homes.ts'
import {lengthOf} from '../land/path-network.ts'
import {pond} from '../waterpark/waters.ts'
import type {Region} from '../land/terrain.ts'

// Four neighbours on every travel island live by a shared clock: every two
// minutes each picks somewhere new to be. Friends meet to talk, the others
// fish, nap, read or dance as their own character likes. Nothing is stored
// or sent; both players work out the same day from the same time.
export {lifeCycle}
export type {Moment}

function village(id:IslandId&Exclude<Region,'home'>,seed:number){
 const residents=isleHomes(id,seed),paths=islandPaths(id,seed),beasts=fieldSpawns(id,seed),salt=mix(seed*31+id.length*977+id.charCodeAt(0))
 const dry=(x:number,z:number)=>paths.clear(x,z)
 const open=(p:Point,r=1)=>dry(p.x,p.z)&&[0,1,2,3,4,5,6,7].every(k=>dry(p.x+r*Math.cos(k*Math.PI/4),p.z+r*Math.sin(k*Math.PI/4)))
 const wild=(p:Point)=>beasts.some(b=>gap(b,p)<5.5)
 const homes=residents.map((r,i)=>paths.stops.find(s=>s.key===`resident${i}`)?.goal??{x:r.x,z:r.z+1.35})
 const centre={x:homes.reduce((s,p)=>s+p.x,0)/homes.length,z:homes.reduce((s,p)=>s+p.z,0)/homes.length}
 const reach=new Map<string,Point[]>()
 // Longer walks keep to the lanes, which saves a search and looks more natural.
 function stroll(a:Point,b:Point){
  if(gap(a,b)>16){
   const lane=paths.between(a,b,14)
   if(lane.length>1){
    const on=route(a,lane[0]!,dry),off=route(lane.at(-1)!,b,dry)
    if(on.length&&off.length&&[...lane.slice(1)].every((p,i)=>straight(lane[i]!,p)))return [a,...on,...lane.slice(1),...off]
   }
  }
  const legs=route(a,b,dry);return legs.length?[a,...legs]:[]
 }
 const straight=(a:Point,b:Point)=>{const n=Math.ceil(gap(a,b)*4);for(let i=1;i<=n;i++)if(!dry(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true}
 // Walks are found once, when somebody first needs them.
 function way(a:Point,b:Point){
  if(gap(a,b)<.05)return [a]
  const key=[a.x,a.z,b.x,b.z].map(v=>v.toFixed(2)).join()
  let path=reach.get(key)
  if(!path){path=stroll(a,b);reach.set(key,path)}
  return path
 }
 // Level, dry and far from anything wild.
 function level(p:Point){
  const y=ground(id,seed,p.x,p.z)
  return y!==null&&(id==='deep'||y>=.12)&&!wild(p)&&open(p,1.25)&&
   Math.abs((ground(id,seed,p.x+.9,p.z)??9)-y)<=.4&&Math.abs((ground(id,seed,p.x,p.z+.9)??9)-y)<=.4
 }
 // Places worth going to: a few level clearings round every house, and one
 // halfway between each two neighbours, where they meet.
 const {spots,rounds}=haunts({homes,way,level,salt,far:112,own:3})
 // One place on the bank for whoever brought a rod.
 const water=pond(id)
 // (the ice fjord's basin is cut off, so its anglers drill a hole instead)
 const bank=water&&id!=='ice'&&spots.length?Array.from({length:24},(_,i)=>{
  const a=i*Math.PI/12,r=rim(water,a)
  return {x:water.x+Math.sin(a)*(r+.95)*water.stretch,z:water.z+Math.cos(a)*(r+.95)}
 }).filter(p=>dry(p.x,p.z)&&!wild(p)).map(p=>({p,d:Math.min(...homes.map(h=>gap(h,p)))})).sort((a,b)=>a.d-b.d).slice(0,5).map(q=>q.p)
  .find(p=>way(homes.reduce((a,b)=>gap(b,p)<gap(a,p)?b:a),p).length):undefined
 if(bank)homes.forEach((h,i)=>{const d=lengthOf(way(h,bank));if(d>0&&d<115)rounds[i]!.push(-1)})
 const day=timetable({rounds,salt,homes,spots,way,favourites:likes[id],matches:pairings,meetings:[2,1,1,2,0,1],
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
