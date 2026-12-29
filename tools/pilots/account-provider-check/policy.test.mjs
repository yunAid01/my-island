import test from 'node:test'
import assert from 'node:assert/strict'
import {observation,validateSet,requireOffline,approvedActor} from './policy.mjs'
import {denial} from './wire.mjs'

const now=1800000000000
const obs={project:'mlmbhuvndgqysjeqlehm',privateOnly:true,isolated:true,free:true,hobby:true,observed:now-30000,
 reset:now+86400000,remaining:300000,forecast:100000,delayed:5000}
test('fresh budget reserves forecast, delay, 40 and 100k through the deadline',()=>{
 assert.equal(observation(obs,now).available,195000)
 for(const change of [{project:'unknown'},{observed:now+1},{observed:now-600001},{reset:now+1000},{delayed:null},
  {forecast:-1},{forecast:undefined},{remaining:205039},{remaining:2000001},{privateOnly:false},{isolated:false},
  {free:false},{hobby:false},{url:'extra'}])assert.throws(()=>observation({...obs,...change},now))
 assert.equal(observation({...obs,remaining:205040},now).available,100040)
})
test('no hosted or pre-proven mode',()=>{
 requireOffline({})
 for(const name of ['VERCEL','VERCEL_ENV','ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN',
  'ISLAND_ACCOUNT_QUOTA_PROVIDER_VERIFIED','ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT','NODE_DEBUG','NODE_TLS_REJECT_UNAUTHORIZED'])
  assert.throws(()=>requireOffline({[name]:'1'}))
})
test('only one exact estate set and three canonical identities',()=>{
 const run='0123456789',accounts=Array.from({length:9},(_,i)=>({id:'00000000-0000-4000-8000-00000000000'+i,
  login:'fixture_'+run+'_'+i,password:'a'.repeat(47)+i}))
 const m={run,accounts,stageRef:obs.project,worlds:{dkrc:[0,1,2,3,4],janghowon:[0,1,5,6],healing:[0,1,7,8],boksul:[0,1]}}
 validateSet(m)
 assert.deepEqual(approvedActor(m,2).index,5)
 assert.throws(()=>approvedActor(m,3))
 for(const change of [{run:'0123456788'},{stageRef:'other'},{accounts:accounts.slice(0,3)},
  {accounts:accounts.map((a,i)=>i===0?{...a,id:accounts[1].id}:a)},{worlds:{...m.worlds,dkrc:[1,0,2,3,4]}}])
  assert.throws(()=>validateSet({...m,...change}))
})
test('denials require explicit provider evidence, never transport failure or generic auth',()=>{
 for(const reason of ['timeout','invalid JWT','Unauthorized','TLS failure','500','unexpected'])
  assert.equal(denial('public',{reason}),false)
 assert.ok(denial('public',{reason:'Only private channels are allowed'}))
 assert.ok(denial('public',{code:'PrivateOnly'}))
 assert.ok(denial('rls',{reason:'You do not have permissions to read from this Channel topic: probe'}))
 assert.ok(denial('expired',{reason:'Token has expired'}))
 assert.equal(denial('expired',{reason:'invalid JWT'}),false)
 assert.equal(denial('rls',{reason:'Token has expired'}),false)
})
