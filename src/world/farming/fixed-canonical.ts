import {settlement,perform,type Settlement} from '../land/settlement.ts'
import {emptyFreeLedger,validFreeLedger,reconcileFreeLedger,type FreeFieldLedger} from './shared-free-ledger.ts'
type FixedPlot=Settlement['plots'][number]
export type FixedGarden={revision:number,plots:FixedPlot[],ledgers:FreeFieldLedger[]}
type Command={op:'dig'|'plant'|'water'|'harvest',revision:number,index:number,crop?:number}
const safe=(n:number)=>Number.isSafeInteger(n)&&n>=0
export function emptyFixedGarden(seats=4):FixedGarden{
 if(seats!==4)throw Error('Canonical Kkuik fixed garden requires four seats')
 return {revision:0,plots:Array.from({length:4},()=>({dug:false,crop:-1,watered:-1})),ledgers:Array.from({length:seats},emptyFreeLedger)}
}
export function validFixedGarden(value:unknown):value is FixedGarden{
 const row=value as FixedGarden
 return !!row&&Object.keys(row).length===3&&safe(row.revision)&&Array.isArray(row.plots)&&row.plots.length===4&&
  Object.keys(row.plots).length===4&&row.plots.every(p=>!!p&&Object.keys(p).length===3&&typeof p.dug==='boolean'&&
   [-1,0,1,2,3].includes(p.crop)&&(p.crop<0?p.watered===-1:p.dug&&(p.watered===-1||safe(p.watered))))&&
  Array.isArray(row.ledgers)&&row.ledgers.length===4&&Object.keys(row.ledgers).length===4&&row.ledgers.every(validFreeLedger)
}
// Never import either legacy fixed field into this new field; those crops and
// receipts remain in their original groups for separate drain/recovery.
export function proposeFixedGarden(row:FixedGarden,seat:number,cmd:Command,account:{home:Settlement,ack:FreeFieldLedger},now:number){
 if(!validFixedGarden(row)||!safe(seat)||seat>=4||!safe(now)||!safe(row.revision+1)||
  !cmd||cmd.revision!==row.revision||!safe(cmd.index)||cmd.index>=4||!['dig','plant','water','harvest'].includes(cmd.op))return
 const next=structuredClone(row),ledger=next.ledgers[seat]!,home=settlement(JSON.stringify(account.home))
 if(!reconcileFreeLedger(home,account.ack,ledger))return
 home.plots=structuredClone(row.plots)
 const crop=cmd.crop??0,harvest=row.plots[cmd.index]!.crop
 if(cmd.op==='plant'&&(!safe(crop)||crop>3||!home.seeds?.[crop]))return
 if(cmd.op==='harvest'&&(!safe(home.miles+20)||!safe(home.harvested+1)||!safe((home.stock[harvest]??0)+1)))return
 if(!perform(home,{type:cmd.op,i:cmd.index,crop},now))return
 next.plots=home.plots
 if(cmd.op==='plant')ledger.seeds[crop]!++
 if(cmd.op==='harvest')ledger.harvests[harvest]!++
 next.revision++
 return validFixedGarden(next)?next:undefined
}
