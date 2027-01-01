import test from 'node:test'
import assert from 'node:assert/strict'
import {clothes,changeClothes,validWardrobe,validOutfit,wardrobe} from '../src/world/wardrobe/player-clothes.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {openProfile} from '../src/render/online/profile.ts'
import {validProfile} from '../server/profile-state.js'

test('the two offline players pay separately for permanent outfits and can freely change back',()=>{
 const a=wardrobe(),b=wardrobe(),home=settlement(null)
 const price=clothes[1].miles,initial=home.miles
 assert.ok(price>0&&price<=initial)
 assert.equal(changeClothes(home,a,1),true)
 assert.equal(home.miles,initial-price)
 assert.equal(changeClothes(home,a,1),false)
 assert.equal(changeClothes(home,a,0),true)
 assert.equal(changeClothes(home,a,1),true)
 assert.equal(home.miles,initial-price)
 assert.deepEqual(a,{owned:[0,1],wearing:1})
 assert.deepEqual(b,{owned:[0],wearing:0})
 assert.equal(home.stock.length,3)
})

test('no purchase or craft takes partial payment, including saves without a rice counter',()=>{
 const outfits=wardrobe()
 for(let i=1;i<clothes.length;i++){
  const plan=clothes[i],home=settlement(null)
  // A quest's present has no price at all, so there is nothing to underpay.
  if(plan.isle&&!plan.miles)continue
  home.miles=0;home.wood=plan.wood
  const before=structuredClone({home,outfits})
  assert.equal(changeClothes(home,outfits,i),false)
  assert.deepEqual({home,outfits},before)
  home.miles=plan.miles;home.stock=plan.stock.slice();if(plan.ruby)home.mine={ores:[0,0,0,0,0,plan.ruby],picks:[0],pick:0,lamp:false,veins:[],swings:0}
  assert.equal(changeClothes(home,outfits,i),true)
  assert.equal((home.mine?.ores[5]??0)+home.miles+home.wood+home.stock.reduce((a,b)=>a+b,0),0)
  assert.equal(plan.hatOnly?outfits.hat:outfits.wearing,i)
 }
 assert.equal(new Set(clothes.map(c=>c.id)).size,clothes.length)
 assert.equal(clothes.slice(0,6).filter(c=>c.wood>0).length,2)
})

function profiles(){
 const memory=new Map()
 const store={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)}
 return {store,open:role=>openProfile(role,null,store,()=>{})}
}

test('profile validation agrees on the outfit catalog and rejects unowned or unknown looks',async()=>{
 const {open}=profiles(),p=await open(0)
 assert.ok(validProfile(p.state,0))
 for(const i of clothes.keys()){
  const saved={owned:i?[0,i]:[0],wearing:i}
  assert.ok(validOutfit(i))
  assert.ok(validWardrobe(saved))
  assert.ok(validProfile({...p.state,wardrobe:saved},0))
 }
 for(const bad of [null,{},[],{owned:[],wearing:0},{owned:[1],wearing:1},{owned:[0,0],wearing:0},
  {owned:[0],wearing:2},{owned:[0],wearing:0,more:true},{owned:[0,'1'],wearing:'1'},
  {owned:[0,clothes.length],wearing:0},{owned:[0,-1],wearing:0}]){
  assert.equal(validWardrobe(bad),false)
  assert.equal(validProfile({...p.state,wardrobe:bad},0),false)
  assert.deepEqual(wardrobe(bad),{owned:[0],wearing:0})
 }
 for(const value of [-1,0.5,clothes.length,NaN,null,'2',true]){
  assert.equal(validOutfit(value),false)
  assert.equal(changeClothes(p.state.home,wardrobe(),value),false)
 }
})

test('offline import and subsequent profile changes preserve the matching role and quest data',async()=>{
 const {store,open}=profiles(),saved={owned:[0,2],wearing:2}
 store.setItem('kkuik.homestead.v1',JSON.stringify(settlement(null)))
 store.setItem('kkuik.wardrobe.v1.1',JSON.stringify(saved))
 const first=await open(0),second=await open(1)
 assert.equal(first.state.wardrobe,undefined)
 assert.deepEqual(second.state.wardrobe,saved)
 second.state.quests=[{from:0,kind:1,accepted:1234,done:false,topic:0,base:0}]
 assert.equal(changeClothes(second.state.home,second.state.wardrobe,1),true)
 assert.equal(second.change(),true)
 const p=await open(1)
 assert.ok(validProfile(p.state,1))
 assert.deepEqual(p.state.wardrobe,{owned:[0,2,1],wearing:1})
 assert.deepEqual(p.state.quests,second.state.quests)
 assert.equal(p.state.home.miles,130-clothes[1].miles)
 assert.equal((await open(0)).state.home.miles,130)
})

test('a different device restores the paid outfit and matching balance from one online save',async()=>{
 let remote={revision:0,state:null}
 async function transport(request){
  if(request.op==='load')return structuredClone(remote)
  assert.equal(request.revision,remote.revision)
  assert.ok(validProfile(request.state,0))
  remote={revision:remote.revision+1,state:structuredClone(request.state)}
  return {revision:remote.revision}
 }
 const connect=()=>openProfile(0,transport,profiles().store,()=>{})
 const a=await connect()
 a.state.wardrobe=wardrobe()
 assert.ok(changeClothes(a.state.home,a.state.wardrobe,1))
 a.change()
 await a.flush()
 const b=await connect()
 assert.equal(remote.revision,1)
 assert.equal(b.state.home.miles,130-clothes[1].miles)
 assert.deepEqual(b.state.wardrobe,{owned:[0,1],wearing:1})
 assert.equal(changeClothes(b.state.home,b.state.wardrobe,1),false)
})

test('old sets keep their IDs and an entire seasonal wardrobe survives a server round trip',async()=>{
 assert.deepEqual(clothes.slice(0,6).map(item=>item.id),['default','sailor','berry','apron','snow','star'])
 assert.ok(clothes.length>=18)
 assert.equal(new Set(clothes.map(c=>c.name)).size,clothes.length)
 for(const i of [6,9,12,15]){
  const season=clothes.slice(i,i+3)
  assert.ok(season.some(c=>c.wood>0)&&season.some(c=>c.miles>0))
  assert.ok(season.every(c=>c.stock.length===4&&c.stock.every(n=>Number.isInteger(n)&&n>=0)))
 }
 const profile=await profiles().open(0)
 const rack={owned:Array.from(clothes.keys()),wearing:clothes.length-1}
 assert.ok(validProfile({...profile.state,wardrobe:rack},0))
 assert.deepEqual(wardrobe(JSON.parse(JSON.stringify(rack))),rack)
})
