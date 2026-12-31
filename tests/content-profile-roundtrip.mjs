import assert from 'node:assert/strict'
import {settlement} from '../src/world/land/settlement.ts'
import {fish} from '../src/world/fishing/catalog/fishing.ts'
import {validProfile} from '../server/profile-state.js'

export async function checkContentProfile({getToken,request,state}){
 const a=await getToken(0),b=await getToken(1)
 const save=(id,revision,next)=>request(id,{op:'save',revision,state:next})
 assert.equal((await save(a,0,state)).status,200)
 const {data:prior}=await request(a)
 assert.deepEqual(prior.state,state)
 const fishBook=Object.fromEntries(fish.map(({name})=>[name,{count:1,total:2,best:70,donated:true}]))
 assert.equal(Object.keys(fishBook).length,482)
 const owned=[0,...Array.from({length:24},(_,i)=>130+i)]
 const home={...prior.state.home,build:'00WWWW00',decor:[['bench',176,2,1]],isles:{'fish.carp':3,'done.roll-call':20817}}
 const next={...prior.state,home,fish:fishBook,wardrobe:{owned,wearing:153}}
 for(const wearing of owned)assert.ok(validProfile({...next,wardrobe:{owned,wearing}},0))
 assert.equal((await save(a,1,next)).status,200)
 const {data:current}=await request(a)
 assert.deepEqual(current.state,next)
 assert.deepEqual(settlement(JSON.stringify(current.state.home)),home)
 assert.equal((await save(a,1,state)).status,409)
 assert.equal((await save(a,2,{...next,fish:{...fishBook,unknown:fishBook[fish[0].name]}})).status,400)
 assert.equal((await save(b,0,next)).status,400)
 assert.deepEqual((await request(b)).data,{revision:0,state:null})
 assert.deepEqual((await request(a)).data,current)
}
