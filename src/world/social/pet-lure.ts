import {canWalk,dashWinner,ownerOf,petAt,type Player,type Follower} from './pet-dash.ts'
export type Lure={kind:'lure',until:number}
export const lureDuration=10000
export const lureReady=(p:Player)=>p.tool==='rod'&&!p.action&&!p.snack&&!p.fishing&&!p.hammerOff&&canWalk(p)
export function validLure(g:Lure,p:Player){
 return Object.keys(g).length===2&&Number.isSafeInteger(g.until)&&g.until>0&&lureReady(p)
}
export function activeLure(p:Player,now:number){
 const g=p.game
 return g?.kind==='lure'&&validLure(g,p)&&g.until>now&&g.until<=now+lureDuration+1000
}
export function bait(p:Player,now:number):Lure|undefined{
 if(!p.game&&lureReady(p))return {kind:'lure',until:Math.floor(now)+lureDuration}
}
const score=(slot:number,role:number,event:number)=>{
 let x=(event^Math.imul(slot+1,0x9e3779b1)^Math.imul(role+1,0x7feb352d))|0
 x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b)
 return (x^(x>>>16))>>>0
}
export function lureAssignments(people:readonly Player[],pets:readonly Follower[],now:number){
 const leaders=people.filter(p=>activeLure(p,now)),groups=new Map<number,number[]>()
 for(const {slot,x,y,z} of pets){
  const id=petAt(slot),owner=people.find(p=>p.role===ownerOf(slot))
  if(!id||!owner||owner.hammerOff||!canWalk(owner)||id!=='siru'&&owner.daycare?.includes(id)||dashWinner(slot,people,now))continue
  const eligible=leaders.filter(p=>Math.hypot(x-p.x,z-p.z)<=6&&Math.abs(y-p.y)<=1.2)
  eligible.sort((a,b)=>score(slot,a.role,a.game?.kind==='lure'?a.game.until:0)-score(slot,b.role,b.game?.kind==='lure'?b.game.until:0)||a.role-b.role)
  const lead=eligible[0]
  if(lead){const slots=groups.get(lead.role)??[];if(!slots.includes(slot))slots.push(slot);groups.set(lead.role,slots)}
 }
 return [...groups.entries()].flatMap(([role,slots])=>slots.sort((a,b)=>a-b).map((slot,index)=>({role,slot,index}))).sort((a,b)=>a.slot-b.slot)
}
export function trainPoint(leader:Player,index:number){
 const yaw=leader.yaw??0,back=1.15+Math.floor(index/3)*.85,side=(index%3-1)*.65
 return {x:leader.x-Math.sin(yaw)*back+Math.cos(yaw)*side,z:leader.z-Math.cos(yaw)*back-Math.sin(yaw)*side}
}
