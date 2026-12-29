import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {lifeService} from '../tools/pilots/content-save/life-service.mjs'
import {fixtureStore} from '../tools/pilots/content-save/fixture-store.mjs'
import {houseDuration} from '../src/world/construction/catalog.ts'
import {onPlot} from '../src/world/build/plots.ts'
import {toWorld} from '../src/world/homestead/isle-frame.ts'

const a={accountId:'a',nonce:'first',worldId:'west',role:0}
const b={...a,nonce:'other',accountId:'b'},east={...a,worldId:'east',nonce:'third'}
function fixture(){
 const root=mkdtempSync(tmpdir()+'/private-life-')
 const members=[a,b,east]
 let time=100
 const connect=()=>{
  const store=fixtureStore(root,members)
  return async(member,action,version)=>{
   const port=lifeService(store,()=>time)
   const cmd=action?{op:'life',revision:version.revision,estateRevision:version.estateRevision,action}:{op:'life-read'}
   return port.run(member,cmd)
  }
 }
 const run=connect(),load=async(member=a)=>(await run(member)).data
 const act=async action=>run(a,action,await load())
 return {run,load,act,connect,advance:ms=>time+=ms}
}
test('durable home life applies one debit across worlds, preserves roles and refuses stale edits',async()=>{
 const {run,act,load,advance,connect}=fixture(),v=await load()
 for(const change of [{role:1},{accountId:'b'},{worldId:'east'},{nonce:'expired'}])
  assert.equal((await run({...a,...change},['upgrade'],v)).status,403)
 for(const action of [['upgrade',1],['grant',100],['upgrade',0],['deposit','unknown'],['plant','forged'],['fund']])
  assert.notEqual((await act(action)).status,200)
 const both=await Promise.all([run(a,['upgrade'],v),connect()(east,['upgrade'],v)])
 assert.deepEqual(both.map(r=>r.status).sort(),[200,409])
 const owner=both[0].status===200?a:east
 const waiting=await load(owner)
 assert.equal(waiting.state.home.wood,1)
 assert.equal(waiting.state.home.miles,70)
 assert.equal((await run(owner,['finish'],waiting)).status,409)
 assert.equal((await run(owner,['upgrade'],waiting)).status,409)
 assert.equal((await load(b)).state.home.miles,130)
 advance(houseDuration[1])
 assert.equal((await run(owner,['finish'],waiting)).status,200)
 assert.equal((await run(owner,['finish'],waiting)).status,409)
 assert.equal((await connect()(owner)).data.state.home.levels[0],1)
 assert.equal((await load(owner===a?east:a)).state.home.levels[0],0)
})
test('garden, decorations, bug and fish survive reconnect without copied items or free rewards',async()=>{
 const {act,connect,load}=fixture()
 for(const action of [['buy','bench'],['place',0],['buy','bloom'],['place',1],['rotate',1],['deposit','귤빛돔'],['donate',22],['plant','seed-1'],['water','seed-1']])
  assert.equal((await act(action)).status,200,JSON.stringify(action))
 const snapshot=(await connect()(a)).data,h=snapshot.state.home
 assert.equal(h.miles,90)
 assert.equal(h.decor.length,2)
 for(const [,x,z] of h.decor){
  const p=toWorld(x,z);assert.ok(onPlot(0,p.x,p.z))
 }
 assert.notDeepEqual(h.decor[0].slice(1,3),h.decor[1].slice(1,3))
 assert.equal(h.decor[1][3],1)
 assert.deepEqual(h.insects.donated,[22])
 assert.equal(snapshot.state.fish['귤빛돔'].count,0)
 assert.deepEqual(snapshot.state.homeTank,['귤빛돔'])
 assert.equal(snapshot.plants.length,1)
 assert.deepEqual((await load(east)).state.homeTank,['귤빛돔'])
 assert.equal((await load(east)).state.home.decor,undefined)
 assert.equal((await load(b)).state.homeTank,undefined)
 for(const action of [['plant','seed-1'],['donate',22],['deposit','귤빛돔'],['water','seed-1']])
  assert.equal((await act(action)).status,409)
 assert.deepEqual(await load(),snapshot)
 for(const action of [['retrieve','귤빛돔'],['bag',0]])assert.equal((await act(action)).status,200)
 const end=await load()
 assert.equal(end.state.fish['귤빛돔'].count,1)
 assert.deepEqual(end.state.home.decor[0],['bench'])
})
test('HTTP refuses non-preview, read-only, oversized, missing session and misplaced ownership fields',async()=>{
 const {accountProfileHandler}=await import('../server/account-profile-http.js')
 const rpc=fixtureStore(fixtureStoreRoot(),[a])
 function call(body,override={},member=a){
  const life=lifeService(rpc)
  const handle=accountProfileHandler({config:()=>({}),verify:()=>member,rpc:()=>rpc,life,env:()=>({VERCEL_ENV:'preview',...override})})
  return handle({method:'POST',headers:{'content-type':'application/json'},body},{status(status){return {end:s=>({status,data:s&&JSON.parse(s)})}}})
 }
 const body={op:'life',action:['upgrade'],revision:1,estateRevision:1}
 assert.equal((await call(body,{VERCEL_ENV:'production'})).status,503)
 assert.equal((await call(body,{ISLAND_ACCOUNT_SCENE_PREVIEW:'1'})).status,403)
 assert.equal((await call(body,{},null)).status,401)
 assert.equal((await call({...body,accountId:'b'})).status,400)
 assert.equal((await call({...body,buffer:'x'.repeat(49153)})).status,413)
 assert.equal((await call({op:'life-read'})).data.state.home.miles,130)
 assert.equal((await call({op:'load-existing'})).data.state.home.miles,130)
})
test('no automatic garden import, corrupt sidecar or future build is never rewritten',async()=>{
 const base=fixtureStore(fixtureStoreRoot(),[a])
 for(const damage of [v=>delete v.estate.privateLife,v=>v.estate.privateLife.garden.worldId='east',
  v=>v.estate.privateLife.garden.inventory.push({...v.estate.privateLife.garden.inventory[0]}),
  v=>v.estate.privateLife.garden.inventory[0].owner='other']){
  const row=await base('read',{p_nonce:a.nonce})
  damage(row)
  const result=await lifeService(async()=>row).run(a,{op:'life-read'})
  assert.equal(result.status,409)
 }
 const row=await base('read',{p_nonce:a.nonce})
 row.estate.state.home.build='__000000';row.estate.state.home.decor=[['bench']]
 const service=lifeService(async()=>row)
 assert.equal((await service.run(a,{op:'life',revision:1,estateRevision:1,action:['place',0]})).status,409)
 assert.equal(row.estate.state.home.build,'__000000')
})
function fixtureStoreRoot(){return mkdtempSync(tmpdir()+'/island-life-test-')}
