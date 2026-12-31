import {memberName,vacant} from '../../homes/house-lots.ts'
import {hillPort} from '../../shops/port-names.ts'
import {stops as rail} from '../../island-rail/stops.ts'
import {homeTrees} from '../../timber/home-trees.ts'
import {laneSign,storeBlocked} from '../../plaza/high-street.ts'
import {hillFenceBlocked} from '../../homestead/hill-fence.ts'
import {walkingGround} from '../../travel/journey.ts'
import {wideBlocked} from '../../homestead/reserved.ts'
import {busHalf,busLength,type Place} from '../lane.ts'
import {depotBlocked} from './depot.ts'
import {bayPlace,busOn,course,courseBy,courseCount,type Course} from './course.ts'
import {lines,routes,type StopId} from './plan.ts'
import {shelters} from './shelters.ts'

const names:Partial<Record<StopId,string>>={terminal:'복슬 버스터미널',shops:'상점 거리',plaza:'큰 광장',mine:'반짝이 광산',culture:'문화의 거리',harbour:hillPort}
export function stopName(id:StopId){
 if(id.startsWith('isle')){const i=Number(id[4]);return vacant(i)?'빈 섬':memberName(i)+' 섬'}
 if(id==='hill')return (memberName(4)||'태영')+' 집'
 return names[id]??rail.find(s=>s.id===id)!.name
}
/** Where somebody at a stop can go without changing buses, the shortest way each. */
export type Trip={to:StopId,course:Course,from:number,d:number}
export function tripsFrom(id:StopId,line?:number):Trip[]{
 const best=new Map<StopId,Trip>()
 for(let k=0;k<courseCount;k++){
  const c=courseBy(k),i=c.halts.findIndex(h=>h.id===id)
  if(i<0||line!==undefined&&c.line!==line)continue
  for(const h of c.halts.slice(i+1)){const old=best.get(h.id);if(!old||h.d-c.halts[i]!.d<old.d-old.from)best.set(h.id,{to:h.id,course:c,from:c.halts[i]!.d,d:h.d})}
 }
 return [...best.values()]
}
/** The numbers of the buses that call at a stop. */
export const linesAt=(id:StopId)=>lines.flatMap((l,i)=>l.base===id||l.routes.some(r=>r.end===id||r.stops.includes(id))?[i]:[])
export type Post={id:StopId,x:number,y:number,z:number,yaw:number,away:1|-1,lines:readonly number[]}
let posts:Post[]|undefined
const free=(x:number,z:number)=>walkingGround('home',0,x,z)!==null&&!wideBlocked(x,z)&&!storeBlocked(x,z)&&Math.hypot(x-laneSign.x,z-laneSign.z)>1.1&&!hillFenceBlocked(x,z,.5)&&!homeTrees().some(t=>Math.hypot(t.x-x,t.z-z)<2)
/** Lines that wait on two sides of a road have a sign each, so nobody looks for a bus at the wrong one. */
const apart=(id:StopId)=>id!=='terminal'&&lines.some(l=>l.base===id)
export const postAt=(id:StopId,line:number)=>stopPosts().find(p=>p.id===id&&p.lines.includes(line))!
/** One sign for each stop, beside the road where the bus going out halts. */
export function stopPosts(){
 return posts??=(()=>{
  const found:Post[]=[],seen=new Set<string>(['terminal'])
  routes.forEach((_,i)=>{
   const c=course(i,false)
   for(const h of c.halts){
    const own=apart(h.id),key=own?h.id+c.line:h.id
    if(seen.has(key))continue
    seen.add(key)
    const p=busOn(c,h.d),s=Math.sin(p.yaw),k=Math.cos(p.yaw)
    // At the end the bus has turned: its free side is the lay-by's.
    const spots=[1.75,1.95,2.2,2.6].flatMap(out=>[1.6,.6,2.6,-.6,-1.8].flatMap(on=>[-1,1].map(side=>({x:p.x+side*out*k+on*s,z:p.z-side*out*s+on*k}))))
    // On the side of the shelter if there is room.
    const fit=spots.filter(q=>free(q.x,q.z)&&!near(q.x,q.z)),hut=shelters.find(o=>o.id===h.id&&Math.hypot(o.x-p.x,o.z-p.z)<7),over=(q:{x:number,z:number})=>(q.x-p.x)*k-(q.z-p.z)*s
    const at=fit.find(q=>hut&&over(q)*over(hut)>0&&Math.hypot(q.x-hut.x,q.z-hut.z)>1.8)??fit[0]??spots[0]!
    found.push({id:h.id,...at,y:walkingGround('home',0,at.x,at.z)??p.y,yaw:p.yaw,away:(at.x-p.x)*k-(at.z-p.z)*s>0?1:-1,lines:own?[c.line]:linesAt(h.id)})
   }
  })
  return found
 })()
}
// No sign in the way of any bus.
function near(x:number,z:number){
 for(let k=0;k<courseCount;k++){const {at}=courseBy(k);for(let i=0;i<at.length;i+=3)if(Math.abs(at[i]!-x)<busHalf+.45&&Math.abs(at[i+2]!-z)<busHalf+.45&&Math.hypot(at[i]!-x,at[i+2]!-z)<busHalf+.45)return true}
 return false
}
// Beside a waiting bus: on the platform to its left, or on the lawn to its right.
const beside=(line:number,out:number,on:number):Place=>{const p=bayPlace(line),s=Math.sin(p.yaw),c=Math.cos(p.yaw),l=lines[line]!.base==='terminal'?out:-out;return {...p,x:p.x+l*c+on*s,z:p.z-l*s+on*c}}
export const bayDriver=(line:number)=>{const quay=lines[line]!.base==='terminal';return beside(line,quay?1.7:1.8,quay?1.25:.1)}
export const bayDoor=(line:number)=>beside(line,1.65,lines[line]!.base==='terminal'?-.1:-.95)
/** Where one steps down from a bus on the road: on its right, the free side at a bay's left. */
export const doorOf=(p:Place,side=1):Place=>{const s=Math.sin(p.yaw),c=Math.cos(p.yaw);return {...p,x:p.x-side*c*1.5+s*.2,z:p.z+side*s*1.5+c*.2}}
export const talkReach=2.6
const home=new Set<number>(),away=new Set<number>()
/** Told by whoever draws the buses: which of them stand in their bays, and whether the driver is at his post. */
export const setHome=(line:number,on:boolean,post=true)=>{if(on)home.add(line);else home.delete(line);if(post)away.delete(line);else away.add(line)}
export function busBlocked(x:number,z:number){
 if(depotBlocked(x,z))return true
 for(const line of home){
  const p=bayPlace(line),d=bayDriver(line),s=Math.sin(p.yaw),c=Math.cos(p.yaw),u=x-p.x,v=z-p.z
  if(Math.abs(u*c-v*s)<busHalf+.3&&Math.abs(u*s+v*c)<busLength/2+.3||!away.has(line)&&Math.hypot(x-d.x,z-d.z)<.55)return true
 }
 return home.size>0&&stopPosts().some(p=>Math.abs(p.x-x)<.35&&Math.abs(p.z-z)<.35)
}
