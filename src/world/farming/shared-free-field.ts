// Local pilot contract, not enabled by the production garden API.
// The storage adapter must authenticate the seat/world, obtain its verified
// profile and compare-and-swap the returned revision before making it visible.
import {placeReach} from '../homes/home-bounds.js'
import {settlement,type Settlement} from '../land/settlement.ts'
import type {Region} from '../land/terrain.ts'
import {validFreePlots,type FreePlot} from './free-farm-save.js'
import {tendFree,expandFree,findFree,fieldDirections,type FieldDirection,type Point} from './free-farm.ts'
import type {Task} from './meadow.ts'
import {emptyFreeLedger,validFreeLedger,reconcileFreeLedger,type FreeFieldLedger} from './shared-free-ledger.ts'

export type SharedFreeField={revision:number,plots:FreePlot[],ledgers:FreeFieldLedger[]}
type FieldAction=Task|'expand'
export type FreeFieldCommand={revision:number,op:FieldAction,region:Region,seed:number,spot:Point,crop?:number,dir?:FieldDirection}
type VerifiedAccount={home:Settlement,ack:FreeFieldLedger}
const safe=(n:number)=>Number.isSafeInteger(n)&&n>=0
const actions=new Set<FieldAction>(['dig','plant','water','harvest','restore','expand'])
export function emptySharedFreeField(seats=2):SharedFreeField{
 if(![2,3,4].includes(seats))throw Error('Invalid shared seats')
 return {revision:0,plots:[],ledgers:Array.from({length:seats},emptyFreeLedger)}
}
export function validSharedFreeField(value:unknown):value is SharedFreeField{
 const row=value as SharedFreeField
 return !!row&&Object.keys(row).length===3&&safe(row.revision)&&validFreePlots(row.plots)&&
  Array.isArray(row.ledgers)&&[2,3,4].includes(row.ledgers.length)&&Object.keys(row.ledgers).length===row.ledgers.length&&Array.from(row.ledgers).every(validFreeLedger)
}

// Returns a new state or undefined (stale revision/rejected transaction).
// Legacy private plots never seed or replace the shared grid implicitly.
export function proposeFreeField(row:SharedFreeField,seat:number,cmd:FreeFieldCommand,account:VerifiedAccount,now:number,blocked?:(x:number,z:number)=>boolean){
 if(!validSharedFreeField(row)||!safe(seat)||seat>=row.ledgers.length||!safe(now)||!safe(row.revision+1)||
   !cmd||cmd.revision!==row.revision||!actions.has(cmd.op)||!['home','lava','sky','ice','amazon','desert','squirrel','moon'].includes(cmd.region)||
   !safe(cmd.seed)||cmd.seed>99||cmd.region==='home'&&cmd.seed!==0||!cmd.spot||
   ![cmd.spot.x,cmd.spot.z].every(n=>Number.isInteger(n)&&Math.abs(n)<=placeReach&&n%3===0)||
   cmd.op==='plant'&&(!safe(cmd.crop!)||cmd.crop!>3))return
 const next=structuredClone(row),ledger=next.ledgers[seat]!
 const home=settlement(JSON.stringify(account.home))
 if(!reconcileFreeLedger(home,account.ack,ledger))return
 home.freePlots=structuredClone(row.plots)
 const {region,seed,spot,op}=cmd
 const before=findFree(home,region,seed,spot),harvest=before?.crop??-1,oldMiles=home.miles
 if(op==='expand'){
  if(!cmd.dir||!Object.hasOwn(fieldDirections,cmd.dir)||!expandFree(home,region,seed,spot,cmd.dir,blocked))return
  ledger.miles+=oldMiles-home.miles
 }else{
  if(!tendFree(home,region,seed,spot,op,cmd.crop??0,now,blocked))return
  if(op==='plant')ledger.seeds[cmd.crop!]!++
  if(op==='harvest')ledger.harvests[harvest]!++
 }
 next.plots=home.freePlots
 next.revision++
 if(!validSharedFreeField(next))return
 return next
}
