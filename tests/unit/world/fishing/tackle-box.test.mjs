import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../../../../src/world/land/settlement.ts'
import {boxBaits,boxFloats,takeFromBox} from '../../../../src/world/fishing/gear/tackle-box.ts'
import {readyIsleBait} from '../../../../src/world/fishing/gear/isle-bait.ts'
import {selectedBait} from '../../../../src/world/fishing/gear/bait.ts'
import {changeTackle,equippedTackle} from '../../../../src/world/fishing/gear/fishing-kit.js'
import {isleBaits} from '../../../../src/world/fishing/catalog/bait-fish.js'
import {validProfile} from '../../../../server/profile-state.js'
const [krill,corn]=['krill','cornball'],home=isleBaits.filter(b=>b.region==='home').map(b=>b.id)
assert.deepEqual([...home].sort(),['cornball','krill'])
const bag=()=>{const s=settlement(null);Object.assign(s,{worms:3,bait:{selected:2,stock:[0,4,0]},isleBait:{on:[krill,corn],stock:{[krill]:2,[corn]:1}}});return s}
const on=(s,water)=>boxBaits(s,'home',water).filter(b=>b.on).map(b=>b.id)
const saves=s=>assert.ok(validProfile({version:1,role:0,home:s,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}},0))
test('the box shows what is in the bag and works in this water, with exactly one bait in use',()=>{
 const s=bag(),sea=boxBaits(s,'home','sea')
 assert.deepEqual(sea.map(b=>[b.id,b.count]),[[krill,2],['worm',3],['shrimp',4]])
 for(const water of ['sea','lake','pool','lava'])assert.equal(on(s,water).length,1,water)
 assert.deepEqual([on(s,'sea'),on(s,'lake'),on(s,'lava')],[[krill],[corn],['shrimp']])
 assert.deepEqual(boxBaits(settlement(null),'home','sea').map(b=>b.id),['worm'],'an empty bag still names the worm')
})
test('one choice is enough: an ordinary bait puts the island bait of this water away and leaves the other alone',()=>{
 const s=bag(),pick=(id,water)=>takeFromBox(s,'home',water,boxBaits(s,'home',water).find(b=>b.id===id))
 assert.ok(pick('worm','sea'));assert.deepEqual([on(s,'sea'),on(s,'lake')],[['worm'],[corn]]);assert.equal(readyIsleBait(s,'home','sea'),undefined)
 assert.ok(pick(krill,'sea'));assert.deepEqual(on(s,'sea'),[krill]);assert.equal(selectedBait(s),0);saves(s)
 assert.ok(pick('shrimp','lake'));assert.deepEqual([on(s,'lake'),on(s,'sea')],[['shrimp'],[krill]]);saves(s)
})
test('what is not in the bag cannot be chosen and changes nothing',()=>{
 const s=bag(),before=structuredClone(s)
 for(const item of [{kind:'bait',id:'pearl',index:3},{kind:'isle',id:'nothing',index:0},{kind:'float',id:'pearl',index:3}])assert.equal(takeFromBox(s,'home','sea',item),false)
 assert.deepEqual(s,before)
})
test('a bait used up stays named until another is chosen, and only owned floats are offered',()=>{
 const s=bag();delete s.isleBait;s.bait.stock[1]=0
 assert.deepEqual(boxBaits(s,'home','sea').filter(b=>b.on).map(b=>[b.id,b.count]),[['shrimp',0]])
 assert.deepEqual(boxFloats(s).map(f=>f.id),['basic'])
 s.miles=1000;assert.ok(changeTackle(s,'float','lantern',true))
 assert.deepEqual(boxFloats(s).map(f=>[f.id,f.on]),[['basic',false],['lantern',true]])
 assert.ok(takeFromBox(s,'home','sea',{kind:'float',id:'basic',index:0}));assert.equal(equippedTackle(s,'float').id,'basic');saves(s)
})
