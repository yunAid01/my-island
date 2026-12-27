import {safe} from '../account-hunt/state.mjs'
import {plazaSpawn,dockSpawn,walk,regions,pass,atDock} from './ground.mjs'
import {routeAllowed,tripTime} from './travel.mjs'
export const interval=1000,maximum=1000,freshness=4000
const obj=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype
export const exact=(v,keys)=>obj(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
export const commandOK=c=>exact(c,['op'])&&['start','read'].includes(c.op)||
 safe(c?.sequence)&&c.sequence>0&&safe(c.sequence+1)&&(
 exact(c,['op','sequence','dx','dz'])&&c.op==='move'&&[c.dx,c.dz].every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=1)||
 exact(c,['op','sequence','to'])&&c.op==='board'&&regions.includes(c.to))
export const key=c=>JSON.stringify(c.op==='board'?[c.op,c.sequence,c.to]:[c.op,c.sequence,c.dx,c.dz])
const validPoint=(p,world)=>exact(p,['region','seed','x','z','y','yaw'])&&regions.includes(p.region)&&p.seed===0&&
 [p.x,p.z,p.y,p.yaw].every(Number.isFinite)&&pass(p.region,p.x,p.z,world)
export function validState(s,a,world){
 return exact(s,['p','at','sequence','last','trip'])&&validPoint(s.p,world)&&safe(s.at)&&safe(s.sequence)&&
 (s.sequence===0?s.last===null:typeof s.last==='string'&&s.last.length<150)&&
 (s.trip===null||exact(s.trip,['from','to','readyAt','fare'])&&s.trip.from===s.p.region&&routeAllowed(s.trip.from,s.trip.to)&&
 safe(s.trip.readyAt)&&safe(s.trip.fare)&&atDock(s.p,a.role))
}
export const initial=(a,now)=>({p:plazaSpawn(a.role),at:now,sequence:0,last:null,trip:null})
// Landing is a deterministic derived state; read alone never writes. Use
// readyAt rather than wall clock to determine allowed elapsed after landing.
export function settled(s,a,now){
 const n=structuredClone(s)
 if(n.trip&&now>=n.trip.readyAt){n.p=dockSpawn(n.trip.to,a.role);n.at=n.trip.readyAt;n.trip=null}
 return n
}
export function move(s,c,now,world){
 if(now-s.at<interval)return null
 let p=s.p
 for(let remaining=Math.min(now-s.at,maximum);remaining>0;remaining-=250)p=walk(p,c.dx,c.dz,Math.min(remaining,250),world)
 return {...s,p,sequence:c.sequence,last:key(c),at:now}
}
export function board(s,a,c,now,fare){
 if(!routeAllowed(s.p.region,c.to)||!atDock(s.p,a.role)||!safe(now+tripTime))return null
 try{dockSpawn(c.to,a.role)}catch{return null}
 return {...s,at:now,sequence:c.sequence,last:key(c),trip:{from:s.p.region,to:c.to,readyAt:now+tripTime,fare}}
}
