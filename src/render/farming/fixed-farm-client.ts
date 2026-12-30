import type {Settlement} from '../../world/land/settlement.ts'
import type {Profile} from '../online/profile.ts'
export type FixedPlots=Settlement['plots']
export type FixedReply={changed:boolean,world:string,revision:number,plots:FixedPlots,now:number,profileRevision:number,home?:Settlement}
export type LegacyStatus={draining:boolean,remaining:number[],seats:{seat:number,saved:boolean,unseeded:boolean,pending:number,inconsistent:boolean}[],ready:boolean,drained:boolean}
type Operation='dig'|'plant'|'water'|'harvest'
const integer=(n:unknown)=>Number.isSafeInteger(n)&&Number(n)>=0
export function fixedFarmClient(profile:Profile,token:string){
 let snapshot:FixedReply|undefined,status:LegacyStatus|undefined,busy=false
 async function send(body:object){
  const response=await fetch('/api/common-farm',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   cache:'no-store',body:JSON.stringify(body),signal:AbortSignal.timeout(8500)})
  if(!response.ok)throw Error('fixed farm unavailable')
  return response.json()
 }
 async function request(body:object){
  const row=await send(body) as FixedReply
  if(row.world!=='kkuik'||!integer(row.revision)||!integer(row.profileRevision)||!integer(row.now)||typeof row.changed!=='boolean'||
    !Array.isArray(row.plots)||row.plots.length!==4||!row.plots.every(p=>!!p&&Object.keys(p).length===3&&typeof p.dug==='boolean'&&[-1,0,1,2,3].includes(p.crop)&&Number.isSafeInteger(p.watered)&&p.watered>=-1))throw Error('Invalid fixed garden')
  return row
 }
 async function read(){
  if(busy)return snapshot
  busy=true
  try{snapshot=await request({op:'fixed-read'});return snapshot}
  finally{busy=false}
 }
 async function apply(op:Operation,index:number,crop:number){
  if(busy||!snapshot)return false
  busy=true
  try{const row=await profile.externalFarm(profileRevision=>request({op:'fixed-'+op,index,crop,revision:snapshot!.revision,profileRevision}))
   snapshot=row;return row.changed}
  finally{busy=false}
 }
 async function preflight(){
  const value=await send({op:'legacy-status'}) as LegacyStatus
  if(!Array.isArray(value.remaining)||value.remaining.length!==2||!value.remaining.every(n=>integer(n)&&n<=4)||
   typeof value.draining!=='boolean'||typeof value.ready!=='boolean'||typeof value.drained!=='boolean'||
   !Array.isArray(value.seats)||value.seats.length!==4||!value.seats.every((s,i)=>s.seat===i&&integer(s.pending)&&
    [s.saved,s.unseeded,s.inconsistent].every(v=>typeof v==='boolean')))throw Error('Invalid legacy status')
  status=value;return value
 }
 return {read,apply,preflight,snapshot:()=>snapshot,status:()=>status}
}
