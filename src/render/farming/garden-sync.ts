import {islandNow} from '../../island-time.ts'
import {perform,rice,transplantRice,type Action,type Settlement} from '../../world/land/settlement.ts'
import {bedsPerField} from '../../world/farming/fields.ts'
import type {Profile} from '../online/profile.ts'
import type {Task} from '../../world/farming/meadow.ts'
import type {FreePlot} from '../../world/farming/free-farm-save.js'
import {handoverNote,sharedFarmSync,type TreeWork} from './shared-farm-sync.ts'
import {memberFetch} from '../hud/session-over.ts'

type Plots=Settlement['plots']
type Reply={plots:Plots|null,revision:number,changed:boolean,now:number,receipts:number[]}
type Command={op:'read'}|{op:'seed',plots:Plots}|{op:string,index:number,crop:number,expected:Plots[number]}
type Send=(cmd:Command)=>Promise<Reply>
export const farmAction=(action:string)=>['dig','plant','water','harvest'].includes(action)

export function gardenSync(profile:Profile,send:Send){
 const {state}=profile,home=state.home
 const shared=()=>home.plots.slice(0,bedsPerField)
 let revision=0,offset:number|undefined
 const now=()=>offset===undefined?islandNow():Math.round(Date.now()+offset)
 // The garden records every harvest with its owner, even if the reply never
 // arrives. Save the redeemed counters together with the awarded inventory.
 function redeem(counts:number[]){
  if(!Array.isArray(counts)||counts.length!==3||
    !counts.every((n,i)=>Number.isSafeInteger(n)&&n>=state.receipts[i]!))throw Error('invalid garden receipts')
  const delta=counts.map((n,i)=>n-state.receipts[i]!)
  const total=delta.reduce((a,b)=>a+b,0)
  if(!total)return false
  const stock=home.stock.map((n,i)=>n+(delta[i]??0))
  const harvested=home.harvested+total
  if(![...stock,harvested].every(Number.isSafeInteger))throw Error('invalid garden totals')
  home.stock=stock;home.harvested=harvested
  state.receipts=[...counts]
  return true
 }
 async function ready(){
  if(!profile.ready()&&!profile.locked())await profile.check()
  if(!profile.ready())return false
  if(transplantRice(home)){profile.change();void profile.flush()}
  return true
 }
 async function call(cmd:Command){
  if(!profile.ready())return false
  const sent=Date.now(),row=await send(cmd)
  if(!profile.ready())return false
  if(row.revision>=revision){
   if(row.plots&&row.plots.length!==bedsPerField)throw Error('invalid shared plot count')
   const credited=redeem(row.receipts)
   offset=row.now-(sent+Date.now())/2
   revision=row.revision
   // Merge into the latest profile. A slow read must not replace private crops.
   if(row.plots)home.plots.splice(0,bedsPerField,...row.plots)
   if(credited||(row.changed&&cmd.op!=='seed')){
    profile.change()
    void profile.flush()
   }
  }
  return row.changed
 }
 async function refresh(){
  if(!await ready())return
  await call({op:'read'})
  if(!revision&&shared().some(p=>p.dug))await call({op:'seed',plots:structuredClone(shared())})
 }
 async function apply(action:Action){
  const {i,type}=action
  const crop=type==='plant'?action.crop??0:0
  if(crop===rice)return false
  if(!farmAction(type)||i>=bedsPerField||!home.plots[i]||!await ready())return false
  const expected={...home.plots[i]!}
  if(!revision)await call({op:'seed',plots:structuredClone(shared())})
  const current=home.plots[i]!
  if(current.dug!==expected.dug||current.watered!==expected.watered||current.crop!==expected.crop)return false
  if(!perform(structuredClone(home),action,now()))return false
  return call({op:type,index:i,crop,expected})
 }
 return {wide:false,now,refresh,apply,revision:()=>revision,lawn:():FreePlot[]=>[],
  dress:async(_op:Task,_x:number,_z:number,_crop:number)=>false,rail:async(_i:number,_set:boolean)=>false,tree:async(_act:TreeWork,_i:number,_kind:number)=>false}
}

/** `wide`: one of the four worlds, where every bed of 꾸익섬 is shared. */
export function sharedGarden(profile:Profile,token:string,wide=false,say:(note:string)=>void=()=>{}){
 const send=async(command:unknown)=>{
  const response=await memberFetch(token,'/api/garden',{method:'POST',cache:'no-store',
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   body:JSON.stringify(command),signal:AbortSignal.timeout(8500)})
  if(!response.ok)throw Error('garden offline')
  return response.json()
 }
 const garden=wide?sharedFarmSync(profile,send,h=>say(handoverNote(h))):gardenSync(profile,send)
 let busy=false,next=0,read=0
 async function refresh(){
  if(busy)return
  busy=true
  try{await garden.refresh();read=Date.now();next=Date.now()+(profile.ready()?15000:4000)}
  catch{next=Date.now()+4000}
  finally{busy=false}
 }
 let lastHint=0
 /** `hint` is the newest revision a friend knows of; `together` means somebody else may be at work here right now. */
 function tick(hint:number,together=false){
  if(document.hidden||busy||profile.locked())return
  const due=Date.now()
  if(hint>garden.revision()&&due-lastHint>1200){lastHint=due;void refresh()}
  else if(due>=next||together&&due>=read+5000&&due>=lastHint+5000){lastHint=due;void refresh()}
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh()})
 addEventListener('online',refresh)
 void refresh()
 // A refusal means the beds are not as drawn: look again at once instead of repeating it.
 const again=<A extends unknown[]>(run:(...a:A)=>Promise<boolean>)=>async(...a:A)=>{
  const done=await run(...a)
  if(!done)void refresh()
  return done
 }
 return {...garden,apply:again(garden.apply),dress:again(garden.dress),rail:again(garden.rail),tree:again(garden.tree),tick}
}
