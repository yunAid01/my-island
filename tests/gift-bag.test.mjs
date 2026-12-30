import test from 'node:test'
import assert from 'node:assert/strict'
import {goodsFor,packGift,receiveGifts,settleGift} from '../src/world/gifts/gift-bag.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {emptyForage} from '../src/world/nature/forage.ts'
import {fish} from '../src/world/fishing/catalog/fishing.ts'
import {validProfile} from '../server/profile-state.js'

const name=fish[0].name
const bag=()=>{const home=settlement(null);home.stock[1]=5;home.fruit=[2,0,0];home.forage={...emptyForage(),flower:3};return {home,book:{[name]:{count:4,total:6,best:fish[0].size}}}}
const valid=({home,book})=>validProfile(JSON.parse(JSON.stringify({version:1,role:0,home,fish:book,gifts:[],tool:'',spot:{zone:'home',seed:0,x:-.86,z:1.6,yaw:0}})),0)
const parcel=(turn,good,n)=>({barrel:'0-fishtub',good,n,from:1,seq:turn,time:1,to:0,turn})

test('each barrel offers only what the bag really holds',()=>{
 const b=bag()
 assert.deepEqual(goodsFor(b,'fishtub').map(g=>g.held),[4]);assert.deepEqual(goodsFor(b,'fruitcrate').map(g=>g.id),['fruit:0'])
 assert.ok(goodsFor(b,'cropbarrel').some(g=>g.id==='crop:1'&&g.held===5));assert.deepEqual(goodsFor(b,'fieldbasket').map(g=>g.id),['field:0'])
})
test('packing leaves the bag and joins the outgoing list in one step; refusal gives it back',()=>{
 const b=bag(),out=packGift(b,'0-fishtub','fishtub','fish:'+name,3,0)
 assert.equal(out.seq,1);assert.equal(b.book[name].count,1);assert.equal(b.home.giftLog.out.length,1);assert.ok(valid(b))
 settleGift(b,1,true);assert.equal(b.book[name].count,4);assert.equal(b.book[name].total,6)
 settleGift(b,1,true);assert.equal(b.book[name].count,4);assert.ok(valid(b))
 assert.equal(packGift(b,'0-fishtub','fishtub','fish:'+name,1,9).seq,10)
})
test('nothing leaves the bag when the request is wrong',()=>{
 const b=bag(),before=JSON.stringify(b)
 for(const [kind,good,n] of [['fishtub','fish:'+name,5],['fishtub','crop:1',1],['cropbarrel','crop:1',0],['cropbarrel','crop:1',1.5],['fruitcrate','fruit:1',1]])assert.equal(typeof packGift(b,'0-'+kind,kind,good,n,0),'string')
 assert.equal(JSON.stringify(b),before)
})
test('received gifts are added once, in order, for every sort of good',()=>{
 const b=bag(),mine=[parcel(2,'fruit:2',2),parcel(1,'fish:'+fish[1].name,1),parcel(3,'crop:2',4),parcel(4,'field:1',5)]
 assert.equal(receiveGifts(b,mine).length,4);assert.equal(receiveGifts(b,mine).length,0)
 assert.equal(b.book[fish[1].name].count,1);assert.equal(b.home.fruit[2],2);assert.equal(b.home.stock[2],4);assert.equal(b.home.forage.mushroom,5)
 assert.equal(b.home.giftLog.seen,4);assert.ok(valid(b))
})
test('a gift this build does not know waits instead of being lost',()=>{
 const b=bag(),mine=[parcel(1,'fruit:0',1),parcel(2,'fish:아직없는물고기',1),parcel(3,'fruit:0',1)]
 assert.equal(receiveGifts(b,mine).length,1);assert.equal(b.home.giftLog.seen,1);assert.equal(b.home.fruit[0],3)
})
test('old saves without a gift log and new saves with one both load',()=>{
 const b=bag();assert.ok(valid(b))
 b.home.giftLog={seq:2,seen:1,out:[]};b.home.decor=[['fishtub',8,17,0],['fruitcrate']]
 assert.ok(valid(b));assert.deepEqual(settlement(JSON.stringify(b.home)).giftLog,b.home.giftLog)
 assert.equal(settlement(JSON.stringify({...b.home,giftLog:{seq:-1}})).giftLog,undefined)
})
