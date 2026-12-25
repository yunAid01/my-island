import {islandPaths} from './island-paths.ts'
import {islandLife} from './island-life.ts'
import {fieldSpawns} from './field-spawns.ts'
import {walkingGround} from './journey.ts'
import type {Expedition} from './supporting-residents.ts'
type Point={x:number,z:number}
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const cache=new Map<string,readonly Point[]>()
// Six actual roadside residents. Their standing places are not new buildings,
// slots, spawn seeds or quest IDs. Every place connects directly to existing
// obstacle-checked paths and avoids core residents' activity spots.
export function supportingSites(id:Expedition,seed:number){
 const key=id+'/'+seed,known=cache.get(key)
 if(known)return known
 const roads=islandPaths(id,seed),day=islandLife(id,seed)
 const beasts=fieldSpawns(id,seed),stops=roads.stops.map(s=>s.goal)
 const forbidden=[...day.homes,...day.spots,...stops]
 const safe=(p:Point)=>roads.clear(p.x,p.z)&&walkingGround(id,seed,p.x,p.z)!==null
 const candidates:{at:Point,join:Point}[]=[]
 for(const line of roads.lines)for(let k=1;k<line.length;k++){
  const a=line[k-1]!,b=line[k]!,length=gap(a,b)
  if(length<1.1)continue
  const dx=(b.x-a.x)/length,dz=(b.z-a.z)/length,n=Math.ceil(length/3)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,join={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}
   for(const d of [-3.1,3.1,-2.15,2.15]){
    const at={x:join.x-dz*d,z:join.z+dx*d}
    if(forbidden.some(q=>gap(q,at)<2.45)||beasts.some(q=>gap(q,at)<4.4)||roads.near(at.x,at.z,1.35)||!safe(at))continue
    if(![.25,.5,.75].every(u=>safe({x:join.x+(at.x-join.x)*u,z:join.z+(at.z-join.z)*u})))continue
    candidates.push({at,join})
   }
  }
 }
 const points:Point[]=[]
 const preferred=['resident0','resident1','resident2','resident3','landmark','forge']
 for(const stop of preferred){
  const goal=roads.stops.find(s=>s.key===stop)?.goal??stops[0]!
  let best:Point|undefined,d=Infinity
  for(const {at} of candidates){
   if(points.some(p=>gap(p,at)<4.4))continue
   const distance=gap(goal,at)
   if(distance<d){best=at;d=distance}
  }
  if(best)points.push(best)
 }
 if(cache.size>=16)cache.clear()
 cache.set(key,points)
 return points
}
export const supportVisibleLimit=3
export function visibleSupporters(sites:readonly Point[],player:Point,radius=18){
 return sites.map((at,index)=>({at,index,distance:gap(at,player)}))
  .filter(site=>site.distance<=radius).sort((a,b)=>a.distance-b.distance||a.index-b.index).slice(0,supportVisibleLimit)
}
