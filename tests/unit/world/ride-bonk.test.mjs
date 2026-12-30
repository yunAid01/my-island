import test from 'node:test'
import assert from 'node:assert/strict'
import {bonkMotion,bonkReach,bonkSeconds,bonkTarget,validBonk} from '../../../src/world/park/ride-bonk.ts'
import {validRide} from '../../../src/world/park/ride-party.ts'

test('the toy hammer reaches the seat beside you, prefers the one you look at and never a far cabin',()=>{
 const me={x:0,y:0,z:0},left={role:1,x:-.72,y:0,z:0},front={role:2,x:0,y:0,z:1.8},far={role:3,x:0,y:0,z:bonkReach+.1}
 assert.equal(bonkTarget(me,[left,front,far]),1)
 assert.equal(bonkTarget(me,[left,front,far],{x:0,y:0,z:1}),2)
 assert.equal(bonkTarget(me,[far],{x:0,y:0,z:1}),undefined)
 assert.equal(bonkTarget(me,[]),undefined)
})
test('a tap lands after the wind-up and leaves nobody squashed',()=>{
 assert.equal(bonkMotion(.2).squash,0)
 assert.ok(bonkMotion(.2).wind>.5&&bonkMotion(.44).strike===1&&bonkMotion(.45).squash>.6)
 for(const end of [-.1,bonkSeconds,99])assert.deepEqual(bonkMotion(end),{show:0,wind:0,strike:0,squash:0,daze:0})
 for(let t=0;t<bonkSeconds;t+=.02)for(const v of Object.values(bonkMotion(t)))assert.ok(v>=-1&&v<=1)
})
test('ride packets carry a tap only for riders aboard a sit-and-watch ride',()=>{
 const sender={role:0,zone:'travel',park:true}
 const ride={id:5,host:0,site:8,kind:'coaster',count:2,members:[0,1],start:1000}
 const ok=extra=>validRide({...ride,...extra},sender)
 assert.ok(ok({}));assert.ok(ok({bonk:{to:1,at:2400}}));assert.ok(ok({calm:true}))
 for(const bonk of [{to:0,at:1},{to:2,at:1},{to:1,at:-1},{to:1,at:1.5},{to:1},{to:1,at:1,x:1},null,'1'])assert.ok(!ok({bonk}),JSON.stringify(bonk))
 assert.ok(!ok({calm:false}));assert.ok(!ok({calm:true,bonk:{to:1,at:1}}));assert.ok(!ok({start:0,members:[0],bonk:{to:1,at:1}}))
 assert.ok(!ok({site:4,kind:'bumper',bonk:{to:1,at:1}}))
 assert.ok(!validBonk({to:1,at:5},0,[0,2]))
})
