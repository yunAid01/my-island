import {cost,materials,projects,type Cost,type Material,type ProjectKind} from './catalog.ts'
type Vote='yes'|'no'
export type Project={id:string,kind:ProjectKind,site:string,proposer:string,votes:Readonly<Record<string,Vote>>,funded:Cost,by:Readonly<Record<string,Cost>>,roles:Readonly<Record<string,Material>>,phase:'voting'|'funding'|'building'|'complete'|'cancelled',startedAt?:number,finishedAt?:number}
export type Board={worldId:string,revision:number,members:readonly string[],wallets:Readonly<Record<string,Cost>>,project?:Project,reserved:readonly string[],history:readonly Project[]}
type Input={worldId:string,actor:string,revision:number,now:number}
type Command={type:'propose',id:string,kind:ProjectKind,site:string}|{type:'vote',vote:Vote}|{type:'role',material:Material}|{type:'donate',material:Material,amount:number}|{type:'finish'}|{type:'cancel'}
const plus=(a:Cost,b:Cost,sign=1):Cost=>cost(a.wood+sign*b.wood,a.iron+sign*b.iron,a.stone+sign*b.stone,a.miles+sign*b.miles)
const one=(k:Material,n:number)=>({...cost(),[k]:n})
export const target=(b:Board,kind:ProjectKind):Cost=>{
 const p=projects[kind].cost,scale=Math.max(2,b.members.length)/4
 return cost(...materials.map(k=>Math.ceil(p[k]*scale)) as [number,number,number,number])
}
export const majority=(n:number)=>Math.floor(n/2)+1
const sanitize=(s:string)=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,60}$/.test(s)
export function command(b:Board,input:Input,cmd:Command):Board|null {
 const {actor,now}=input
 if(input.worldId!==b.worldId||!b.members.includes(actor)||input.revision!==b.revision||!Number.isSafeInteger(now)||now<0)return null
 const set=(change:Partial<Board>):Board=>({...b,...change,revision:b.revision+1})
 let p=b.project
 if(cmd.type==='propose'){
  if(p&&!['complete','cancelled'].includes(p.phase)||!sanitize(cmd.id)||!sanitize(cmd.site)||!Object.hasOwn(projects,cmd.kind)||b.reserved.includes(cmd.site)||b.history.some(q=>q.id===cmd.id)||p?.id===cmd.id)return null
  return set({project:{id:cmd.id,kind:cmd.kind,site:cmd.site,proposer:actor,votes:{[actor]:'yes'},roles:{},funded:cost(),by:{},phase:'voting'}})
 }
 if(!p)return null
 const update=(patch:Partial<Project>)=>set({project:{...p!,...patch}})
 if(cmd.type==='vote'){
  if(p.phase!=='voting'||!['yes','no'].includes(cmd.vote))return null
  const votes={...p.votes,[actor]:cmd.vote}
  return update({votes,phase:Object.values(votes).filter(v=>v==='yes').length>=majority(b.members.length)?'funding':'voting'})
 }
 if(cmd.type==='role'){
  if(!['voting','funding'].includes(p.phase)||!materials.includes(cmd.material))return null
  return update({roles:{...p.roles,[actor]:cmd.material}})
 }
 if(cmd.type==='donate'){
  if(p.phase!=='funding'||!materials.includes(cmd.material)||!Number.isSafeInteger(cmd.amount)||cmd.amount<=0)return null
  const wallet=b.wallets[actor],required=target(b,p.kind),k=cmd.material
  if(!wallet||cmd.amount>required[k]-p.funded[k]||cmd.amount>wallet[k])return null
  const gift=one(k,cmd.amount),funded=plus(p.funded,gift),done=materials.every(k=>funded[k]===required[k])
  if(done&&!Number.isSafeInteger(now+projects[p.kind].duration))return null
  p={...p,funded,by:{...p.by,[actor]:plus(p.by[actor]??cost(),gift)},phase:done?'building':'funding',...(done?{startedAt:now,finishedAt:now+projects[p.kind].duration}:{})}
  return set({project:p,wallets:{...b.wallets,[actor]:plus(wallet,gift,-1)}})
 }
 if(cmd.type==='finish'){
  if(p.phase!=='building'||now<(p.finishedAt??Infinity))return null
  p={...p,phase:'complete'}
  return set({project:p,reserved:[...b.reserved,p.site],history:[...b.history,p]})
 }
 if(cmd.type==='cancel'){
  // Prototype: the proposing member may cancel only before construction; refund atomically.
  if(!['voting','funding'].includes(p.phase)||p.proposer!==actor)return null
  const wallets={...b.wallets}
  for(const [member,gift] of Object.entries(p.by)){if(!wallets[member])return null;wallets[member]=plus(wallets[member]!,gift)}
  p={...p,phase:'cancelled'}
  return set({project:p,wallets,history:[...b.history,p]})
 }
 return null
}
export function progress(p:Project,now:number){
 if(p.phase==='complete')return 1
 if(p.phase!=='building')return 0
 return Math.min(1,Math.max(0,(now-(p.startedAt??now))/((p.finishedAt??now+1)-(p.startedAt??now))))
}
