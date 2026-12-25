import test from 'node:test'
import assert from 'node:assert/strict'
import {giftPreview,validGiftRequest} from '../../../server/gift-preview.js'
import {giftsEnabled} from '../../../server/gift-flags.js'
import {pack,unpack} from '../../../server/village-rows.js'
import {settlement} from '../../../src/world/settlement.ts'
import {fish} from '../../../src/world/fishing/catalog/fishing.ts'
import {barrelKinds} from '../../../src/world/gifts/gift-store.js'
const name=fish[0].name,identity=player=>({player,member:null})
function fixture(role){const home=settlement(null);home.fruit=[4,0,0];home.stock=[4,0,0,0];home.forage={flower:4,mushroom:4,picked:{},timber:Array(8).fill(0)};home.decor=barrelKinds.map((kind,i)=>[kind,10+i,20,0]);return {version:1,role,home,fish:{[name]:{count:4,total:4,best:14}},gifts:[],tool:'',spot:{zone:'home',seed:0,x:11.5,z:20,yaw:0}}}
function storage(){let revision=0,state=null;const rows=[0,1].map(slot=>({revision:1,state:pack(slot,{owner:{revision:1,state:fixture(slot)},visitor:{revision:1,state:fixture(slot)},letters:[],farm:null},1)}));return {read:async()=>structuredClone({now:1000,revision,state,rows}),write:async w=>{if(w.expectedGift!==revision||w.expectedRows.some((r,i)=>r!==rows[i].revision))return {conflict:true};revision++;state=structuredClone(w.newGift);rows[w.slot]={revision:rows[w.slot].revision+1,state:structuredClone(w.newProfile)};return {ok:true}},profile:role=>{const row=unpack(role%2,rows[role%2]);return role<2?row.owner:row.visitor}}}
let seq=0
const opId=()=>('synthetic-gift-'+String(++seq).padStart(10,'0'))
test('four categories, four roles, one atomic winner, replay and stale CAS cannot duplicate',async()=>{
 const db=storage(),send=(seat,cmd)=>giftPreview(identity(seat),cmd,db)
 const groups=['fish:'+name,'fruit:0','crop:0','field:0']
 for(let i=0;i<4;i++){
  const put={op:'put',id:opId(),revision:i*2,profileRevision:db.profile(i).revision,barrel:'0-'+barrelKinds[i],good:groups[i],n:2}
  const a=await send(i,put);assert(a.changed)
  for(let j=0;j<4;j++){const v=await send(j,{op:'read'});assert.equal(v.waiting.length,1);assert.equal(Object.keys(v.spots).length,16)}
  const take=(who)=>({op:'take',id:opId(),revision:i*2+1,profileRevision:db.profile(who).revision,from:i,seq:a.waiting[0].seq})
  const who=(i+1)%4,other=(i+2)%4,one=take(who),two=take(other)
  const raced=await Promise.all([send(who,one),send(other,two)]);assert.equal(raced.filter(x=>x.changed).length,1)
  const winner=raced[0].changed?who:other,cmd=raced[0].changed?one:two
  const before=db.profile(winner);assert((await send(winner,cmd)).replay);assert.deepEqual(db.profile(winner),before)
  assert.equal((await send(i,put)).replay,true);assert.equal((await send(i,{op:'read'})).waiting.length,0)
 }
 const accounts=[0,1,2,3].map(i=>db.profile(i).state)
 for(const sum of [s=>s.fish[name].count,s=>s.home.fruit[0],s=>s.home.stock[0],s=>s.home.forage.flower])assert.equal(accounts.reduce((n,a)=>n+sum(a),0),16)
 assert(accounts.every(s=>s.home.forage.mushroom===4))
})
test('forged goods, overweight, missing barrel and wrong world cannot mint inventory',async()=>{
 const db=storage(),put={op:'put',id:opId(),revision:0,profileRevision:1,barrel:'0-cropbarrel',good:'crop:0',n:99}
 assert.equal((await giftPreview(identity(1),put,db)).refused,'unavailable')
 assert.equal((await giftPreview(identity(1),{...put,n:1,barrel:'0-fishtub',good:'fish:MadeUp'},db)).refused,'unavailable')
 assert(!validGiftRequest({...put,n:100}));assert(!validGiftRequest({...put,inventory:999}))
 await assert.rejects(giftPreview({player:0,member:{world:'other'}},{op:'read'},db))
 assert.equal((await db.read()).revision,0)
 assert(!giftsEnabled({VERCEL_ENV:'production',ISLAND_GIFT_PREVIEW:'1'}));assert(!giftsEnabled({VERCEL_ENV:'preview'}));assert(giftsEnabled({VERCEL_ENV:'preview',ISLAND_GIFT_PREVIEW:'1'}))
})

test('gift profile acknowledgement preserves live home and fish objects, lost reply locks and reloads exact credit',async()=>{
 const {openProfile}=await import('../../../src/render/profile.ts')
 const store=new Map(),cache={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
 let row={revision:1,state:fixture(0)}
 const transport=async body=>{if(body.op==='load')return structuredClone(row);if(body.revision!==row.revision)return {revision:0,conflict:true};row={revision:row.revision+1,state:structuredClone(body.state)};return {revision:row.revision}}
 const p=await openProfile(0,transport,cache,()=>{}),home=p.state.home,book=p.state.fish
 const transfer=revision=>{assert.equal(revision,row.revision);row.revision++;row.state.home.stock[0]++;row.state.fish[name].count++;row.state.fish[name].total++;return {changed:true,home:structuredClone(row.state.home),fish:structuredClone(row.state.fish),profileRevision:row.revision,revision:1,waiting:[],spots:{},now:1000}}
 await p.externalGift(async revision=>transfer(revision));assert.equal(p.state.home,home);assert.equal(p.state.fish,book);assert.equal(book[name].count,5)
 p.state.home.miles++;p.change();await p.flush();assert.equal(row.state.fish[name].count,5)
 await assert.rejects(p.externalGift(async revision=>{transfer(revision);throw Error('lost reply')}));assert(p.locked());await p.flush();assert.equal(row.state.fish[name].count,6)
 const reloaded=await openProfile(0,transport,cache,()=>{});assert.equal(reloaded.state.fish[name].count,6);assert.equal(reloaded.state.home.stock[0],6)
})
