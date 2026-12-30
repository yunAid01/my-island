import assert from 'node:assert/strict'
import test from 'node:test'
import {arrange,mixed,moved,seenOrder,validGesture} from '../../../../src/world/cards/deck/card-gesture.ts'
const good={cards:'0123456789abcdef-room',rev:3,lift:[1],mix:2,order:[]}
test('a gesture carries places only, never a face or an unknown field',()=>{
 assert.ok(validGesture(good));assert.ok(validGesture({...good,order:[2,0,1]}))
 for(const bad of [null,[],{...good,hand:[{rank:1,suit:'S'}]},{...good,lift:['A♠']},{...good,lift:[1,1]},{...good,lift:[54]},
  {...good,order:[0,0]},{...good,order:[0,5]},{...good,mix:-1},{...good,rev:.5},{...good,cards:'x'},{cards:good.cards,rev:3,lift:[],mix:0}])assert.equal(validGesture(bad),false,JSON.stringify(bad))
})
test('my arrangement survives playing and drawing cards',()=>{
 assert.deepEqual(arrange(['c','a','b'],['a','b','c','d']),['c','a','b','d'])
 assert.deepEqual(arrange(['c','a','b'],['a','c']),['c','a'])
 assert.deepEqual(arrange([],['a','b']),['a','b'])
})
test('mixing keeps every card and always visibly changes the order',()=>{
 const hand=[1,2,3,4,5]
 assert.deepEqual(mixed(hand,()=>.4).sort(),hand)
 assert.notDeepEqual(mixed(hand,()=>.999),hand)
 assert.deepEqual(mixed([7]),[7]);assert.deepEqual(hand,[1,2,3,4,5])
})
test('a dragged card lands where it was dropped',()=>{
 assert.deepEqual(moved(['a','b','c'],'a',2),['b','c','a'])
 assert.deepEqual(moved(['a','b','c'],'c',-4),['c','a','b'])
 assert.deepEqual(moved(['a','b'],'z',0),['a','b'])
})
test('a stale or partial order falls back to the dealt order',()=>{
 assert.deepEqual(seenOrder(3,{order:[2,0,1]}),[2,0,1])
 assert.deepEqual(seenOrder(4,{order:[2,0,1]}),[0,1,2,3]);assert.deepEqual(seenOrder(2),[0,1])
})
test('a raised card travels with the public pose, and nothing but positions fits in it',async()=>{
 const {publicPose,readPose}=await import('../../../../src/world/talk/pair.ts')
 const table={cards:'0123456789abcdef-room',rev:3,lift:[2],mix:1,order:[1,0,2]}
 const pose={role:1,zone:'travel',park:true,seed:0,x:5,y:0,z:4,yaw:0,action:'',age:0,wave:false,table}
 assert.deepEqual(readPose(JSON.parse(JSON.stringify(publicPose(pose))),0,true)?.table,table)
 for(const bad of [{...table,hand:['S1']},{...table,lift:['S1']}])assert.equal(publicPose({...pose,table:bad}).table,undefined)
})
