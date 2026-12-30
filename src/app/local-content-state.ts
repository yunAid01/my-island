import {cost,type Cost,type Material} from '../world/construction/catalog.ts'
import {capeAt,personalCapeContains} from '../world/homestead/capes.ts'
import {bagOf} from '../world/forge/mine.ts'
import type {Settlement} from '../world/land/settlement.ts'
import type {Point} from '../world/construction/placement.ts'
export type Site=Point&{id:string,y:number,w:number,d:number}
export type Surface={floor:(x:number,z:number)=>number|null,blocked:(x:number,z:number)=>boolean}
export const wallet=(s:Settlement):Cost=>cost(s.wood,s.mine?.ores[2]??0,s.mine?.ores[0]??0,s.miles)
const fields:readonly Material[]=['wood','iron','stone','miles']
export function changeWallet(s:Settlement,delta:Cost,sign=1){
 const a=wallet(s),next=cost(...fields.map(k=>a[k]+delta[k]*sign) as [number,number,number,number])
 if(fields.some(k=>!Number.isSafeInteger(next[k])||next[k]<0))return false
 s.wood=next.wood;s.miles=next.miles
 if(next.iron!==a.iron||next.stone!==a.stone){const m=bagOf(s);m.ores[2]=next.iron;m.ores[0]=next.stone;s.mine=m}
 return true
}
export function localSiteAt(surface:Surface,p:Point,w:number,d:number,id:string):Site|null{
 if(![p.x,p.z,w,d].every(Number.isFinite)||w<.2||d<.2||w>11||d>11)return null
 const nx=Math.max(2,Math.ceil(w/1.4)),nz=Math.max(2,Math.ceil(d/1.4)),h:number[]=[]
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
  const x=p.x+w*(i/nx-.5),z=p.z+d*(j/nz-.5),y=surface.floor(x,z)
  if(y===null||!Number.isFinite(y)||surface.blocked(x,z))return null
  h.push(y)
 }
 if(Math.max(...h)-Math.min(...h)>.2)return null
 return {id,x:p.x,z:p.z,y:Math.min(...h),w,d}
}
export function localSite(surface:Surface,p:Point,w:number,d:number,id:string):Site|null{
 if(![p.x,p.z,w,d].every(Number.isFinite)||w<.2||d<.2||w>11||d>11)return null
 for(let r=Math.max(w,d)*.7+1;r<25;r+=2)for(let i=0;i<16;i++){
  const a=i*Math.PI/8,point={x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r},site=localSiteAt(surface,point,w,d,id)
  if(site)return site
 }
 return null
}
export const rotatedFootprint=(w:number,d:number,yaw:number)=>{
 const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));return {w:w*c+d*s,d:w*s+d*c}
}
export function capePermission(role:number,area:'personal'|'public'|'route',x:number,z:number){
 if(!Number.isInteger(role)||role<0||role>=4||!Number.isFinite(x)||!Number.isFinite(z))return false
 const owner=capeAt(x,z)
 return area==='personal'?personalCapeContains(role,x,z):area==='public'?owner<0:owner<0||owner===role
}
export const withinSite=(s:Site,x:number,z:number)=>Math.abs(x-s.x)<=s.w*.5+.12&&Math.abs(z-s.z)<=s.d*.5+.12
