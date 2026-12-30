import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {settlement} from '../src/world/land/settlement.ts'
import {validProfile} from '../server/profile-state.js'
import {initialAccountProfile,splitAccountProfile,joinAccountProfile,accountWireSlot} from '../server/account-profile-fields.js'
import {legacyAccountMigrationReport,legacyAccountSourceInventory} from '../server/account-profile-migration.js'
import {unpack,pack} from '../server/village-rows.js'
import {accountProfileTransaction} from '../server/account-profile-store.js'
import profile from '../api/profile.js'

test('fresh account matches real game defaults and split preserves every fixture-owned field',()=>{
 const s=initialAccountProfile(0)
 assert.deepEqual(s.home,settlement(null));assert.ok(validProfile(s,0))
 Object.assign(s.home,{miles:417,wood:23,levels:[1,0],built:true,cut:[9,...Array(9).fill(0)],
  forage:{flower:3,mushroom:5,timber:Array(8).fill(2),picked:{'0':9}},
  insects:{counts:[1,0,0,0,0,0],total:[1,0,0,0,0,0],ready:[4,0,0,0,0,0],donated:[]},
  orchard:{seeds:[2,1,0],trees:[{kind:0,ready:3,grown:2,felled:false},...Array(5).fill(null)]},
  mine:{ores:[0,1,2,0,0,0],picks:[0,1],pick:1,lamp:true,veins:[5],swings:7},decor:[['bench',1,2,0]],
  furniture:[0],furnitureRooms:{'0.0':[{index:0,x:0,z:0,turn:0}]}})
 s.homeTank=['귤빛돔'];s.fish={'귤빛돔':{count:1,total:2,best:1}}
 s.wardrobe={owned:[0,119],wearing:119};s.spot.x=18
 assert.ok(validProfile(s,0))
 const p=splitAccountProfile(s,0)
 assert.deepEqual(joinAccountProfile(p.assets,p.estate,0),s)
 const other=joinAccountProfile(p.assets,null,0)
 assert.equal(other.home.miles,417);assert.equal(other.home.wood,23);assert.deepEqual(other.homeTank,s.homeTank)
 assert.deepEqual(other.home.levels,[0,0]);assert.equal(other.home.decor,undefined);assert.equal(other.home.furniture,undefined)
 assert.deepEqual(other.home.forage.picked,{});assert.deepEqual(other.home.mine.veins,[]);assert.ok(other.home.orchard.trees.every(x=>x===null))
 assert.equal(other.home.orchard.seeds[0],2)
 assert.equal(joinAccountProfile({...p.assets,spot:s.spot},p.estate,0),null)
 assert.equal(joinAccountProfile(p.assets,{...p.estate,home:{...p.estate.home,miles:999}},0),null)
 const missing=structuredClone(p.assets);delete missing.home.miles;assert.equal(joinAccountProfile(missing,p.estate,0),null)
 assert.equal(accountWireSlot(4),0);assert.equal(accountWireSlot(5),null)
})
test('explicit migration dry-run validates all four legacy records and preserves raw archives',()=>{
 const rows=[0,1].map(slot=>{
  const a=initialAccountProfile(slot),b=initialAccountProfile(slot);a.home.miles=130+slot;b.home.miles=240+slot
  a.home.plots[0]={crop:1,watered:44,dug:true};b.home.plots[1]={crop:2,watered:55,dug:true}
  return {revision:7,state:pack(slot,{owner:{revision:3,state:a},visitor:{revision:5,state:b},letters:[],farm:null},7)}
 })
 const map=legacyAccountSourceInventory(rows).map(item=>({...item,role:item.legacyRole,worldId:'janghowon',accountId:randomUUID(),confirmed:true,targetEmpty:true}))
 const old=structuredClone(rows),report=legacyAccountMigrationReport(rows,map)
 assert.equal(report.activationReady,false);assert.equal(report.records.length,4)
 assert.ok(report.records.every(r=>r.status==='validated'&&r.assetsDigest.length===64))
 assert.deepEqual(report.records.map(r=>r.revision),[3,3,5,5]);assert.deepEqual(rows,old)
 assert.equal(unpack(0,rows[0]).owner.state.home.plots[0].watered,44)
 assert.throws(()=>legacyAccountMigrationReport(rows,map.map(x=>({...x,accountId:map[0].accountId}))))
 assert.throws(()=>legacyAccountMigrationReport(rows,map.map(x=>({...x,targetEmpty:false}))))
 assert.throws(()=>legacyAccountMigrationReport(rows,map.map(x=>({...x,sourceRevision:99}))),/revision/)
 assert.ok(!JSON.stringify(report).includes(map[0].accountId))
})
test('old four players require verified source migration; forged scope and production account token fail closed',async()=>{
 const m={accountId:randomUUID(),worldId:'janghowon',role:2,nonce:randomUUID()}
 const row={identity:{accountId:m.accountId,worldId:m.worldId,role:m.role},assets:{revision:0,state:null},estate:{revision:0,state:null}}
 const rpc=async op=>{assert.equal(op,'read');return row}
 assert.equal((await accountProfileTransaction(m,{op:'load'},rpc)).data.code,'legacy-migration-required')
 assert.equal((await accountProfileTransaction({...m,worldId:'dkrc'},{op:'load'},rpc)).status,403)
 const env=process.env.VERCEL_ENV;process.env.VERCEL_ENV='production'
 try{const res={code:0,setHeader(){},status(n){this.code=n;return this},end(){}}
  await profile({method:'POST',headers:{authorization:'Bearer aw1.forged'},body:{op:'load'}},res)
  assert.equal(res.code,503)
 }finally{if(env===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=env}
})

test('strict canonical client never imports stale legacy device data or treats missing profile as ready',async()=>{
 const {openProfile}=await import('../src/render/online/profile.ts')
 const map=new Map([['kkuik.homestead.v1',JSON.stringify({...settlement(null),miles:9999})]])
 const store={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
 let sent=0
 const p=await openProfile(0,async body=>{sent++;assert.deepEqual(body,{op:'load'});return {revision:0,state:null}},store,()=>{},true)
 assert.equal(p.ready(),false);assert.equal(p.locked(),true);assert.equal(sent,1);assert.equal(p.state.home.miles,130)
 // New server-owned initial state is used, rather than automatically writing
 // a role-based legacy local snapshot into the new account.
 const base=initialAccountProfile(0);base.home.miles=237
 const ready=await openProfile(0,async body=>{assert.equal(body.op,'load');return {revision:1,state:base}},store,()=>{},true)
 assert.ok(ready.ready());assert.equal(ready.state.home.miles,237);assert.equal(ready.pending(),false)
})
