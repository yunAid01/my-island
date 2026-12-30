import test from 'node:test'
import assert from 'node:assert/strict'
import {openProfile} from '../src/render/online/profile.ts'
import {islandStorage,selectGuestStorage} from '../src/render/online/island-storage.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {starterYard} from '../src/world/homes/yard.ts'
import {residents} from '../src/world/residents/roster/neighbors.ts'
import {validProfile} from '../server/profile-state.js'

function setup(t,player){
 const seat=player%2,prefix='kkuik.visitor.'+player+'.',data=new Map(),reads=[]
 const before=globalThis.localStorage
 globalThis.localStorage={
  getItem(key){reads.push(key);return data.get(key)??null},
  setItem:(key,value)=>data.set(key,value)
 }
 selectGuestStorage(player)
 t.after(()=>{
  selectGuestStorage(0)
  if(before===undefined)delete globalThis.localStorage
  else globalThis.localStorage=before
 })
 const set=(k,v)=>data.set(prefix+k,typeof v==='string'?v:JSON.stringify(v))
 let online=true,row={revision:0,state:null},writes=0
 async function request(body){
  if(!online)throw Error('offline')
  if(body.op==='load')return structuredClone(row)
  const {revision,state}=body
  if(revision!==row.revision)return {conflict:true}
  writes++
  row={revision:revision+1,state:structuredClone(state)}
  return {revision:row.revision}
 }
 const open=()=>openProfile(seat,request,islandStorage,()=>{})
 return {seat,prefix,data,reads,set,open,writes:()=>writes,server:()=>row.state,online:v=>online=v}
}
for(const player of [2,3])test('guest '+player+' migrates only its own seat and only into a new server slot',async t=>{
 const r=setup(t,player),{seat,set}=r
 const source=settlement(null)
 source.plots[7]={crop:1,dug:true,watered:500}
 source.axe=true;source.wood=13;source.miles=720
 const localYards=[starterYard(),starterYard()]
 localYards[0][0]=[1,1,2];localYards[1][0]=[6,0,0]
 const localFires=[10102,30304]
 const old={...source,localYards,localFires,post:{letters:['private']}}
 set('kkuik.homestead.v1',old)
 set('kkuik.post.v1.'+seat,{letters:['private']})
 set('kkuik.tool.'+seat,'axe')
 set('kkuik.fishing.v1.'+(seat?'park':'yun'),{귤빛돔:{count:1,total:1,best:52}})
 set('kkuik.quests.v1.'+(1-seat),[])
 const quests=[{from:12,accepted:2000,kind:1,topic:0,base:3,done:false}]
 set('kkuik.quests.v1.'+seat,quests)
 const pets=seat?{park:'star'}:{tiger:'bunny',boksul:'base'}
 set('kkuik.pets.v1.'+seat,pets)
 const clothes={owned:[0,1],wearing:1}
 set('kkuik.wardrobe.v1.'+seat,clothes)
 const retreat={moon:{built:true,style:2,stock:3,planted:123,watered:456,wins:1}}
 set('kkuik.retreats.v1.'+seat,retreat)
 for(const variants of residents)set('kkuik.neighbor.v1.'+variants[0].id,String(variants.length-1))
 r.data.set('kkuik.homestead.v1',JSON.stringify({...source,miles:9999}))
 r.data.set('kkuik.visitor.'+(player^1)+'.kkuik.homestead.v1',JSON.stringify({...source,miles:404}))
 const p=await r.open()
 assert.ok(p.pending());await p.flush()
 assert.equal(r.writes(),1)
 const saved=r.server()
 assert.ok(validProfile(saved,seat))
 assert.equal(saved.role,seat)
 assert.deepEqual(saved.home,{...source,fireUntil:localFires[seat]})
 assert.deepEqual(saved.yard,localYards[seat])
 assert.deepEqual(saved.quests,quests)
 assert.deepEqual(saved.wardrobe,clothes)
 assert.deepEqual(saved.retreats,retreat)
 assert.deepEqual(saved.petOutfits,pets)
 assert.deepEqual(saved.looks,[2,0,2,2,3,1])
 assert.equal(saved.fish.귤빛돔.best,52)
 assert.equal(saved.tool,'axe')
 assert.ok(!JSON.stringify(saved).includes('private'))
 assert.ok(r.reads.every(key=>key.startsWith(r.prefix)&&!key.includes('post')))
 assert.deepEqual(JSON.parse(r.data.get(r.prefix+'kkuik.homestead.v1')),old)
 // A new device has much older progress. Never seed over existing server state.
 r.data.clear();r.reads.length=0
 set('kkuik.homestead.v1',{...source,miles:1})
 set('kkuik.tool.'+seat,'hammer')
 const phone=await r.open()
 assert.deepEqual(phone.state,saved)
 await phone.flush()
 assert.equal(r.writes(),1)
 assert.ok(!r.reads.some(k=>k.endsWith('homestead.v1')))
})
test('independent visitor keys migrate without a homestead and malformed data is isolated',async t=>{
 const r=setup(t,2)
 r.set('kkuik.wardrobe.v1.0',{owned:[0,1],wearing:1})
 r.set('kkuik.quests.v1.0','{')
 r.set('kkuik.boksul.v1.yun','pajamas')
 r.set('kkuik.tool.0','axe')
 r.set('kkuik.pets.v1.0',{wawa:'star'})
 r.set('kkuik.neighbor.v1.'+residents[0][0].id,'77')
 const p=await r.open()
 await p.flush()
 assert.ok(validProfile(r.server(),0))
 assert.equal(r.server().wardrobe.wearing,1)
 assert.equal(r.server().boksul,'pajamas')
 assert.equal(r.server().quests,undefined)
 assert.equal(r.server().petOutfits,undefined)
 assert.equal(r.server().tool,'')
 assert.equal(r.server().looks[0],0)
 await assert.rejects(openProfile(1,null,islandStorage,()=>{}),/wrong visitor seat/)
})
test('an offline visitor cannot seed over a newer record or write across guest namespaces',async t=>{
 const r=setup(t,3)
 r.set('kkuik.tool.1','shovel')
 await (await r.open()).flush()
 r.data.clear();r.online(false)
 r.set('kkuik.tool.1','rod')
 const p=await r.open()
 assert.equal(p.state.tool,'rod')
 p.change();r.online(true);await p.flush()
 assert.equal(r.writes(),1)
 assert.equal(r.server().tool,'shovel')
 assert.ok(p.locked())
 selectGuestStorage(2)
 assert.equal(p.change(),false)
 assert.ok([...r.data.keys()].every(k=>k.startsWith(r.prefix)))
})
test('ordinary player caches retain active private post and ignore guest-only imports',async t=>{
 const r=setup(t,2)
 selectGuestStorage(0)
 r.data.set('kkuik.tool.0','hammer')
 const p=await r.open()
 assert.equal(p.state.tool,'')
 p.state.post={letters:[]}
 p.change()
 await p.flush()
 assert.deepEqual(r.server().post,{letters:[]})
 assert.ok(r.reads.every(key=>!key.includes('visitor')))
})
