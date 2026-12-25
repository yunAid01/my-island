import test from 'node:test'
import assert from 'node:assert/strict'
import {WORLD_SEATS,invitation,invitedSeat,issueWorldSession,verifyWorldSession,leaseDecision,poseTraffic,validWorldSeat,POSE_INTERVAL_MS} from '../server/world-membership.js'
const key='a'.repeat(64),other='b'.repeat(64),now=1760000000000
const gang='gang-park-park-min',hye='hyoseon-hyerin'
const session='11111111-1111-4111-8111-111111111111',another='22222222-2222-4222-8222-222222222222'
test('the three worlds have nine distinct seats and no fifth seat',()=>{
 assert.deepEqual(Object.values(WORLD_SEATS),[2,4,3])
 assert.equal(validWorldSeat(gang,4),false)
 assert.equal(validWorldSeat(hye,3),false)
 assert.equal(validWorldSeat('kkuik',2),false)
 assert.equal(validWorldSeat('__proto__',0),false)
})
test('individual invitations are bound to world, role, environment and secret',()=>{
 const codes=[gang,hye].flatMap(world=>Array.from({length:WORLD_SEATS[world]},(_,role)=>invitation(key,'preview',world,role)))
 assert.equal(new Set(codes).size,7)
 assert.equal(invitedSeat(key,'preview',gang,codes[2]),2)
 assert.equal(invitedSeat(key,'preview',hye,codes[2]),null)
 assert.equal(invitedSeat(key,'production',gang,codes[2]),null)
 assert.equal(invitedSeat(other,'preview',gang,codes[2]),null)
 assert.equal(invitation(key,'preview','kkuik',0),null)
})
test('session cannot substitute world, seat, environment, secret, or expiry',()=>{
 const token=issueWorldSession(key,'preview',gang,3,now,session)
 const read=(value,secret=key,env='preview',time=now)=>verifyWorldSession('Bearer '+value,secret,env,time)
 assert.deepEqual(read(token),{world:gang,role:3,session,expires:now+86400000})
 assert.equal(read(token.replace(gang,hye)),null)
 assert.equal(read(token.replace('.3.','.1.')),null)
 assert.equal(read(token.replace(session,another)),null)
 assert.equal(read(token,other),null)
 assert.equal(read(token,key,'production'),null)
 assert.equal(read(token,key,'preview',now+86400000),null)
 assert.equal(issueWorldSession(key,'preview',hye,3,now,session),null)
})
test('duplicate seat refused until lease expires; renewal scoped to exact session',()=>{
 const req={world:gang,role:0,session},active={...req,until:now+45000}
 assert.equal(leaseDecision(null,req,now),'claim')
 assert.equal(leaseDecision(active,req,now),'renew')
 assert.equal(leaseDecision(active,{...req,session:another},now),'busy')
 assert.equal(leaseDecision(active,{...req,session:another},now+45000),'claim')
 assert.equal(leaseDecision(active,{...req,world:hye},now),'invalid')
})
test('synthetic nine seats: pose fan-out baseline and throttled estimate',()=>{
 assert.ok(poseTraffic([2,4,3],120)>240)
 assert.equal(POSE_INTERVAL_MS,500)
 assert.equal(poseTraffic([2,4,3]),58)
 assert.equal(poseTraffic([0,0,0]),0)
 assert.equal(poseTraffic([5]),null)
})