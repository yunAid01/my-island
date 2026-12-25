import test from 'node:test'
import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import {worldTopic,realtimeTicket} from '../server/world-realtime.js'
const key='mock-only-signing-secret-32-characters',member={world:'gang-park-park-min',role:3,session:'11111111-1111-4111-8111-111111111111'}
test('new realtime credential is short-lived, signed, world/seat specific and never privileged',()=>{
 const now=1760000000000
 const t=realtimeTicket(key,'preview',member,now),[head,body,signature]=t.token.split('.')
 assert.equal(signature,createHmac('sha256',key).update(head+'.'+body).digest('base64url'))
 const p=JSON.parse(Buffer.from(body,'base64url'))
 assert.deepEqual(p,{role:'authenticated',aud:'authenticated',sub:member.session,iat:now/1000,exp:now/1000+30,world_env:'preview',world_id:member.world,world_seat:3})
 assert.equal(t.topic,'island-world:preview:gang-park-park-min')
 assert.equal(t.expires-now,30000)
 assert.notEqual(worldTopic('production',member.world),t.topic)
 assert.notEqual(worldTopic('preview','hyoseon-hyerin'),t.topic)
 assert.equal(worldTopic('preview','kkuik'),null)
 assert.equal(realtimeTicket(key,'preview',{...member,world:'hyoseon-hyerin'},now),null)
 assert.equal(realtimeTicket('', 'preview',member,now),null)
})