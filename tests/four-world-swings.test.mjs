import test from 'node:test'
import assert from 'node:assert/strict'
import {huntSync} from '../src/render/monsters/hunt-sync.ts'
import {attack,big,fixture,hp,standing} from './support/four-world-hunt-fixture.mjs'
const read={op:'read'}
test('swings that pile up travel in one request, and no faster than an arm can swing',async()=>{
 const f=fixture(),m=f.member('dkrc',0),many=(sequence,hits)=>({...attack(sequence),hits})
 assert.equal((await f.run(m,read)).data.chain,5)
 assert.equal(hp(await f.run(m,attack(1))).hp,big.hp-1)
 f.advance(440);assert.equal((await f.run(m,many(2,2))).data.error,'cooldown')
 f.advance(440);assert.equal(hp(await f.run(m,many(2,2))).hp,big.hp-3)
 assert.equal((await f.run(m,many(2,2))).data.replayed,true)
 for(const bad of [0,6,1.5,'2'])assert.equal((await f.run(m,many(3,bad))).status,400)
 f.advance(5000);assert.equal(hp(await f.run(m,many(3,5))).hp,big.hp-8)
 for(let i=4,left=big.hp-8;left>0;i++,left-=5){f.advance(5000);assert.equal(hp(await f.run(m,many(i,5))).hp,Math.max(0,left-5))}
 const {pending}=(await f.run(m,read)).data
 assert.ok(pending[0]>=39&&pending[0]<=71,'paid once, not per swing')
})
test('tapping fast over an uneven connection: every swing on the screen counts',async()=>{
 const f=fixture(),m=f.member('dkrc',0),wait=ms=>new Promise(r=>setTimeout(r,ms))
 const profile={state:{home:{miles:2000,gear:[0,0,0]}},ready:()=>true,locked:()=>false,transactHome:async(_s,go)=>{await wait(9);await go()},externalFarm:async go=>go()}
 let trip=0
 const sync=huntSync(profile,async c=>{await wait(4+7*(trip++%5));const r=await f.run(m,c);await wait(5);return r.status===200?r.data:r.data?.error==='cooldown'?'wait':undefined},()=>{},f.now)
 await sync.refresh()
 const {x,z}=standing(big)
 for(let i=0;i<11;i++){assert.equal(sync.hit('lava',0,big.slot,big.hp,{x,z,yaw:0},1),true,'swing '+i);assert.equal(sync.entry('lava',0,big.slot,big.hp).hp,big.hp-1-i);f.advance(440);await wait(12)}
 for(let i=0;i<60&&hp(await f.run(m,read)).hp>big.hp-11;i++){f.advance(100);await wait(20)}
 assert.equal(hp(await f.run(m,read)).hp,big.hp-11)
})
