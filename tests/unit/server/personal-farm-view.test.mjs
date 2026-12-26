import test from 'node:test'
import assert from 'node:assert/strict'
import {personalFarmView} from '../../../server/personal-farm-view.js'
import {validPersonalFields,visiblePersonalPlots} from '../../../src/world/farming/personal-farm-view.ts'
const crop=(seat)=>({region:'home',seed:0,x:-30,z:-39,crop:seat,watered:-1,dug:true})
const record=(seat)=>({revision:10,state:{home:{freePlots:[crop(seat)],miles:900,seeds:[42],stock:[4]},post:{private:true},fish:{},tool:'axe'}})
test('read-only personal crop projection returns four distinct same-world seats, not inventory or other profile data',async()=>{
 const reads=[]
 const readRow=slot=>{reads.push(slot);return {owner:record(slot),visitor:record(slot+2),letters:[{private:true}],farm:{receipts:[[5]]}}}
 const result=await personalFarmView({player:3,member:null},readRow)
 assert.deepEqual(reads,[0,1]);assert.equal(result.world,'kkuik')
 assert.deepEqual(result.fields,Array.from({length:4},(_,seat)=>({seat,plots:[crop(seat)]})))
 assert(validPersonalFields(result.fields,4))
 const hye=await personalFarmView({player:2,member:{world:'hyoseon-hyerin',role:2}},readRow)
 assert.equal(hye.world,'hyoseon-hyerin');assert.equal(hye.fields.length,3)
 assert(!validPersonalFields([...hye.fields,{seat:3,plots:[]}],3))
})
test('duplicate geometry is displayed once, own crop takes precedence; all other crop records survive',()=>{
 const fields=Array.from({length:4},(_,seat)=>({seat,plots:[crop(seat),{...crop(seat),x:-27-seat*3}]}))
 const own=fields[2].plots
 const before=structuredClone(fields)
 const shown=visiblePersonalPlots(own,fields,2)
 assert.equal(shown.filter(p=>p.x===-30&&p.z===-39).length,1)
 assert.equal(shown.find(p=>p.x===-30)?.crop,2)
 assert.deepEqual(fields,before)
})
