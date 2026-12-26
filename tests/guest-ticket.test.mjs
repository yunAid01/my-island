import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {createHmac} from 'node:crypto'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {verifyProfile,saveKey} from '../server/profile-token.js'

import {pass,secret,setup,run,login,invite,noSecrets} from './support/guest-admission-fixture.mjs'

test('one guest password works for both guest roles only, with separate owner channels',async t=>{
 setup(t)
 const host=await login(0)
 assert.equal(host.code,200)
 assert.equal(host.data.toString(),'game')
 assert.equal(host.headers['Content-Type'],'text/plain; charset=utf-8')
 assert.equal(fs.readFile.mock.calls[0].arguments[0],process.cwd()+'/private/game.txt')
 const token=host.headers['X-Island-Profile']
 const reply=await invite(token,true)
 assert.equal(reply.code,200)
 const {code}=JSON.parse(reply.data)
 assert.deepEqual(JSON.parse(reply.data),{code})
 assert.ok(code.length>=20)
 assert.ok(![pass,secret,token].some(v=>reply.data.includes(v)))
 noSecrets(reply)
 assert.equal(host.headers['X-Island-Private'],createHmac('sha256',pass).update('pair-v1/production').digest('hex'))
 assert.notEqual(host.headers['X-Island-Private'],host.headers['X-Island-Room'])
 for(const guest of [2,3]){
  const admitted=await login(guest,code)
  assert.equal(admitted.code,200)
  assert.equal(admitted.data.toString(),'game')
  assert.equal(admitted.headers['Content-Type'],'text/plain; charset=utf-8')
  assert.equal(admitted.headers['X-Island-Room'],host.headers['X-Island-Room'])
  for(const key of ['Host','Profile','Private'])assert.equal(admitted.headers['X-Island-'+key],undefined)
  const reads=fs.readFile.mock.calls.length
  for(const bad of [pass,token,'',code+'a',code.slice(0,-1)]){
   const invalid=await login(guest,bad);assert.equal(invalid.code,401);assert.equal(invalid.data,undefined);noSecrets(invalid)
  }
  assert.equal(fs.readFile.mock.calls.length,reads)
 }
 assert.equal(verifyProfile('Bearer '+code,saveKey()),null)
 for(const [handler,op] of [[profile,'load'],[profile,'post'],[garden,'read']]){
  const res={setHeader(){},status(status){this.statusCode=status;return this},end(data){this.data=data}}
  await handler({method:'POST',headers:{authorization:'Bearer '+code,'content-type':'application/json'},body:{op}},res)
  assert.equal(res.statusCode,401)
  assert.equal(res.data,undefined)
 }
 assert.equal((await invite(code)).code,401)
 for(const role of [undefined,0,1,-1,4,'other'])assert.equal((await login(role,code)).code,401)
 for(const role of [undefined,-1])assert.equal((await login(role)).headers['X-Island-Private'],undefined)
 t.mock.timers.tick(2*86400000)
 assert.equal((await login(2,code)).code,200)
 const refreshed=await login(1)
 assert.equal(JSON.parse((await invite(refreshed.headers['X-Island-Profile'])).data).code,code)
 assert.equal((await invite(token)).code,401)
})
test('choose reveals only the matching group, honors the configured password and rejects role mixing',async t=>{
 setup(t)
 const guest=process.env.ISLAND_GUEST_PASS='independent-guest-password'
 for(const [password,group] of [[pass,'owners'],[guest,'guests']]){
  const reply=await login('choose',password)
  assert.equal(reply.code,200)
  assert.deepEqual(JSON.parse(reply.data),{group})
  for(const body of [{password},{pass:password},JSON.stringify({password})]){
   const choice=await run(body,{'x-island-role':'choose','content-type':'application/json'})
   assert.equal(choice.code,200)
   noSecrets(choice)
   assert.deepEqual(JSON.parse(choice.data),{group})
  }
  noSecrets(reply)
 }
 assert.equal(fs.readFile.mock.calls.length,0)
 assert.equal((await login('choose','wrong')).code,401)
 assert.equal((await login(2,guest)).code,200)
 assert.equal((await login(3,guest)).code,200)
 const token=(await login(1)).headers['X-Island-Profile']
 assert.deepEqual(JSON.parse((await invite(token)).data),{code:guest})
 for(const role of [undefined,0,1,-1,'',99])assert.equal((await login(role,guest)).code,401)
 process.env.ISLAND_GUEST_PASS=pass
 assert.equal((await invite(token)).code,503)
 assert.equal((await login(2,pass)).code,401)
 assert.equal((await login('choose',pass)).code,200)
})
test('preview host permission is separate from account access and bound to password and environment',async t=>{
 setup(t,'preview')
 const host=await login(1),token=host.headers['X-Island-Host']
 assert.ok(token)
 assert.equal(host.headers['X-Island-Profile'],undefined)
 assert.equal((await login(-1)).headers['X-Island-Host'],undefined)
 const {code}=JSON.parse((await invite(token)).data)
 assert.equal((await login(3,code)).code,200)
 assert.equal((await login(3,token)).code,401)
 process.env.ISLAND_PASS=pass+'new'
 assert.equal((await invite(token)).code,401)
 assert.equal((await login(3,code)).code,401)
 process.env.ISLAND_PASS=pass
 process.env.VERCEL_ENV='production'
 assert.equal((await invite(token)).code,401)
 assert.equal((await login(3,code)).code,401)
 delete process.env.ISLAND_SAVE_KEY
 assert.equal((await login(1)).headers['X-Island-Host'],undefined)
 assert.equal((await invite(token)).code,503)
 process.env.VERCEL_ENV='preview'
 t.mock.timers.tick(86400000)
 assert.equal((await invite(token)).code,401)
})
test('only authenticated, bounded JSON requests can retrieve the separate password',async t=>{
 setup(t)
 const token=(await login(0)).headers['X-Island-Profile']
 for(const auth of [undefined,'',pass,token+'x'])assert.equal((await invite(auth)).code,401)
 for(const role of [4,-2,'02','owner'])assert.equal((await login(role)).code,401)
 const headers={'content-type':'application/json',authorization:'Bearer '+token}
 for(const body of ['{',null,[],{op:'invite',role:2},{op:'load'}]){
  assert.equal((await run(body,headers)).code,400)
 }
 assert.equal((await run('x'.repeat(2048),headers)).code,413)
 assert.equal(fs.readFile.mock.calls.length,1)
})

