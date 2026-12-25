import {commonScope} from './common-farm-transaction.js'
import {validFreePlots} from '../src/world/farming/free-farm-save.js'

// Only public-facing crop geometry and growth state leave this service. Never
// return profile state, receipts, inventory, credentials, mail or equipment.
export async function personalFarmView(identity,readRow){
 const {world,capacity}=commonScope(identity)
 const rows=await Promise.all([readRow(0),readRow(1)])
 const fields=Array.from({length:capacity},(_,seat)=>{
  const row=rows[seat%2],record=seat<2?row.owner:row.visitor
  const plots=record.state?.home?.freePlots??[]
  if(!validFreePlots(plots))throw Error('Invalid personal field')
  return {seat,plots:structuredClone(plots)}
 })
 return {world,fields}
}
