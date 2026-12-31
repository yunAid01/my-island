import test from 'node:test'
import assert from 'node:assert/strict'
import {goodsFrom,goodsKinds,bugsFrom,plantKinds,bedLimit,validHalls} from '../../src/world/halls/save.js'
import {insectCount} from '../../src/world/nature/insect-count.js'
import {plants,plantsOf} from '../../src/world/halls/plants.ts'
import {goods} from '../../src/world/halls/goods.ts'
import {arrival,buyGood,buySeed,daysUntil,halls,held} from '../../src/world/halls/market.ts'
import {bedsOf,blocks,encodeBeds,lift,newBlooms,refuse,setDown,shift,stageOf,water} from '../../src/world/halls/layout.ts'
import {hallPost,joinHalls,splitHalls} from '../../src/world/halls/mail.ts'
import {addressed,isleInbox,packIsle,readIsle} from '../../src/world/build/mail.ts'
import {ids} from '../../src/world/land/terrain.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {validProfile} from '../../server/profile-state.js'
import {initialAccountProfile} from '../../server/account-profile-fields.js'
import {donateBug} from '../../src/world/nature/insects.ts'

const noon=Date.UTC(2026,11,31,3),day=86400000
const rich=()=>Object.assign(settlement(null),{miles:50000})
const bag=()=>({total:Array(insectCount).fill(1),counts:Array(insectCount).fill(1),donated:[],ready:Array(insectCount).fill(0)})
test('plants, ornaments and their numbers match what a save may hold',()=>{
 assert.equal(plants.length,plantKinds);assert.equal(goods.length,goodsKinds)
 plants.forEach((p,i)=>assert.equal(p.kind,i));goods.forEach((g,i)=>assert.equal(g.kind,goodsFrom+i))
 for(const region of ids)assert.deepEqual(plantsOf(region).map(p=>p.rarity),['common','common','common','rare','legend'])
 // Saved layouts hold these numbers, so their order never changes.
 assert.deepEqual([plants[0],plants[44],goods[0],goods[7],goods[15]].map(p=>p.name),[plants[0].name,plants[44].name,'징검돌','꽃 분수','황금 장수풍뎅이'])
})
test('a seed is sold on its own island only, and a rare one only on its days',()=>{
 const s=rich(),[common,,,rare,legend]=plantsOf('lava')
 assert.equal(buySeed(s,common.kind,'home',noon),false)
 assert.equal(buySeed(s,common.kind,'lava',noon),true);assert.equal(held(s,common.kind),1);assert.equal(s.miles,50000-common.price)
 for(const [p,every] of [[rare,2],[legend,7]]){
  const open=Array.from({length:14},(_,i)=>daysUntil(p,noon+i*day)===0)
  assert.equal(open.filter(Boolean).length,14/every)
  const first=open.indexOf(true),shut=noon+(first+1)*day
  assert.equal(buySeed(s,p.kind,'lava',shut),false);assert.notEqual(arrival(p,shut),'오늘 있어')
  assert.equal(buySeed(s,p.kind,'lava',noon+first*day),true)
 }
 const poor=Object.assign(settlement(null),{miles:0});assert.equal(buySeed(poor,common.kind,'lava',noon),false);assert.equal(buyGood(poor,goodsFrom),false);assert.equal(poor.halls,undefined)
})
test('planting, watering, moving and lifting keep the bag and the layout in step',()=>{
 const s=rich(),kind=plantsOf('home')[0].kind;buySeed(s,kind,'home',noon)
 assert.equal(setDown(s,'garden',kind,2,0,3,noon),undefined);assert.equal(held(s,kind),0)
 assert.equal(setDown(s,'garden',kind,-2,0,3,noon),'none')
 const [b]=bedsOf(s,'garden');assert.deepEqual([b.x,b.z,b.turn,b.wet],[2,0,3,false]);assert.equal(stageOf(b,noon),0)
 assert.equal(water(s,'garden',0,noon),true);assert.equal(water(s,'garden',0,noon),false)
 assert.equal(shift(s,'garden',0,3.25,-1.5,6),undefined)
 const full=noon+plants[kind].minutes*60000*2/3+2000
 assert.equal(stageOf(bedsOf(s,'garden')[0],full),3)
 assert.deepEqual(newBlooms(s,full),{kinds:[kind],miles:30});assert.deepEqual(newBlooms(s,full),{kinds:[],miles:0})
 assert.ok(validHalls(s.halls));assert.equal(lift(s,'garden',0),true);assert.equal(held(s,kind),1);assert.equal(s.halls.garden,'')
})
test('the door, the notebook, the walls and other things keep their room',()=>{
 const one=[{kind:goodsFrom+7,x:0,z:0,turn:0,wet:false,at:0}]
 assert.equal(refuse([],goodsFrom,0,8),'door');assert.equal(refuse([],goodsFrom,-3.5,7),'door');assert.equal(refuse([],goodsFrom,10.75,0),'wall')
 assert.equal(refuse(one,goodsFrom+2,.5,0),'near');assert.equal(refuse(Array(bedLimit).fill(one[0]),goodsFrom,5,5),'full')
 assert.ok(blocks(one,.3,0));const arch=[{...one[0],kind:goodsFrom+5}];assert.ok(!blocks(arch,0,0)&&blocks(arch,.64,0))
})
test('only a donated insect can be set down, once, and only in the insect house',()=>{
 const s=rich();s.insects=bag();const kind=bugsFrom+3
 assert.equal(setDown(s,'bugs',kind,0,0,0,noon),'none')
 assert.ok(donateBug(s,3));assert.equal(held(s,kind),1)
 assert.equal(setDown(s,'garden',kind,0,0,0,noon),'none')
 assert.equal(setDown(s,'bugs',kind,0,0,0,noon),undefined);assert.equal(held(s,kind),0);assert.equal(setDown(s,'bugs',kind,4,0,0,noon),'none')
 assert.ok(validHalls(s.halls))
 const twice=encodeBeds([{kind,x:0,z:0,turn:0,wet:false,at:1},{kind,x:4,z:0,turn:0,wet:false,at:1}])
 assert.ok(!validHalls({...s.halls,bugs:twice}));assert.ok(!validHalls({...s.halls,garden:s.halls.bugs}))
 assert.ok(lift(s,'bugs',0));assert.equal(held(s,kind),1)
})
test('the server and the game accept the same saves',()=>{
 const s=rich();buyGood(s,goodsFrom+8);setDown(s,'garden',goodsFrom+8,1,1,2,noon)
 assert.deepEqual(settlement(JSON.stringify(s)).halls,s.halls)
 const good=s.halls
 for(const bad of [null,[],{...good,extra:1},{...good,seeds:[-1]},{...good,seen:[1,1]},{...good,garden:good.garden+'a'},{...good,garden:encodeBeds([{kind:goodsFrom+goodsKinds,x:0,z:0,turn:0,wet:false,at:0}])}]){
  assert.ok(!validHalls(bad));assert.equal(settlement(JSON.stringify({...s,halls:bad})).halls,undefined)
 }
 const p=initialAccountProfile(0);p.home.halls=good;assert.ok(validProfile(p,0));p.home.halls={...good,bugs:'x'};assert.ok(!validProfile(p,0))
})
test('friends receive both halls whole, however full',()=>{
 const bed=(kind,i)=>({kind,x:-10+i%20,z:-7+Math.floor(i/20)*2,turn:i%8,wet:false,at:1e9})
 const h={garden:encodeBeds(Array.from({length:80},(_,i)=>bed(i%45,i))),bugs:encodeBeds(Array.from({length:80},(_,i)=>bed(i<insectCount?bugsFrom+i:goodsFrom+i%16,i)))}
 const text=joinHalls(h),box=isleInbox(hallPost.valid);let got
 for(const m of packIsle(text)){const wire=addressed(m,hallPost);assert.equal(readIsle(wire),undefined,'an old game ignores it');got=box(readIsle(wire,hallPost))}
 assert.deepEqual(splitHalls(got),h);assert.ok(hallPost.valid(joinHalls(halls(rich()))));assert.ok(!hallPost.valid('zz'))
})
