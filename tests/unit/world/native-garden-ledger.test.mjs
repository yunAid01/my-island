import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cost} from '../../../src/world/construction/catalog.ts'
import {gardenAction,withdrawExhibit,species} from '../../../src/world/construction/garden.ts'
const board={worldId:'local-single-world',revision:0,members:['a','b'],wallets:{a:cost(),b:cost()},reserved:[],history:[]}
const blank=()=>({worldId:board.worldId,revision:0,members:board.members,inventory:Object.keys(species).map((s,i)=>({id:'seed-'+i,species:s,source:'seed',owner:'a'})),specimens:[],collected:[]})
const request=(s,actor='a')=>({worldId:s.worldId,revision:s.revision,actor,now:1000})
const plant=(s,id,actor='a',existing=false)=>gardenAction(s,board,request(s,actor),{type:'plant',id,zone:'public',habitat:'tropical',season:'spring',weather:'clear'},existing?{existingConservatory:true,publicCapacity:16}:{})
test('existing native garden works independently of paused funding, all 16 species, exactly one seed each',()=>{
 let state=blank();assert.equal(plant(state,'seed-0'),null)
 for(let i=0;i<16;i++){const next=plant(state,'seed-'+i,'a',true);assert.ok(next,'existing conservatory plant '+i);state=next}
 assert.equal(state.inventory.length,0);assert.equal(state.specimens.length,16)
 assert.equal(plant(state,'seed-0','a',true),null)
})
test('withdraw returns the exact original seed once only to owner and permits repositioning without fabricating resources',()=>{
 const start=blank(),planted=plant(start,'seed-0','a',true)
 assert.ok(planted);assert.equal(withdrawExhibit(planted,request(planted,'b'),'seed-0','seed'),null)
 const withdrawn=withdrawExhibit(planted,request(planted),'seed-0','seed');assert.ok(withdrawn)
 assert.equal(withdrawn.specimens.length,0);assert.deepEqual(withdrawn.inventory.at(-1),start.inventory[0])
 assert.equal(withdrawExhibit(withdrawn,request(withdrawn),'seed-0','seed'),null)
 assert.ok(plant(withdrawn,'seed-0','a',true))
})