import test from 'node:test'
import assert from 'node:assert/strict'
import {legacyFixedStatus} from '../../../server/legacy-fixed-status.js'
const bed=crop=>({dug:crop>=0,crop,watered:crop>=0?100:-1})
const plots=crop=>[bed(crop),bed(-1),bed(-1),bed(-1)]
const record=(receipts=[0,0,0],beds=plots(-1))=>({revision:1,state:{home:{plots:beds,miles:900},receipts,mail:'private'}})
test('legacy preflight separately counts both historical groups and actual receipt acknowledgements',async()=>{
 const owner=[{revision:1,plots:plots(0),receipts:[2,0,0]},{revision:1,plots:plots(0),receipts:[0,1,0]}]
 const guest={revision:5,plots:plots(1),receipts:[[0,0,1],[0,2,0]]}
 const rows=[{owner:record([2,0,0]),visitor:record([0,0,1]),farm:guest},
  {owner:record(),visitor:record([0,2,0]),farm:null}]
 const before=structuredClone({owner,rows})
 const read=()=>legacyFixedStatus(i=>owner[i],i=>rows[i],true)
 const status=await read()
 assert.deepEqual(status.remaining,[1,1]);assert.equal(status.ready,false);assert.equal(status.drained,false)
 assert.equal(status.seats[1].pending,1)
 assert.deepEqual({owner,rows},before);assert(!JSON.stringify(status).includes('private'));assert(!('receipts' in status.seats[0]))
 rows[1].owner.state.receipts=[0,1,0]
 assert.equal((await read()).ready,true)
 owner.forEach(g=>g.plots=plots(-1));guest.plots=plots(-1)
 assert.equal((await read()).drained,true)
})
test('unseeded local crops, missing saved player, counter rollback and unstable legacy snapshot block drain',async()=>{
 const owners=[{revision:0,plots:null,receipts:[0,0,0]},{revision:0,plots:null,receipts:[0,0,0]}]
 const rows=[{owner:record([0,0,0],plots(1)),visitor:record([1,0,0]),farm:null},{owner:{state:null},visitor:record(),farm:null}]
 const read=()=>legacyFixedStatus(i=>owners[i],i=>rows[i],false)
 const result=await read()
 assert.equal(result.ready,false);assert.equal(result.seats[0].unseeded,true);assert.equal(result.seats[1].saved,false);assert.equal(result.seats[2].inconsistent,true)
 owners[1].revision=1
 await assert.rejects(read)
})
