import {bufferedRoute} from '../../world/land/footpath.ts'
import {accountHousePass} from '../../world/accounts/account-home-navigation.ts'
import type {AccountWorld,worldHousePlan} from '../../world/residents/club/world-roster.ts'
import type {Lease} from '../network/world-presence-client.ts'
type Point={x:number,z:number}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
// Trusted roster maps the authenticated admission role to exactly one lot.
// Routes are entirely local directions; checkpoint API never sees a target.
export function accountHomeRoute(panel:HTMLElement,lease:Lease,plan:()=>ReturnType<typeof worldHousePlan>,position:()=>Point){
 const pass=(x:number,z:number)=>accountHousePass(lease.worldId as AccountWorld,x,z)
 const button=document.createElement('button')
 button.type='button';button.textContent='내 집으로';button.disabled=true
 button.style.cssText='position:absolute;right:16px;top:64px;padding:12px;border-radius:12px;z-index:2'
 panel.append(button)
 let target:Point|undefined,path:Point[]=[],last:Point|undefined,stuck=0,active=false
 const own=()=>plan()?.find(p=>p.admissionRole===lease.role)?.home.door
 const clear=(label='내 집으로')=>{active=false;target=undefined;path=[];last=undefined;stuck=0;button.textContent=label}
 const replan=(from:Point,to:Point)=>{path=bufferedRoute(from,to,pass);return path.length>0}
 button.onclick=()=>{
  if(active){clear();return}
  const to=own(),from=position()
  if(!to||!replan(from,to)){clear('길을 찾을 수 없어요');return}
  target={...to};last=from;active=true;button.textContent='이동 취소'
 }
 return {axes(manual:Point,from:Point,confirmed:Point,settled:boolean):Point{
  const to=own()
  button.disabled=!to
  if(!to||!target||!active||distance(to,target)>.001||manual.x||manual.z){if(active)clear();return manual}
  if(last&&distance(last,from)<.001)stuck++;else stuck=0
  last=from
  while(path.length&&distance(from,path[0]!)<.08)path.shift()
  if(!path.length){
   if(settled&&distance(confirmed,target)<.12)clear('집 앞 도착!')
   else if(distance(from,target)>.12&&!replan(from,target))clear('길을 찾을 수 없어요')
   return {x:0,z:0}
  }
  if(stuck>=6){if(!replan(from,target)){clear('길을 찾을 수 없어요');return {x:0,z:0}}stuck=0}
  const q=path[0]!,d=Math.max(1.4,distance(from,q))
  return {x:(q.x-from.x)/d,z:(q.z-from.z)/d}
 },cancel:()=>clear(),stop(){clear();button.disabled=true;button.onclick=null}}
}
