import {randomUUID} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {serve} from '../account-handoff/host.mjs'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {startPrivate,localPrivate} from './local-private.mjs'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {fish} from '../../../src/world/fishing/catalog/fishing.ts'
let rpc,host
const f=await passwordFixture(process.argv[2],{peerPilot:true,checkpointPilot:true,realtimePilot:true,quotaPilot:true,serverHintPilot:true,launchPilot:async(db,ids)=>{rpc=await startPrivate(db,ids)}})
try{
 await f.quotaPreset('server');await f.serverHintGate(true)
 const privateLife=localPrivate(f,rpc,mkdtempSync(tmpdir()+'/qa-boundary-'),Date.now)
 host=await serve(f,{privateLife})
 const post=async(path,body,token)=>fetch(host.url+'/api/'+path,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify(body)})
 const login=async i=>{
  const {login:loginId,password}=f.credentials[i]
  const reply=await post('world',{op:'account-login',loginId,password,worldId:'boksul'})
  assert.equal(reply.status,200)
  const {token}=await reply.json()
  return (path,body)=>post(path,body,token)
 }
 const a=await login(0),b=await login(1),load={op:'life-read'},album={op:'load'}
 const view=async c=>(await c('profile',load)).json()
 const snap=await view(a)
 const write={op:'life',revision:snap.revision,estateRevision:snap.estateRevision,action:['buy','bench']}
 for(const fake of [{role:1},{accountId:'other'},{worldId:'east'},{miles:5000}])assert.equal((await a('profile',{...write,...fake})).status,400)
 const results=await Promise.all([a('profile',write),a('profile',write)])
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
 assert.equal((await view(a)).state.home.miles,105)
 assert.equal((await view(b)).state.home.miles,130)
 for(const op of ['deposit','retrieve']){
  const {revision,estateRevision}=await view(a)
  const r=await a('profile',{op:'life',revision,estateRevision,action:[op,fish.at(-1).name]})
  assert.equal(r.status,200)
 }
 const pic='data:image/jpeg;base64,'+execFileSync('convert',['-size','128x128','gradient:navy-cyan','-strip','jpeg:-']).toString('base64')
 const photos=Array.from({length:13},()=>({id:randomUUID(),takenAt:Date.now(),zone:'home',image:pic,note:'',exhibited:false}))
 const save={op:'save',revision:0,album:{photos,homeFrame:photos[0].id}}
 assert.equal((await a('private-photos',save)).status,400)
 photos.pop()
 const writes=await Promise.all([a('private-photos',save),a('private-photos',save)])
 assert.deepEqual(writes.map(r=>r.status).sort(),[200,409])
 assert.equal((await b('private-photos',{...album,accountId:'other'})).status,400)
 assert.equal((await (await b('private-photos',album)).json()).album.photos.length,0)
 assert.equal((await a('world',{op:'account-release'})).status,200)
 assert.notEqual((await a('private-photos',album)).status,200)
 const re=await login(0)
 const loaded=(await (await re('private-photos',album)).json()).album
 assert.ok(loaded.photos.length===12&&loaded.photos.every(p=>p.image===pic)&&loaded.homeFrame===photos[0].id)
 assert.equal((await view(re)).state.fish[fish.at(-1).name].count,1)
 console.log('PASS two signed logins, spoof denial, CAS, expanded fish, release, 12 exact JPEGs and frame reloaded, 13th denied')
}finally{await host?.close();await f.close()}
