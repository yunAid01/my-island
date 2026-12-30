import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {worlds,membership} from '../tools/pilots/account-admission/catalog.mjs'
import {issueSyntheticSession,verifySyntheticSession} from '../tools/pilots/account-admission/session.mjs'
import {syntheticPresence,presenceLeaseMs,presencePoseMs,syntheticPoseTraffic} from '../tools/pilots/account-admission/presence.mjs'
import {readPublicBody} from '../tools/pilots/account-admission/public-pose.mjs'
import {isRole,readPose} from '../src/world/talk/pair.ts'
import {validWorldSeat,verifyWorldSession} from '../server/world-membership.js'
import {verifyProfile} from '../server/profile-token.js'
import {cityEntry} from '../src/world/city/city.ts'
const pose=(x=2)=>({zone:'home',seed:0,x,y:0,z:4,yaw:0,wave:false,action:'',age:0})
function fixture(){
 const signing=randomBytes(32)
 let now=10000
 const room=syntheticPresence({verify:header=>verifySyntheticSession(signing,header,now)},{clock:()=>now})
 const session=(world,id)=>'Bearer '+issueSyntheticSession(signing,membership(world,id),now)
 return {room,session,advance:delta=>now+=delta,signing}
}
test('five-seat DKRC and four/four/two fixtures isolate all roles; sixth seat cannot claim',()=>{
 const {room,session,signing}=fixture(),headers={}
 let n=0
 for(const [id,w] of Object.entries(worlds)){
  headers[id]=w.members.map(account=>session(id,account))
  for(const [role,h] of headers[id].entries()){
   assert.deepEqual(room.claim(h),{worldId:id,role,capacity:w.members.length,generation:1,until:55000})
   assert.ok(room.publish(h,{serial:1,body:pose(++n)}))
  }
 }
 assert.equal(n,15)
 for(const list of Object.values(headers)){
  for(const [seat,h] of list.entries()){
   const view=room.snapshot(h)
   assert.deepEqual(view.peers.map(q=>q.role),list.map((_,i)=>i).filter(i=>i!==seat))
   assert.ok(view.peers.every(p=>!Object.hasOwn(p,'accountId')&&!Object.hasOwn(p,'nonce')))
  }
 }
 assert.equal(room.claim(session('dkrc','jinju')),null)
 assert.equal(room.claim(session('dkrc','seoyeon')),null)
 assert.equal(issueSyntheticSession(signing,{worldId:'dkrc',accountId:'seoyeon',role:5},10000),null)
 assert.ok(room.snapshot(headers.dkrc[4]).peers.some(peer=>peer.role===0))
 assert.equal(room.snapshot(headers.boksul[0]).peers.length,1)
 // Hypothetical 15 simultaneous memberships, not a real hosted capacity result.
 assert.equal(syntheticPoseTraffic([5,4,4,2]),122)
 assert.equal(syntheticPoseTraffic([6,4,4,2]),null)
})
test('scope, role and identity come from signed admission; forged and stale messages fail',()=>{
 const {room,session,advance}=fixture(),first=session('dkrc','seoyeon'),view=session('dkrc','jiwon')
 assert.equal(room.publish(first,{serial:1,body:pose()}),false)
 assert.ok(room.claim(first));assert.ok(room.claim(view))
 assert.equal(room.publish(first,{serial:1,body:{...pose(),role:0}}),false)
 assert.equal(room.publish(first,{serial:1,body:pose(),worldId:'boksul'}),false)
 assert.ok(room.publish(first,{serial:1,body:pose(4)}))
 assert.equal(room.publish(first,{serial:1,body:pose(99)}),false)
 assert.equal(room.publish(first,{serial:2,body:{...pose(),x:Infinity}}),false)
 assert.equal(room.publish(first,{serial:2,body:pose(5)}),false)
 advance(500)
 assert.ok(room.publish(first,{serial:2,body:pose(5)}))
 const forged=first.split('.'),data=JSON.parse(Buffer.from(forged[1],'base64url'))
 data.worldId='boksul';forged[1]=Buffer.from(JSON.stringify(data)).toString('base64url')
 assert.equal(room.claim(forged.join('.')),null);assert.equal(room.snapshot(forged.join('.')),null)
 const peek=room.snapshot(view);assert.deepEqual(peek.peers,[{role:4,generation:1,serial:2,body:pose(5)}])
 peek.peers[0].body.x=100
 assert.equal(room.snapshot(view).peers[0].body.x,5)
 advance(presencePoseMs+1)
 assert.deepEqual(room.snapshot(view).peers,[])
})
test('movement has bounded frequency but a new visible action can start promptly',()=>{
 const {room,session,advance}=fixture(),h=session('dkrc','seoyeon'),observer=session('dkrc','taeyoung')
 assert.ok(room.claim(h));assert.ok(room.claim(observer))
 assert.ok(room.publish(h,{serial:1,body:pose()}))
 advance(89)
 const wave={...pose(),wave:true}
 assert.equal(room.publish(h,{serial:2,body:wave}),false)
 advance(1)
 assert.ok(room.publish(h,{serial:2,body:wave}))
 assert.equal(room.snapshot(observer).peers[0].body.wave,true)
 advance(499)
 assert.equal(room.publish(h,{serial:3,body:{...wave,x:3}}),false)
 advance(1)
 assert.ok(room.publish(h,{serial:3,body:{...wave,x:3}}))
})
test('renewal, expiry, lease takeover and generation prevent stale device publication',()=>{
 const {room,session,advance}=fixture(),first=session('dkrc','seoyeon'),other=session('dkrc','seoyeon')
 assert.equal(room.claim(first).generation,1);assert.equal(room.claim(other),null)
 advance(presenceLeaseMs-1);assert.ok(room.renew(first));assert.equal(room.claim(other),null)
 advance(presenceLeaseMs)
 assert.equal(room.renew(first),null);assert.equal(room.claim(other).generation,2)
 assert.equal(room.release(first),false);assert.equal(room.publish(first,{serial:90,body:pose()}),false)
 assert.ok(room.publish(other,{serial:1,body:pose()}))
 assert.ok(room.release(other));assert.equal(room.snapshot(other),null)
 assert.equal(room.claim(first),null);assert.equal(room.claim(other),null)
 const third=session('dkrc','seoyeon');assert.equal(room.claim(third).generation,3)
 advance(15*60*1000)
 assert.equal(room.claim(first),null);assert.equal(room.publish(other,{serial:2,body:pose()}),false)
})
test('public movement and action values reuse strict validators but private/paired identity fields fail closed',()=>{
 const samples=[pose(),{...pose(),wave:true},{...pose(),zone:'travel',city:true,x:cityEntry.x,z:cityEntry.z},
  {...pose(),action:'fish',tool:'rod',fishing:{phase:'wait',seconds:1,distance:3,level:0,net:false}}]
 for(const p of samples)assert.deepEqual(readPublicBody(p),p)
 for(const field of ['role','session','worldId','accountId','decor','yard','garden','plot','homeTank','petOutfits','companionLooks','hammerTarget','trip','table','carpool','fair']){
  assert.equal(readPublicBody({...pose(),[field]:0}),null,field)
 }
 assert.equal(readPublicBody({...pose(),seed:1}),null)
 assert.equal(readPublicBody({...pose(),action:'not-a-motion'}),null)
 assert.equal(readPublicBody({...pose(),action:'fish',tool:'rod',fishing:{phase:'wait',seconds:1,distance:3,level:0,net:false,secret:'no'}}),null)
})
test('legacy four-role authentication/pose remain untouched; synthetic module refuses production',()=>{
 const {session}=fixture(),fifth=session('dkrc','seoyeon')
 assert.equal(isRole(4),false);assert.equal(readPose({...pose(),role:4},0),null)
 assert.equal(validWorldSeat('gang-park-park-min',4),false)
 assert.equal(verifyWorldSession(fifth,'00'.repeat(32),'test'),null)
 assert.equal(verifyProfile(fifth,'00'.repeat(32)),null)
 const previous=process.env.VERCEL_ENV
 try{process.env.VERCEL_ENV='production';assert.throws(()=>syntheticPresence({verify:()=>null}),/Local-only/)}
 finally{if(previous===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=previous}
})
