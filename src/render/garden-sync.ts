import {perform,type Action,type Settlement} from '../world/settlement.ts'

type Plots=Settlement['plots']
type Reply={plots:Plots|null,revision:number,changed:boolean,now:number}
type Command={op:'read'}|{op:'seed',plots:Plots}|{op:string,index:number,crop:number,expected:Plots[number]}
type Send=(cmd:Command)=>Promise<Reply>
export const farmAction=(action:string)=>['dig','plant','water','harvest'].includes(action)

export function gardenSync(home:Settlement,send:Send){
 let revision=0,offset=0
 const now=()=>Math.round(Date.now()+offset)
 async function call(cmd:Command){
  const sent=Date.now(),row=await send(cmd)
  if(row.revision>=revision){
   offset=row.now-(sent+Date.now())/2
   revision=row.revision
   if(row.plots)home.plots=row.plots
  }
  return row.changed
 }
 async function refresh(){
  await call({op:'read'})
  if(!revision&&home.plots.some(p=>p.dug))await call({op:'seed',plots:structuredClone(home.plots)})
 }
 async function apply(action:Action){
  const {i,type,crop=0}=action
  if(!farmAction(type)||!home.plots[i])return false
  const expected={...home.plots[i]!}
  if(!revision)await call({op:'seed',plots:structuredClone(home.plots)})
  const current=home.plots[i]!
  if(current.dug!==expected.dug||current.watered!==expected.watered||current.crop!==expected.crop)return false
  if(!perform(structuredClone(home),action,now()))return false
  if(!await call({op:type,index:i,crop,expected}))return false
  if(type==='harvest'){
   home.stock[expected.crop]!++;home.harvested++;home.miles+=20
  }
  return true
 }
 return {now,refresh,apply,revision:()=>revision}
}

export function sharedGarden(home:Settlement,token:string){
 const garden=gardenSync(home,async command=>{
  const response=await fetch('/api/garden',{method:'POST',cache:'no-store',
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   body:JSON.stringify(command),signal:AbortSignal.timeout(8500)})
  if(!response.ok)throw Error('garden offline')
  return response.json()
 })
 let busy=false,next=0
 async function refresh(){
  if(busy)return
  busy=true
  try{await garden.refresh();next=Date.now()+15000}
  catch{next=Date.now()+4000}
  finally{busy=false}
 }
 let lastHint=0
 function tick(hint:number){
  if(document.hidden||busy)return
  const due=Date.now()
  if(hint>garden.revision()&&due-lastHint>1200){lastHint=due;void refresh()}
  else if(due>=next)void refresh()
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh()})
 addEventListener('online',refresh)
 void refresh()
 return {...garden,tick}
}
