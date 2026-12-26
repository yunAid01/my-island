import type {Settlement} from '../../world/settlement.ts'
import type {FreePlot} from '../../world/farming/free-farm-save.js'
import type {FreeFieldCommand} from '../../world/farming/shared-free-field.ts'
import {validFreePlots} from '../../world/farming/free-farm-save.js'
import {fixedFarmClient} from './fixed-farm-client.ts'
import {personalFarmClient} from './personal-farm-client.ts'
import {selectedWorld} from '../island-storage.ts'
import type {Profile} from '../profile.ts'
export type CommonReply={changed:boolean,world:string,revision:number,plots:FreePlot[],now:number,profileRevision:number,home?:Settlement}
type Cmd=Omit<FreeFieldCommand,'revision'>
export function commonFarmClient(profile:Profile,token:string){
 let snapshot:CommonReply|undefined,busy=false
 async function request(command:{op:'read'}|FreeFieldCommand&{profileRevision:number}){
  const response=await fetch('/api/common-farm',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   cache:'no-store',body:JSON.stringify(command),signal:AbortSignal.timeout(8500)})
  if(!response.ok)throw Error('common farm unavailable')
  const row=await response.json() as CommonReply
  if(!Number.isSafeInteger(row.revision)||row.revision<0||!Number.isSafeInteger(row.profileRevision)||
    !Number.isSafeInteger(row.now)||typeof row.changed!=='boolean'||!validFreePlots(row.plots))throw Error('invalid common field')
  return row
 }
 async function read(){
  if(busy)return snapshot
  busy=true
  try{snapshot=await request({op:'read'});return snapshot}
  finally{busy=false}
 }
 async function apply(cmd:Cmd){
  if(busy||!snapshot)return false
  busy=true
  try{const row=await profile.externalFarm(profileRevision=>request({...cmd,revision:snapshot!.revision,profileRevision}))
   snapshot=row;return row.changed}
  finally{busy=false}
 }
 return {read,apply,snapshot:()=>snapshot,personal:personalFarmClient(token,selectedWorld()),fixed:fixedFarmClient(profile,token)}
}
export type CommonClient=ReturnType<typeof commonFarmClient>
