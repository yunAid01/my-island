import test from 'node:test'
import assert from 'node:assert/strict'
import {buyHammer,hammerKinds,heldHammer,holdHammer,ownsHammer,refundHammers,validHammer} from '../../../src/world/monsters/hammer-kinds.ts'
import {hammerReactions} from '../../../src/world/monsters/toy-hammer.ts'
import {publicPose,readPose} from '../../../src/world/talk/pair.ts'
import {validIsles} from '../../../src/world/far-isles/life/log.js'
import {ids,names} from '../../../src/world/land/terrain.ts'

test('one hammer for each travel island, named as the map names it',()=>{
 assert.deepEqual(hammerKinds.slice(1,9).map(h=>[h.id,h.island]),ids.slice(1).map((id,i)=>[id,names[i+1]]))
 assert.deepEqual([...new Set(hammerKinds.slice(1,9).map(h=>h.miles))],[300]);assert.ok(hammerKinds.length>9&&hammerKinds.slice(9).every(h=>h.miles===500))
 assert.equal(new Set(hammerKinds.map(h=>h.id)).size,hammerKinds.length)
})
test('buying pays once and takes the hammer in hand; a refusal changes nothing',()=>{
 const s={miles:800}
 assert.equal(heldHammer(s),0);assert.ok(!holdHammer(s,1))
 assert.ok(buyHammer(s,1));assert.deepEqual([s.miles,heldHammer(s)],[500,1])
 const before=structuredClone(s)
 s.miles=before.miles=499
 for(const kind of [0,1,9,99,-1])assert.ok(!buyHammer(s,kind))
 assert.deepEqual(s,before)
 assert.ok(buyHammer(s,7));assert.ok(holdHammer(s,1)&&ownsHammer(s,7));assert.ok(validIsles(s.isles))
 assert.ok(holdHammer(s,0));assert.equal(heldHammer(s),0);assert.ok(validIsles(s.isles))
 // A held number without its purchase, or one from a later release, is the free hammer.
 for(const isles of [{'hammer.held':3},{'hammer.held':77}])assert.equal(heldHammer({isles}),0)
})
test('whoever paid the opening price gets the difference back exactly once',()=>{
 const s={miles:10,isles:{'fish.carp':1,'hammer.lava':1,'hammer.moon':1,'hammer.held':8}}
 assert.equal(refundHammers(s),1200+1700);assert.equal(s.miles,2910)
 assert.equal(refundHammers(s),0);assert.deepEqual([s.miles,heldHammer(s),s.isles['fish.carp']],[2910,8,1]);assert.ok(validIsles(s.isles))
 const later={miles:300};assert.ok(buyHammer(later,1));assert.equal(refundHammers(later),0);assert.equal(later.miles,0)
 assert.equal(refundHammers({miles:0}),0)
})
test('friends receive the kind of hammer with the swing, and only then',()=>{
 const p={role:2,zone:'home',seed:0,x:0,y:0,z:1,yaw:0,wave:false,action:'hammer',age:.6,hammerTarget:1,hammerPower:50,hammerKind:4}
 assert.equal(readPose(publicPose(p),0).hammerKind,4);assert.equal(readPose(publicPose({...p,hammerKind:14}),0).hammerKind,14)
 for(const hammerKind of [0,hammerKinds.length,1.5,'2',null]){assert.ok(!validHammer(hammerKind));assert.equal(readPose({...p,hammerKind},0),null);assert.equal(publicPose({...p,hammerKind}).hammerKind,undefined)}
 assert.equal(readPose({...p,hammerTarget:undefined,hammerPower:undefined},0),null)
 assert.equal(hammerReactions([p,{...p,role:1,action:'',age:0,hammerTarget:undefined,x:1}]).pressure[1],.5)
})
