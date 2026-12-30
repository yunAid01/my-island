import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {huntCatalog,huntCommand,huntTransaction} from '../server/hunt-preview.js'
import {huntHandler} from '../api/hunt.js'
import {issueProfile} from '../server/profile-token.js'
import {issueVisitor} from '../server/guest-ticket.js'
import {issueWorldSession} from '../server/world-membership.js'
import {monsterCatalog} from '../server/shared-monster-catalog.mjs'
import {ids} from '../src/world/land/terrain.ts'
const key=randomBytes(32).toString('hex')
Object.assign(process.env,{VERCEL_ENV:'preview',ISLAND_HUNT_PREVIEW:'1',ISLAND_SAVE_PREVIEW_KEY:key,ISLAND_SAVE_KEY:randomBytes(32).toString('hex'),ISLAND_PASS:'synthetic-hunt-preview-only',ISLAND_GUEST_PASS:'synthetic-hunt-guest',ISLAND_WORLD_PILOT:'1'})
test('frozen JS-only catalog matches every actual canonical field spawn; unknown or rare slots are forbidden',()=>{
 const expected=ids.slice(1).flatMap(region=>monsterCatalog(region,0).map(({region,slot,hp,x,z,patrol,reach})=>({region,slot,hp,x,z,patrol,reach})))
 assert.deepEqual(huntCatalog,expected)
 const {region,slot}=expected[0],attack={op:'attack',region,slot,generation:0,sequence:1}
 assert.equal(huntCommand(attack),true)
 for(const extra of [{power:99},{player:1},{region:'home'},{slot:99},{sequence:0},{seed:1}])assert.equal(huntCommand({...attack,...extra}),false)
})
test('preview route verifies all signed Kkuik roles, never accepts body-supplied roles or other-world sessions',async()=>{
 const calls=[],handler=huntHandler(async(_key,role,body)=>{calls.push(role);return {status:huntCommand(body)?200:400,data:{ok:true}}})
 const request=async(token,body={op:'read'},extra={})=>{
  const res={status(code){this.code=code;return this},end(body){this.body=body;return this},setHeader(){}}
  await handler({method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body,...extra},res);return res.code
 }
 for(const role of [0,1,2,3])assert.equal(await request(role<2?issueProfile(String(role)):issueVisitor(String(role))),200)
 assert.deepEqual(calls,[0,1,2,3])
 assert.equal(await request('forged'),401)
 assert.equal(await request(issueWorldSession(key,'preview','gang-park-park-min',0)),403)
 assert.equal(await request(issueProfile('0'),{op:'read',player:3}),400)
 assert.equal(await request(issueProfile('0'),{op:'read',padding:'x'.repeat(3000)}),413)
 process.env.ISLAND_HUNT_PREVIEW='0';assert.equal(await request(issueProfile('0')),503)
 process.env.ISLAND_HUNT_PREVIEW='1';process.env.VERCEL_ENV='production';assert.equal(await request('anything'),503)
 assert.equal((await huntTransaction(key,0,{op:'read'},()=>{throw Error('must not call storage')})).status,503)
 process.env.VERCEL_ENV='preview'
})
