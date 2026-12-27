// Explicit operator run only; no credentials in command line, output or logs.
import assert from 'node:assert/strict'
import {readFile,stat} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {stageRef,stageOrigin} from './fixture.mjs'
export async function smoke(manifest,request,ready){
 assert.equal(manifest.stageRef,stageRef)
 assert.equal(manifest.accounts.length,9)
 assert.equal((await ready()).provisioned,true)
 assert.equal((await ready()).gameReady,false)
 const live=new Set()
 const call=(path,body,token)=>request(path,body,token)
 const expect=(r,status)=>{assert.equal(r.status,status,'unexpected HTTP status');return r.data}
 const login=async(i,world,status=200)=>{
  const a=manifest.accounts[i]
  const r=expect(await call('/api/world',{op:'account-login',worldId:world,loginId:a.login,password:a.password}),status)
  if(status===200){assert.ok(typeof r.token==='string'&&r.token.startsWith('aw1.'));live.add(r.token);assert.equal(r.worldId,world);assert.equal(r.gameReady,false)}
  return r
 }
 const release=async s=>{expect(await call('/api/world',{op:'account-release'},s.token),200);live.delete(s.token)}
 const load=async(s)=>expect(await call('/api/profile',{op:'load'},s.token),200)
 const save=async(s,revision,state,status=200)=>expect(await call('/api/profile',{op:'save',revision,state},s.token),status)
 try{
  const status=expect(await call('/api/world'),200)
  assert.equal(status.accounts?.gameReady,false);assert.equal(status.accounts.worlds.length,4)
  await login(4,'boksul',401)
  // Five simultaneous valid seats; one physical account can't enter two worlds.
  const players=await Promise.all([0,1,2,3,4].map(i=>login(i,'dkrc')))
  assert.deepEqual(players.map(p=>p.role),[0,1,2,3,4])
  await login(0,'boksul',409)
  const fifth=players[4],first=players[0]
  expect(await call('/api/world',{op:'account-renew'},fifth.token),200)
  const original=await load(fifth),forged=structuredClone(original.state)
  forged.home.miles+=1;forged.home.plots[0]={crop:1,watered:44,dug:true}
  await save(fifth,original.revision,forged,403)
  assert.deepEqual(await load(fifth),original)
  const state=structuredClone(original.state);state.wardrobe.wearing=1;state.looks[0]=1
  const saved=await save(fifth,original.revision,state)
  assert.equal(saved.revision,original.revision+1)
  assert.equal((await save(fifth,original.revision,state)).revision,saved.revision)
  const stale=structuredClone(state);stale.looks[0]=2
  await save(fifth,original.revision,stale,409)
  const fourth=await load(players[3]);assert.equal(fourth.state.wardrobe.wearing,0)
  const base=await load(first),other=structuredClone(base.state)
  other.wardrobe.wearing=1;other.looks[0]=2
  await save(first,base.revision,other)
  await release(first)
  expect(await call('/api/profile',{op:'load'},first.token),401)
  const world2=await login(0,'boksul'),next=await load(world2)
  assert.equal(next.state.home.miles,base.state.home.miles);assert.equal(next.state.wardrobe.wearing,1);assert.equal(next.state.looks[0],0)
  await release(world2)
  const back=await login(0,'dkrc'),returned=await load(back)
  assert.equal(returned.state.looks[0],2);assert.equal(returned.state.wardrobe.wearing,1)
  await release(back)
  for(const s of players.slice(1))await release(s)
 }finally{
  await Promise.all([...live].map(token=>call('/api/world',{op:'account-release'},token).catch(()=>{})))
 }
 return 'PASS synthetic 5 seats, account membership, lease exclusivity/renew/release, cosmetic-only profile CAS/replay/stale, arbitrary rewards rejected, separate estates and global assets'
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{
  const file=process.argv[2],preview=new URL(process.env.ISLAND_STAGE_PREVIEW_ORIGIN)
  const supplied=process.env.ISLAND_STAGE_SERVICE_KEY
  if(process.env.VERCEL_ENV==='production'||process.env.ISLAND_STAGE_PROJECT_REF!==stageRef||
   process.env.ISLAND_STAGE_SMOKE_APPROVED!=='1'||!/^sb_secret_[\w-]{24,200}$/.test(supplied??'')||
   preview.protocol!=='https:'||!/^my-island-[a-z0-9-]+\.vercel\.app$/.test(preview.hostname)||
   preview.hostname==='my-island-zeta.vercel.app'||preview.origin!==process.env.ISLAND_STAGE_PREVIEW_ORIGIN||
   preview.username||preview.password||preview.port||!file||(await stat(file)).mode&0o077)throw Error('unsafe operator config')
  const fixture=JSON.parse(await readFile(file,'utf8'))
  const transport=async(url,options)=>fetch(url,{...options,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(4000)})
  const request=async(path,body,token)=>{
   const r=await transport(preview.origin+path,{method:body?'POST':'GET',headers:{accept:'application/json',...(body?{'Content-Type':'application/json'}:{}),...(token?{authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined})
   let data;try{data=await r.json()}catch{}
   return {status:r.status,data}
  }
  const ready=async()=>{
   const r=await transport(stageOrigin+'/rest/v1/rpc/island_account_readiness_draft',{method:'POST',headers:{apikey:supplied,'Content-Type':'application/json'},body:'{}'})
   if(!r.ok)throw Error('staging readiness failed')
   return r.json()
  }
  console.log(await smoke(fixture,request,ready))
 }catch{console.error('FAIL staging smoke (redacted). Inspect status locally; do not print credentials or tokens.');process.exitCode=1}
}
