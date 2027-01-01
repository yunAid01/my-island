import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {awayStart} from '../src/app/session/away-start.ts'
import {selectMembers} from '../src/world/homes/house-lots.ts'

async function asked(spot,world){
 let count=0
 selectMembers(world)
 try{await awayStart(spot,async()=>{count++})}finally{selectMembers()}
 return count
}
test('only someone waking up on a travel island waits for its parts',async()=>{
 assert.equal(await asked({zone:'lava',seed:0,x:0,z:0,yaw:0}),1)
 assert.equal(await asked({zone:'home',seed:0,x:0,z:0,yaw:0}),0)
 assert.equal(await asked(undefined),0)
 // A member of the four worlds always starts at the front door.
 assert.equal(await asked({zone:'lava',seed:0,x:0,z:0,yaw:0},'dkrc'),0)
})
// A timer or key that runs during a wait halfway through start-up finds the rooms
// below it missing ("Cannot access 'city' before initialization").
test('the island is not left half built while its parts are on their way',async()=>{
 const main=await readFile(new URL('../src/main.ts',import.meta.url),'utf8')
 const wait=main.indexOf('await awayStart('),first=main.indexOf('createRenderContext(el(')
 assert.ok(wait>0&&wait<first)
 const {islandParts}=await import('../src/render/travel/island-parts.ts')
 assert.equal(islandParts(),islandParts(),'the later wait must find the very same loaded parts')
})
