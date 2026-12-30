import type {Settlement} from '../../world/land/settlement.ts'
import type {FreePlot} from '../../world/farming/free-farm-save.js'
import type {FreeFieldCommand} from '../../world/farming/shared-free-field.ts'
import {validFreePlots} from '../../world/farming/free-farm-save.js'
import {fixedFarmClient} from './fixed-farm-client.ts'
import {personalFarmClient} from './personal-farm-client.ts'
import {selectedWorld} from '../online/island-storage.ts'
import type {Profile} from '../online/profile.ts'
export type CommonReply={changed:boolean,world:string,revision:number,plots:FreePlot[],now:number,profileRevision:number,home?:Settlement}
type Cmd=Omit<FreeFieldCommand,'revision'>
export function commonFarmClient(profile:Profile,token:string,clock=Date.now,fixedEnabled=false){
 let snapshot:CommonReply|undefined,busy=false,next=0,lastRead=-Infinity,confirmed=-Infinity,failed=true,wasHint=false,pendingHint=false
 const world=selectedWorld()
 let offset=0
 async function request(command:{op:'read'}|FreeFieldCommand&{profileRevision:number}){
  const response=await fetch('/api/common-farm',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   cache:'no-store',body:JSON.stringify(command),signal:AbortSignal.timeout(8500)})
  if(!response.ok)throw Error('common farm unavailable')
  const row=await response.json() as CommonReply
  if(row.world!==world||snapshot&&row.revision<snapshot.revision||!Number.isSafeInteger(row.revision)||row.revision<0||!Number.isSafeInteger(row.profileRevision)||row.profileRevision<0||
    !Number.isSafeInteger(row.now)||row.now<0||typeof row.changed!=='boolean'||!validFreePlots(row.plots))throw Error('invalid common field')
  return row
 }
 const fresh=()=>!failed&&clock()-confirmed<=45000
 function remember(row:CommonReply){snapshot=row;offset=row.now-clock();confirmed=lastRead=clock();failed=false;next=lastRead+15000}
 async function read(){
  if(busy)return snapshot
  busy=true
  try{remember(await request({op:'read'}));return snapshot}
  catch(e){failed=true;throw e}
  finally{busy=false;lastRead=clock();next=lastRead+15000}
 }
 async function apply(cmd:Cmd){
  if(busy||!snapshot)return false
  busy=true
  try{const row=await profile.externalFarm(profileRevision=>request({...cmd,revision:snapshot!.revision,profileRevision}))
   remember(row);return row.changed}
  catch(e){failed=true;throw e}
  finally{busy=false}
 }
 function tick(hint:boolean,visible=true){
  if(!visible||profile.locked())return
  if(hint&&!wasHint)pendingHint=true
  wasHint=hint
  if(busy)return
  const time=clock()
  if(time>=next||pendingHint&&time-lastRead>=1800){pendingHint=false;void read().catch(()=>{})}
 }
 return {read,apply,tick,fresh,fixedEnabled,now:()=>clock()+offset,snapshot:()=>snapshot,personal:personalFarmClient(token,world,clock),fixed:fixedFarmClient(profile,token)}
}
export type CommonClient=ReturnType<typeof commonFarmClient>
