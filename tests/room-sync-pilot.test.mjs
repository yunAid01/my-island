import test from 'node:test'
import assert from 'node:assert/strict'
import {validProfile} from '../server/profile-state.js'
import {roomDesignFor} from '../server/room-design-pilot.js'
import {openProfile} from '../src/render/online/profile.ts'
import {visitorHome} from '../src/render/online/profile-visitor-home.ts'
import {migrateOwnerFinishes,ownerRoomDesign,stageOwnerRoom,designNoticeAfterCommit,newerDesignNotice} from '../src/render/room/room-sync-pilot.ts'
import {roomDefaults,roomKey,roomOptions,deskItems} from '../src/world/homes/room-decor.ts'
import {roomFinishLimits,validRoomFinish,validRoomFinishes} from '../src/world/homes/room-finish-save.js'
import {settlement} from '../src/world/land/settlement.ts'
import {housePlan} from '../src/world/homes/house-plan.ts'
import {firstSpace} from '../src/world/furniture/furniture.ts'
const finish={...roomDefaults(0),desk:2,wall:3}
const cache=()=>{const data=new Map();return {data,getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}}
function rig(){
 const rows=new Map();let online=true
 async function open(role,store=cache()){
  const slot=role%2
  return openProfile(slot,async body=>{
   if(!online)throw Error('offline')
   const row=rows.get(role)??{revision:0,state:null}
   if(body.op==='load')return structuredClone(row)
   assert.ok(validProfile(body.state,slot),'synthetic server validates every saved profile')
   if(body.revision!==row.revision)return {conflict:true}
   const revision=row.revision+1;rows.set(role,{revision,state:structuredClone(body.state)})
   return {revision}
  },store,()=>{})
 }
 const read=async({world,slot,kind})=>{assert.equal(world,'kkuik');return rows.get(slot+(kind==='visitor'?2:0))??{revision:0,state:null}}
 return {open,rows,read,online:value=>online=value}
}
test('finish fields match actual catalog; malformed or locked-room extension is rejected while old saves stay valid',async()=>{
 assert.deepEqual(roomFinishLimits,{...Object.fromEntries(Object.entries(roomOptions).map(([k,a])=>[k,a.length])),desk:deskItems.length})
 assert.ok(validRoomFinish(finish));assert.ok(validRoomFinishes({0:finish},0))
 for(const malformed of [{...finish,wall:99},{...finish,desk:-1},{...finish,floor:1.5},{...finish,extra:0}])assert.equal(validRoomFinish(malformed),false)
 const p=await rig().open(0);const saved=structuredClone(p.state)
 assert.equal(saved.home.roomFinishes,undefined);assert.ok(validProfile(saved,0))
 for(const malformed of [{1:finish},{'0.0':finish},{0:{...finish,room:3}},{4:finish},null])assert.equal(validProfile({...saved,home:{...saved.home,roomFinishes:malformed}},0),false)
 assert.ok(validProfile({...saved,home:{...saved.home,roomFinishes:{0:finish}}},0))
 assert.deepEqual(visitorHome(JSON.stringify({...saved.home,roomFinishes:{0:finish}})).roomFinishes,{0:finish})
 assert.deepEqual(settlement(JSON.stringify({...saved.home,roomFinishes:{0:finish}})).roomFinishes,{0:finish})
})
test('legacy migration imports only the owner room, not the partner copy, and never overwrites canonical data',()=>{
 for(const role of [0,1,2,3]){
  const home=settlement(null),store=cache(),slot=role%2;home.levels[slot]=1
  const mine=roomKey(role,slot,0),other=roomKey(role,1-slot,0),upper=roomKey(role,slot,1)
  store.setItem(mine,JSON.stringify({...finish,pieces:[{index:0,x:0,z:1,turn:0}]}))
  store.setItem(other,JSON.stringify({...finish,wall:2}));store.setItem(upper,JSON.stringify({...finish,wall:4}))
  assert.ok(migrateOwnerFinishes(home,role,store));assert.deepEqual(home.roomFinishes,{0:finish,1:{...finish,wall:4}})
  assert.equal(home.furnitureRooms,undefined,'finish migration grants no furniture')
  store.setItem(mine,JSON.stringify({...finish,wall:1}));assert.equal(migrateOwnerFinishes(home,role,store),false)
  assert.deepEqual(home.roomFinishes,{0:finish,1:{...finish,wall:4}});assert.ok(store.getItem(other))
 }
 assert.equal(migrateOwnerFinishes(settlement(null),0,cache()),false,'no local finish never seeds over another device')
 const corrupt=cache();corrupt.setItem(roomKey(0,0),JSON.stringify({wall:99}));assert.equal(migrateOwnerFinishes(settlement(null),0,corrupt),false)
})
test('owner commit persists move, rotation and finishes; two authorized peers receive identical private-safe projection after reload',async()=>{
 const r=rig(),host=await r.open(2),home=host.state.home;home.levels[0]=1;home.furniture=[3,3];home.furnitureRooms={}
 const plan=housePlan(1),piece=firstSpace(plan,[],3);assert.ok(piece)
 assert.ok(stageOwnerRoom(home,2,0,0,{...finish,pieces:[piece]}));host.change()
 assert.equal((await roomDesignFor({player:0,member:null},2,()=>true,r.read)),null,'uncommitted draft does not enter the server projection')
 const notice=await designNoticeAfterCommit(host,'kkuik',2,0);assert.deepEqual(notice,{world:'kkuik',owner:2,revision:1})
 const visitors=[{player:0,member:null},{player:3,member:null}],permit=({world,owner,viewer})=>world==='kkuik'&&owner===2&&[0,3].includes(viewer)
 const first=await roomDesignFor(visitors[0],2,permit,r.read),also=await roomDesignFor(visitors[1],2,permit,r.read)
 assert.deepEqual(first,also);assert.deepEqual(first.rooms[0],{room:0,finish,pieces:[piece]});assert.deepEqual(Object.keys(first).sort(),['level','owner','revision','rooms','world'])
 assert.equal(first.rooms[1].finish,null)
 assert.equal(await roomDesignFor({player:1,member:null},2,permit,r.read),null)
 const reloaded=await r.open(2),old=ownerRoomDesign(reloaded.state.home,2,0);assert.deepEqual(old,{...finish,pieces:[piece]})
 const moved={...piece,x:piece.x+.5,turn:(piece.turn+1)%4}
 assert.ok(stageOwnerRoom(reloaded.state.home,2,0,0,{...finish,wall:4,desk:0,pieces:[moved]}));reloaded.change()
 assert.deepEqual((await roomDesignFor(visitors[0],2,permit,r.read)),first)
 const next=await designNoticeAfterCommit(reloaded,'kkuik',2,1);assert.ok(newerDesignNotice(first,next));assert.equal(newerDesignNotice(next,notice),false)
 const updated=await Promise.all(visitors.map(v=>roomDesignFor(v,2,permit,r.read)))
 assert.deepEqual(updated[0],updated[1]);assert.deepEqual(updated[0].rooms[0],{room:0,finish:{...finish,wall:4,desk:0},pieces:[moved]})
 const clean=await r.open(2);assert.deepEqual(ownerRoomDesign(clean.state.home,2,0),{...finish,wall:4,desk:0,pieces:[moved]})
 assert.equal(newerDesignNotice(next,{...next,world:'other',revision:99}),false)
 assert.equal(newerDesignNotice(next,{...next,owner:3,revision:99}),false)
})
test('denied room edits, offline drafts and CAS conflicts never become visitor-visible; world grant cannot cross scope',async()=>{
 const r=rig(),host=await r.open(0);host.state.home.furniture=[3];host.state.home.furnitureRooms={};const piece=firstSpace(housePlan(0),[],3)
 assert.ok(stageOwnerRoom(host.state.home,0,0,0,{...finish,pieces:[piece]}));host.change();await designNoticeAfterCommit(host,'kkuik',0,0)
 const before=structuredClone(host.state.home)
 assert.equal(stageOwnerRoom(host.state.home,0,1,0,{...finish,pieces:[piece]}),false)
 const unmigrated={...host.state.home};delete unmigrated.furnitureRooms;assert.equal(stageOwnerRoom(unmigrated,0,0,0,{...finish,pieces:[piece]}),false)
 assert.equal(stageOwnerRoom(host.state.home,0,0,0,{...finish,pieces:[piece,{...piece,x:99}]}),false)
 assert.deepEqual(host.state.home,before)
 const stale=await r.open(0);assert.ok(stageOwnerRoom(host.state.home,0,0,0,{...finish,wall:1,pieces:[piece]}));host.change();await designNoticeAfterCommit(host,'kkuik',0,1)
 assert.ok(stageOwnerRoom(stale.state.home,0,0,0,{...finish,wall:2,pieces:[piece]}));stale.change();assert.equal(await designNoticeAfterCommit(stale,'kkuik',0,1),undefined);assert.ok(stale.locked())
 const reloaded=await r.open(0);r.online(false);assert.ok(stageOwnerRoom(reloaded.state.home,0,0,0,{...finish,wall:5,pieces:[piece]}));reloaded.change();assert.equal(await designNoticeAfterCommit(reloaded,'kkuik',0,2),undefined)
 const read=await roomDesignFor({player:1,member:null},0,()=>true,r.read);assert.equal(read.rooms[0].finish.wall,1)
 let calls=0;assert.equal(await roomDesignFor({player:1,member:{world:'gang-park-park-min',role:1}},0,ctx=>ctx.world==='kkuik',()=>{calls++}),null);assert.equal(calls,0)
})
