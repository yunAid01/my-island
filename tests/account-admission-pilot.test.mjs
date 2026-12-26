import test,{before} from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {accounts,catalog,publicCatalog,membership} from '../tools/pilots/account-admission/catalog.mjs'
import {createAdmission,syntheticRegistry} from '../tools/pilots/account-admission/admission.mjs'
import {passwordRecord,passwordMatches} from '../tools/pilots/account-admission/credentials.mjs'
import {memoryRateLimit} from '../tools/pilots/account-admission/rate-limit.mjs'
import {syntheticStorage} from '../tools/pilots/account-admission/storage.mjs'
import {startDemo} from '../tools/pilots/account-admission/demo-server.mjs'
import {verifyWorldSession} from '../server/world-membership.js'
import {verifyProfile} from '../server/profile-token.js'

let fixture
before(async()=>{fixture=await syntheticRegistry()})
const header=reply=>'Bearer '+reply.token
const login=(admission,worldId,accountId,password=fixture.passwords.get(accountId),clientId='synthetic-client')=>
 admission.login({worldId,accountId,password},clientId)
const expansive=()=>memoryRateLimit({accountMax:50,clientMax:100})

test('exact four rosters, fifteen memberships and nine accounts; fifth seat cannot play',()=>{
 assert.deepEqual(catalog().map(w=>[w.label,w.members.map(m=>m.name)]),[
  ['DKRC 월드',['지원','예진','태영','범진','서연']],
  ['장호원 월드',['지원','예진','효선','혜린']],
  ['힐링 월드',['지원','예진','경민','진주']],
  ['복슬 월드',['지원','예진']]
 ])
 assert.equal(Object.keys(accounts).length,9)
 assert.equal(catalog().reduce((n,w)=>n+w.members.length,0),15)
 assert.deepEqual(membership('dkrc','seoyeon'),{worldId:'dkrc',accountId:'seoyeon',role:4,gameReady:false,requiresFiveSeatRuntime:true})
 assert.equal(membership('boksul','hyoseon'),null)
})

test('all 15 permitted world/identity combinations use global personal passwords, never grant live admission',async()=>{
 const a=await createAdmission({records:fixture.records,limiter:expansive()})
 for(const w of catalog())for(const m of w.members){
  const reply=await login(a,w.id,m.id)
  assert.equal(reply.status,200);assert.equal(reply.account.id,m.id);assert.equal(reply.gameReady,false)
  assert.equal(a.verify(header(reply)).accountId,m.id);assert.equal(a.verify(header(reply)).worldId,w.id)
  assert.equal(reply.role,membership(w.id,m.id).role)
  assert.ok(!JSON.stringify(reply).includes(fixture.passwords.get(m.id)))
  assert.equal(verifyWorldSession(header(reply),'00'.repeat(32),'test'),null)
  assert.equal(verifyProfile(header(reply),'00'.repeat(32)),null)
 }
})

test('wrong person, password, nonmembership, unknown world, extra role and malformed credentials fail generically',async()=>{
 const a=await createAdmission({records:fixture.records,limiter:expansive()})
 const wrong=randomBytes(24).toString('base64url')
 const denied=await login(a,'dkrc','jiwon',wrong)
 assert.equal(denied.status,401)
 for(const [w,id,p] of [
  ['dkrc','jiwon',fixture.passwords.get('yejin')],['boksul','hyoseon',fixture.passwords.get('hyoseon')],
  ['unknown','jiwon',fixture.passwords.get('jiwon')],['dkrc','unknown',wrong],['dkrc','jiwon','short']
 ])assert.deepEqual(await login(a,w,id,p),denied)
 assert.deepEqual(await a.login({worldId:'dkrc',accountId:'jiwon',password:fixture.passwords.get('jiwon'),role:4},'synthetic-client'),denied)
 assert.deepEqual(await a.login({worldId:'dkrc',accountId:'jiwon',password:'x'.repeat(129)},'synthetic-client'),denied)
 const p=randomBytes(24).toString('base64url'),first=await passwordRecord(p),second=await passwordRecord(p)
 assert.notDeepEqual(first.salt,second.salt);assert.notDeepEqual(first.hash,second.hash)
 assert.ok(await passwordMatches(p,first));assert.equal(await passwordMatches(wrong,first),false)
})