test('common farm admission header is preview-only, for signed roles and explicit flags',async t=>{
 setup(t)
 const keys=['VERCEL_ENV','ISLAND_COMMON_FARM_PILOT','ISLAND_FIXED_FARM_PILOT','ISLAND_SAVE_PREVIEW_KEY','ISLAND_GUEST_PASS']
 const saved=Object.fromEntries(keys.map(k=>[k,process.env[k]]))
 t.after(()=>{for(const k of keys){if(saved[k]===undefined)delete process.env[k];else process.env[k]=saved[k]}})
 process.env.ISLAND_COMMON_FARM_PILOT='1';process.env.ISLAND_FIXED_FARM_PILOT='1'
 assert.equal((await login(0)).headers['X-Island-Common-Farm'],undefined)
 process.env.VERCEL_ENV='preview';process.env.ISLAND_SAVE_PREVIEW_KEY='8'.repeat(64)
 assert.equal((await login(0)).headers['X-Island-Common-Farm'],'fixed')
 process.env.ISLAND_GUEST_PASS='synthetic-only-preview-guest'
 for(const role of [2,3])assert.equal((await login(role,process.env.ISLAND_GUEST_PASS)).headers['X-Island-Common-Farm'],'fixed')
 assert.equal((await login(-1)).headers['X-Island-Common-Farm'],undefined)
 assert.equal((await login(0,'wrong-password')).headers['X-Island-Common-Farm'],undefined)
 delete process.env.ISLAND_FIXED_FARM_PILOT
 assert.equal((await login(1)).headers['X-Island-Common-Farm'],'free')
 delete process.env.ISLAND_COMMON_FARM_PILOT
 assert.equal((await login(1)).headers['X-Island-Common-Farm'],undefined)
})
