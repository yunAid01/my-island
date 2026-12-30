import {basins,ratio} from '../land/basins.ts'
import {walkingGround} from '../travel/journey.ts'
export type TrapWorld='dkrc'|'janghowon'|'healing'|'boksul'
export const trapCapacity={dkrc:5,janghowon:4,healing:4,boksul:2} as const
export type Spot={x:number,z:number}
export type PondPermit={world:TrapWorld,id:string,owner:string|null,bank:Spot,slots:readonly Spot[]}
const idOK=(s:unknown):s is string=>typeof s==='string'&&/^[a-z0-9_-]{1,48}$/.test(s)
export const trapActorOK=(a:{world:TrapWorld,account:string})=>!!a&&Object.hasOwn(trapCapacity,a.world)&&idOK(a.account)
const spotOK=(s:Spot)=>!!s&&[s.x,s.z].every(n=>Number.isFinite(n)&&Math.abs(n)<220)
// The established freshwater home basin, never the shallow swimming pool or sea.
export function commonPond(world:TrapWorld):PondPermit{
 const b=basins.find(v=>v.id==='home'&&!v.shallow)!
 let bank:Spot|undefined
 for(let i=0;i<48&&!bank;i++){
  const a=i*Math.PI/24,r=b.r*1.13
  const s={x:b.x+Math.cos(a)*r,z:b.z+Math.sin(a)*r}
  if(walkingGround('home',0,s.x,s.z)!==null&&ratio(b,s.x,s.z)>1.01)bank=s
 }
 const slots=[-.6,0,.6].map(a=>({x:b.x+Math.cos(a)*b.r*.64,z:b.z+Math.sin(a)*b.r*.64}))
 if(!bank||slots.some(s=>ratio(b,s.x,s.z)>=.9))throw Error('No permitted common pond')
 return {world,id:'common-home-pond',owner:null,bank,slots}
}
// Personal ponds are future terrain-editor permits, not invented existing
// ponds. A server must issue their verified water slots and bank.
export function validPersonalPond(site:PondPermit,world:TrapWorld){
 return !!site&&site.world===world&&idOK(site.owner)&&site.id==='personal:'+site.owner&&spotOK(site.bank)&&Array.isArray(site.slots)&&site.slots.length===1&&spotOK(site.slots[0]!)&&Math.hypot(site.bank.x-site.slots[0]!.x,site.bank.z-site.slots[0]!.z)<8
}
export function permittedPond(world:TrapWorld,siteId:string,account:string,personal:readonly PondPermit[]){
 if(siteId==='common-home-pond')return commonPond(world)
 const p=personal.find(s=>s.id===siteId&&s.owner===account&&validPersonalPond(s,world))
 return p
}
export function nearPond(site:PondPermit,pose:{region:string,x:number,z:number}|undefined){
 return !!pose&&pose.region==='home'&&spotOK(pose)&&Math.hypot(pose.x-site.bank.x,pose.z-site.bank.z)<4.5
}