import test from 'node:test'
import assert from 'node:assert/strict'
import {buyHammer,hammerKinds,heldHammer,holdHammer,ownsHammer,validHammer} from '../../../src/world/monsters/hammer-kinds.ts'
import {hammerReactions} from '../../../src/world/monsters/toy-hammer.ts'
import {publicPose,readPose} from '../../../src/world/talk/pair.ts'
import {validIsles} from '../../../src/world/far-isles/life/log.js'
import {ids,names} from '../../../src/world/land/terrain.ts'

test('one hammer for each travel island, named as the map names it',()=>{
 assert.deepEqual(hammerKinds.slice(1).map(h=>[h.id,h.island]),ids.slice(1).map((id,i)=>[id,names[i+1]]))
})
test('buying pays once and takes the hammer in hand; a refusal changes nothing',()=>{
 const s={miles:2500}
 assert.equal(heldHammer(s),0);assert.ok(!holdHammer(s,1))
 assert.ok(buyHammer(s,1));assert.deepEqual([s.miles,heldHammer(s)],[1000,1])
 const before=structuredClone(s)
 for(const kind of [0,1,8,99,-1])assert.ok(!buyHammer(s,kind))
 assert.deepEqual(s,before)
 assert.ok(buyHammer(s,7));assert.ok(holdHammer(s,1)&&ownsHammer(s,7));assert.ok(validIsles(s.isles))
 assert.ok(holdHammer(s,0));assert.equal(heldHammer(s),0);assert.ok(validIsles(s.isles))
 // A held number without its purchase, or one from a later release, is the free hammer.
 for(const isles of [{'hammer.held':3},{'hammer.held':77}])assert.equal(heldHammer({isles}),0)
})
test('friends receive the kind of hammer with the swing, and only then',()=>{
 const p={role:2,zone:'home',seed:0,x:0,y:0,z:1,yaw:0,wave:false,action:'hammer',age:.6,hammerTarget:1,hammerPower:50,hammerKind:4}
 assert.equal(readPose(publicPose(p),0).hammerKind,4)
 for(const hammerKind of [0,9,1.5,'2',null]){assert.ok(!validHammer(hammerKind));assert.equal(readPose({...p,hammerKind},0),null);assert.equal(publicPose({...p,hammerKind}).hammerKind,undefined)}
 assert.equal(readPose({...p,hammerTarget:undefined,hammerPower:undefined},0),null)
 assert.equal(hammerReactions([p,{...p,role:1,action:'',age:0,hammerTarget:undefined,x:1}]).pressure[1],.5)
})
