import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {privateAlbums} from '../tools/pilots/content-save/private-albums.mjs'
import {initialAccountProfile,splitAccountProfile} from '../server/account-profile-fields.js'
import {accountProfileHandler} from '../server/account-profile-http.js'
import {purchaseBench} from '../tools/pilots/content-save/bench-command.mjs'

const m={accountId:'fixture-a',worldId:'west',role:2,nonce:'session-a'}
const memberB={...m,accountId:'fixture-b',nonce:'session-b'}
const other={...m,worldId:'east',nonce:'session-c'}
const identities=[m,memberB,other]
const read=async(_,p)=>({identity:identities.find(a=>a.nonce===p.p_nonce)})
const raw='data:image/jpeg;base64,/9j/2Q=='
const photo=()=>({id:randomUUID(),image:raw,zone:'home',takenAt:1,note:'기록',exhibited:false})
const fixture=()=>mkdtempSync(join(tmpdir(),'island-fixture-'))
const load={op:'load'}
test('private album persists across restart and two writers cannot overwrite one another',async()=>{
 const dir=fixture(),api=privateAlbums(dir,read)
 const photos=Array.from({length:12},photo)
 const album={photos,homeFrame:photos[0].id}
 const write={op:'save',revision:0,album}
 const results=await Promise.all([api(m,write),privateAlbums(dir,read)(m,write)])
 assert.deepEqual(results.map(x=>x.status).sort(),[200,409])
 assert.equal((await api(m,write)).status,409)
 assert.deepEqual((await privateAlbums(dir,read)(m,load)).data.album,album)
 for(const id of [memberB,other])assert.equal((await api(id,load)).data.album.photos.length,0)
 for(const change of [{worldId:'east'},{accountId:'fixture-b'},{nonce:'expired'},{role:0}])
  assert.equal((await api({...m,...change},load)).status,403)
 for(const change of [{owner:'b'},{album:{...album,photos:[...photos,photo()]}},{album:{...album,homeFrame:'other'}},{album:{...album,photos:[]}}])
  assert.equal((await api(m,{...write,revision:1,...change})).status,400)
 assert.deepEqual((await api(m,load)).data.album,album)
})
test('authenticated preview profile command debits once, blocked for production and read-only preview',async()=>{
 const {assets,estate}=splitAccountProfile(initialAccountProfile(0),0)
 const row={identity:m,assets:{revision:3,state:assets},estate:{revision:2,state:estate}}
 let writes=0
 const rpc=async(op,p)=>{
  assert.equal(p.p_nonce,m.nonce)
  if(op==='read')return structuredClone(row)
  if(row.assets.revision!==p.p_asset_rev||row.estate.revision!==p.p_estate_rev)return {conflict:true}
  writes++;row.assets.state=p.p_assets;row.estate.state=p.p_estate
  return {assetsRevision:++row.assets.revision,estateRevision:++row.estate.revision}
 }
 const call=(body,env={},purchase=purchaseBench)=>accountProfileHandler({env:()=>({VERCEL_ENV:'preview',...env}),config:()=>({}),verify:()=>m,rpc:()=>rpc,purchase})(
  {method:'POST',headers:{'content-type':'application/json'},body},{status(status){return {end:s=>({status,data:s&&JSON.parse(s)})}}})
 const cmd={op:'buy-bench',revision:3,estateRevision:2}
 assert.equal((await call(cmd,{VERCEL_ENV:'production'})).status,503)
 assert.equal((await call(cmd,{ISLAND_ACCOUNT_SCENE_PREVIEW:'1'})).status,403)
 assert.equal((await call(cmd,{},null)).status,400)
 assert.equal((await call({...cmd,price:0})).status,400)
 const previous=await call({op:'load-existing'})
 assert.equal(previous.data.estateRevision,2)
 const results=await Promise.all([call(cmd),call(cmd)])
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
 const next=await call({op:'load-existing'})
 assert.equal(next.data.state.home.miles,105)
 assert.deepEqual(next.data.state.home.decor,[['bench']])
 assert.equal(writes,1)
})
