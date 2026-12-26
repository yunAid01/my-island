import test from 'node:test'
import assert from 'node:assert/strict'
import {barrelLimit,emptyGifts,fits,giftCommand,readBarrel,validCommand,validGiftLog,validGifts,waitingLimit} from '../src/world/gifts/gift-store.js'

const spots={fishtub:[8,17,0],fruitcrate:[12,17,1]}
const run=(store,player,command,now=1000)=>{
 assert.ok(validCommand(command),JSON.stringify(command))
 const out=giftCommand(store,player,command,now)
 assert.ok(validGifts(JSON.parse(JSON.stringify(store))));return out
}
const open=()=>{const store=emptyGifts();run(store,0,{op:'giftRead',seen:0,spots});return store}
const put=(seq,extra={})=>({op:'giftPut',seen:0,seq,barrel:'0-fishtub',good:'fish:귤빛돔',n:3,...extra})
const take=(from,seq,seen=0)=>({op:'giftTake',seen,from,seq})

test('a gift sent twice is stored once and a gift taken twice is handed over once',()=>{
 const store=open()
 run(store,1,put(1));const again=run(store,1,put(1))
 assert.equal(again.write,false);assert.equal(again.result.waiting.length,1)
 const first=run(store,0,take(1,1)),second=run(store,0,take(1,1))
 assert.equal(first.result.mine.length,1);assert.deepEqual(second.result.mine,first.result.mine)
 assert.equal(second.write,false);assert.equal(store.took[0],1)
})
test('only one of two people reaching for the same gift receives it',()=>{
 const store=open();run(store,1,put(1))
 assert.equal(run(store,2,take(1,1)).result.refused,undefined)
 const late=run(store,3,take(1,1)).result
 assert.equal(late.refused,'taken');assert.deepEqual(late.mine,[])
})
test('a taken gift is kept until its new owner has saved it',()=>{
 const store=open();run(store,1,put(1));run(store,0,take(1,1))
 assert.equal(run(store,0,{op:'giftRead',seen:0,spots}).result.mine.length,1)
 assert.equal(run(store,0,{op:'giftRead',seen:1,spots}).result.mine.length,0)
 assert.equal(store.parcels.length,0)
 assert.equal(run(store,0,take(1,1,1)).result.refused,'taken')
})
test('a full, missing or overflowing barrel refuses without storing anything',()=>{
 const store=open()
 assert.equal(run(store,1,put(1,{barrel:'2-fishtub'})).result.refused,'gone')
 for(let i=1;i<=barrelLimit;i++)assert.equal(run(store,1,put(i)).result.refused,undefined)
 assert.equal(run(store,1,put(barrelLimit+1)).result.refused,'full')
 assert.equal(store.parcels.length,barrelLimit);assert.equal(store.put[1],barrelLimit)
 let seq=0
 const hoard=open()
 for(let i=0;i<waitingLimit;i++){run(hoard,1,put(++seq));assert.equal(run(hoard,2,take(1,seq)).result.refused,undefined)}
 run(hoard,1,put(++seq));assert.equal(run(hoard,2,take(1,seq)).result.refused,'busy')
})
test('reading an unchanged island writes nothing; stowing a barrel keeps its gifts',()=>{
 const store=open();run(store,1,put(1))
 assert.equal(run(store,0,{op:'giftRead',seen:0,spots}).write,false)
 run(store,0,{op:'giftRead',seen:0,spots:{}});assert.deepEqual(store.spots,{});assert.equal(store.parcels.length,1)
 assert.equal(run(store,0,{op:'giftRead',seen:0,spots}).result.waiting.length,1)
})
test('each barrel takes only its own sort of gift',()=>{
 const goods={fishtub:'fish:귤빛돔',fruitcrate:'fruit:2',cropbarrel:'crop:3',fieldbasket:'field:1'}
 for(const kind of Object.keys(goods))for(const [other,good] of Object.entries(goods))assert.equal(fits(kind,good),kind===other)
 assert.equal(fits('fruitcrate','fruit:3'),false);assert.equal(fits('__proto__','fish:귤'),false)
})
test('malformed commands, stores and logs are rejected',()=>{
 for(const bad of [null,[],{},{op:'giftPut'},put(0),put(1,{n:0}),put(1,{n:100}),put(1,{n:1.5}),put(1,{good:'crop:1'}),put(1,{barrel:'4-fishtub'}),put(1,{barrel:'0-bench'}),put(1,{extra:1}),
  take(4,1),take(1,0),{op:'giftRead',seen:-1,spots},{op:'giftRead',seen:0,spots:{bench:[1,1,1]}},{op:'giftRead',seen:0,spots:{fishtub:[151,0,0]}}])assert.equal(validCommand(bad),false,JSON.stringify(bad))
 for(const id of [null,'','0','00-fishtub','-1-fishtub','0-fishtub '])assert.equal(readBarrel(id),null)
 assert.equal(validGifts({...emptyGifts(),put:[0,0,0]}),false)
 const out={seq:1,barrel:'0-fishtub',good:'fish:귤빛돔',n:1}
 assert.ok(validGiftLog({seq:1,seen:0,out:[out]}))
 for(const bad of [{seq:0,seen:0,out:[out]},{seq:1,seen:0,out:[out,out]},{seq:1,seen:0,out:Array(9).fill(out)},{seq:1,seen:0}])assert.equal(validGiftLog(bad),false)
})