test('rate limiting follows identity across worlds and clients across identities, with timed recovery',async()=>{
 let now=1000
 const a=await createAdmission({records:fixture.records,clock:()=>now,limiter:memoryRateLimit({accountMax:2,clientMax:3,windowMs:1000})})
 const wrong=randomBytes(24).toString('base64url')
 assert.equal((await login(a,'dkrc','jiwon',wrong,'client-a')).status,401)
 assert.equal((await login(a,'boksul','jiwon',wrong,'client-b')).status,401)
 const blocked=await login(a,'healing','jiwon',undefined,'client-c')
 assert.equal(blocked.status,429);assert.ok(blocked.retryAfter>=1)
 for(const id of ['yejin','taeyoung','beomjin'])assert.equal((await login(a,'dkrc',id,wrong,'one-client')).status,401)
 assert.equal((await login(a,'dkrc','seoyeon',undefined,'one-client')).status,429)
 now+=1001
 assert.equal((await login(a,'dkrc','jiwon',undefined,'client-a')).status,200)
})

test('signed identity controls global assets and each world estate; forged, expired and stale writes fail',async()=>{
 let now=5000
 const a=await createAdmission({records:fixture.records,clock:()=>now,limiter:expansive()})
 const dkrc=header(await login(a,'dkrc','jiwon')),boksul=header(await login(a,'boksul','jiwon')),yejin=header(await login(a,'boksul','yejin'))
 const state=syntheticStorage(a)
 assert.ok(state.write(dkrc,'assets',0,{coins:20,inventory:['synthetic-fish']}))
 assert.deepEqual(state.read(boksul,'assets'),{revision:1,state:{coins:20,inventory:['synthetic-fish']}})
 assert.equal(state.read(yejin,'assets').revision,0)
 assert.equal(state.write(boksul,'assets',0,{coins:99}),null)
 assert.ok(state.write(dkrc,'estate',0,{house:'dkrc-house',field:['crop-a']}))
 assert.deepEqual(state.read(boksul,'estate'),{revision:0,state:{house:null,field:[]}})
 assert.ok(state.write(boksul,'estate',0,{house:'boksul-house',field:['crop-b']}))
 assert.equal(state.read(dkrc,'estate').state.house,'dkrc-house')
 assert.equal(state.read(yejin,'estate').revision,0)
 const parts=dkrc.split('.'),p=JSON.parse(Buffer.from(parts[1],'base64url'))
 p.worldId='boksul';const forged=[parts[0],Buffer.from(JSON.stringify(p)).toString('base64url'),parts[2]].join('.')
 assert.equal(state.read(forged,'assets'),null)
 now+=15*60*1000
 assert.equal(a.verify(dkrc),null);assert.equal(state.write(dkrc,'estate',1,{house:'forged'}),null)
})

test('fixture cannot run in production and local UI HTTP requests never receive game, token or password',async()=>{
 const previous=process.env.VERCEL_ENV
 try{process.env.VERCEL_ENV='production';await assert.rejects(createAdmission({records:fixture.records}),/Local-only/)}
 finally{if(previous===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=previous}
 const {server,url}=await startDemo({records:fixture.records,limiter:expansive()})
 try{
  const page=await fetch(url);assert.equal(page.status,200);assert.equal(page.headers.get('cache-control'),'no-store')
  const html=await page.text();assert.match(html,/choose-world/);assert.match(html,/choose-password.*hidden/);assert.match(html,/autocomplete="username"/);assert.match(html,/type="password"/);assert.match(html,/실제 게임이나 저장 데이터에는 연결하지 않았어요/)
  const roster=await (await fetch(url+'/catalog')).json();assert.deepEqual(roster,publicCatalog());const script=await (await fetch(url+'/admission.js')).text();for(const [id,name] of Object.entries(accounts)){assert.ok(![html,script,JSON.stringify(roster)].some(s=>s.includes(id)||s.includes(name)))};for(const w of roster)assert.deepEqual(Object.keys(w).sort(),['id','label','theme'])
  const res=await fetch(url+'/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({worldId:'dkrc',accountId:'서연',password:fixture.passwords.get('seoyeon')})})
  const body=await res.json();assert.equal(res.status,200);assert.equal(body.gameReady,false);assert.equal(body.role,4)
  assert.equal('token' in body,false);assert.ok(!JSON.stringify(body).includes(fixture.passwords.get('seoyeon')))
  assert.equal((await fetch(url+'/api/game')).status,404)
  assert.equal((await fetch(url+'/private/game.txt')).status,404)
 }finally{await new Promise(resolve=>server.close(resolve))}
})
