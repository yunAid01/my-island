import test from 'node:test'
import assert from 'node:assert/strict'
import {worldLease,worldRow} from '../server/world-storage.js'
const key='a'.repeat(64),gang='gang-park-park-min',hye='hyoseon-hyerin'
const member=(world,role,s='11111111-1111-4111-8111-111111111111')=>({world,role,session:s})
// A local mock provides two independent world namespaces and compare-and-swap.
// Never send nine test clients to the live Supabase instance.
function database(){
 const leases=new Map(),rows=new Map()
 return async (url,options)=>{
  const p=JSON.parse(options.body),id=p.world_id+':'+p.player
  assert.equal(p.access_key,key)
  if(url.endsWith('island_world_lease_v1')){
   if(p.operation==='release'){if(leases.get(id)===p.session_id)leases.delete(id);return {ok:true,json:async()=>({ok:true})}}
   if(p.operation==='renew')return {ok:true,json:async()=>({ok:leases.get(id)===p.session_id})}
   const ok=!leases.has(id)||leases.get(id)===p.session_id
   if(ok)leases.set(id,p.session_id)
   return {ok:true,json:async()=>({ok})}
  }
  assert.ok(url.endsWith('island_world_profile_v1'))
  if(leases.get(id)!==p.session_id)return {ok:false}
  const row=p.world_id+':'+p.slot,old=rows.get(row)??{revision:0,state:null}
  if(p.expected_revision===null)return {ok:true,json:async()=>structuredClone(old)}
  if(old.revision!==p.expected_revision)return {ok:true,json:async()=>({conflict:true})}
  rows.set(row,{revision:old.revision+1,state:p.new_state})
  return {ok:true,json:async()=>({revision:old.revision+1})}
 }
}
test('both new worlds isolate leases, saves and revision races through the RPC adapter',async()=>{
 const db=database(),a=member(gang,0),b=member(hye,0),duplicate=member(gang,0,'22222222-2222-4222-8222-222222222222')
 assert.equal(await worldLease(key,a,'claim',db),true)
 assert.equal(await worldLease(key,b,'claim',db),true)
 assert.equal(await worldLease(key,duplicate,'claim',db),false)
 assert.equal(await worldLease(key,duplicate,'renew',db),false)
 const save={version:1,role:0,example:'gang'}
 assert.deepEqual(await worldRow(key,a,0,0,save,db),{revision:1})
 assert.deepEqual(await worldRow(key,b,0,null,null,db),{revision:0,state:null})
 assert.deepEqual(await worldRow(key,a,0,null,null,db),{revision:1,state:save})
 assert.deepEqual(await worldRow(key,a,0,0,save,db),{conflict:true})
 await assert.rejects(worldRow(key,duplicate,0,null,null,db),/unavailable/)
 await worldLease(key,a,'release',db)
 assert.equal(await worldLease(key,duplicate,'claim',db),true)
 assert.deepEqual(await worldRow(key,duplicate,0,null,null,db),{revision:1,state:save})
})
test('all seven new-world seats can claim concurrently; invalid seats never call storage',async()=>{
 const db=database()
 const seats=[...Array.from({length:4},(_,i)=>member(gang,i)),...Array.from({length:3},(_,i)=>member(hye,i))]
 assert.deepEqual(await Promise.all(seats.map(m=>worldLease(key,m,'claim',db))),Array(7).fill(true))
 await assert.rejects(worldLease(key,member(gang,4),'claim',()=>assert.fail('sent invalid request')),/identity/)
 await assert.rejects(worldLease(key,member(hye,3),'claim',()=>assert.fail('sent invalid request')),/identity/)
 await assert.rejects(worldLease(key,member('kkuik',0),'claim',()=>assert.fail('legacy altered')),/identity/)
})