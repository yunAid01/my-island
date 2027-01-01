// The whole farm and the lawn of 꾸익섬 through the real handlers: `five` are the
// seats of one world after the four-bed steps, `other` stands in another world.
import assert from 'node:assert/strict'
import {lawnFits} from '../../src/world/farming/shared-lawn.ts'
import {onGroundOf} from '../../src/world/accounts/world-ground.ts'
import {onIslet} from '../../src/world/farming/home-beds.ts'
import {openSoil} from '../../src/world/farming/free-farm.ts'
const bare={dug:false,crop:-1,watered:-1},soil={...bare,dug:true}
const fits=(x,z)=>onGroundOf('dkrc',()=>lawnFits([],{x,z}))
const openLawn=()=>{for(let x=-24;x<40;x++)for(let z=26;z<44;z++)if(fits(x,z))return [x,z]}
// Free only since the harbour houses of this world stand on the hill.
const vacated=()=>{for(let x=0;x<30;x++)for(let z=46;z<62;z++)if(fits(x,z)&&!lawnFits([],{x,z}))return [x,z]}
// Good earth, but on somebody's own islet.
const islet=()=>{for(let x=-260;x<260;x+=2)for(let z=-160;z<160;z+=2)if(onIslet({x,z})&&openSoil('home',0,{x,z}))return [x,z]}
export async function sharedFarm(call,five,other){
 const farm=async(t,b)=>{const r=await call('garden',b,{token:t.token});assert.equal(r.code,200,JSON.stringify(b));return r.json()}
 const wide=(t,op,rest={})=>farm(t,{op,wide:1,...rest}),at=openLawn()
 const before=await wide(five[1],'read')
 assert.equal(before.plots.length,36);assert.equal(before.receipts.length,8);assert.equal(before.plots[2].dug,true)
 assert.equal((await wide(other,'read')).revision,0)
 // Everybody at once: one bed, one hand.
 for(const where of [{index:30},{at}]){
  const all=await Promise.all(five.map(t=>wide(t,'dig',{...where,crop:0,expected:bare})))
  assert.equal(all.filter(r=>r.changed).length,1)
 }
 const sown=await wide(five[1],'plant',{index:30,crop:3,expected:soil});assert.equal(sown.receipts[7],1)
 assert.ok((await wide(five[2],'water',{index:30,crop:0,expected:{...soil,crop:3}})).changed)
 assert.ok((await wide(five[3],'plant',{at,crop:1,expected:soil})).changed)
 assert.equal((await wide(five[1],'plant',{index:0,crop:3,expected:bare})).changed,false)
 const there=vacated();assert.ok(there)
 assert.ok((await wide(five[2],'dig',{at:there,crop:0,expected:bare})).changed)
 assert.ok((await wide(five[2],'restore',{at:there,crop:0,expected:soil})).changed)
 // An islet is its owner's, a bed on another bed or in the sea is nobody's.
 for(const spot of [islet(),[at[0]+1,at[1]],[9000,9000],[-29,18]])assert.equal((await wide(five[0],'dig',{at:spot,crop:0,expected:bare})).changed,false,spot.join())
 assert.deepEqual((await wide(five[4],'rail',{index:3,set:true})).rails,[3])
 // A page opened before the change goes on with its four beds.
 const old=await farm(five[0],{op:'read'})
 assert.equal(old.plots.length,4);assert.equal(old.receipts.length,3)
 assert.ok((await farm(five[0],{op:'dig',index:3,crop:0,expected:bare})).changed)
 const seen=await wide(five[4],'read')
 assert.equal(seen.plots[3].dug,true);assert.equal(seen.plots[30].crop,3);assert.deepEqual(seen.lawn,[{x:at[0],z:at[1],crop:1,watered:-1}])
 assert.equal((await wide(other,'read')).lawn.length,0)
 assert.equal(old.trees,undefined);assert.equal(seen.trees,undefined)
 // The orchard, which only newer pages ask for.
 const grove=(t,op,rest={})=>farm(t,{op,wide:2,...rest}),own=Array(12).fill(null);own[9]={kind:1,ready:5,grown:5,felled:false}
 const moved=await Promise.all(five.map(t=>grove(t,'move',{trees:own})));assert.equal(moved.filter(r=>r.moved.length).length,1)
 assert.ok(moved.every(r=>r.receipts.length===33&&r.trees[9].kind===1))
 const all=await Promise.all(five.map(t=>grove(t,'tree',{act:'plant',index:11,kind:4,expected:null})));assert.equal(all.filter(r=>r.changed).length,1)
 assert.deepEqual((await grove(other,'read')).trees,Array(12).fill(null))
 assert.equal((await wide(five[4],'read')).receipts.length,8)
 assert.equal((await call('garden',{op:'tree',wide:2,act:'plant',index:12,kind:4,expected:null},{token:five[0].token})).code,400)
 for(const bad of [{op:'dig',wide:1,index:36,crop:0,expected:bare},{op:'dig',wide:1,index:1,at,crop:0,expected:bare},{op:'dig',wide:1,at:[1.5,2],crop:0,expected:bare},{op:'dig',index:4,crop:0,expected:bare}])
  assert.equal((await call('garden',bad,{token:five[0].token})).code,400)
}
