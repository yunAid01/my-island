import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {huntOverlay} from '../../src/render/monsters/hunt-overlay.ts'
import {wildHealth} from '../../src/render/wildlife/wild-health.ts'
import {fixture,maximum,position,region,seed,slot,strike} from '../support/shared-hunt-fixture.mjs'
test('공동 사냥에서 본인이 성공시킨 마지막 일격만 도감에 기록한다',async()=>{
 const x=fixture(),players=await Promise.all([0,1].map(x.open)),marks=[]
 for(let i=0;i<4;i++){
  const role=i%2,p=players[role].sync
  await p.refresh()
  assert.ok(await p.attack(region,seed,slot,maximum,position(),()=>marks.push(role)))
 }
 await players[0].sync.refresh()
 assert.deepEqual(marks,[1])
})
test('four authenticated account clients observe shared HP, private pending/CAS credit and respawn without local optimistic inventory',async()=>{
 const x=fixture(),players=await Promise.all([0,1,2,3].map(x.open))
 await Promise.all(players.map(p=>p.sync.refresh()))
 for(let role=0;role<4;role++){
  assert.ok(await strike(players[role].sync));await Promise.all(players.map(p=>p.sync.refresh()))
  for(const player of players)assert.equal(player.sync.entry(region,seed,slot,maximum).hp,maximum-3*(role+1))
 }
 for(const {profile} of players){assert.equal(profile.state.home.miles,157);assert.equal(profile.state.home.gear[0],1);assert.equal(profile.locked(),false)}
 assert.ok(x.pending.every(p=>!p.some(Boolean)))
 await Promise.all(players.map(p=>p.sync.refresh()));assert.ok(players.every(p=>p.profile.state.home.miles===157))
 assert.equal(players[0].sync.can(region,seed,slot,maximum),false)
 x.advance(50000);x.respawn();await players[0].sync.refresh()
 assert.equal(players[0].sync.entry(region,seed,slot,maximum).generation,1);assert.equal(players[0].sync.entry(region,seed,slot,maximum).hp,maximum)
})
test('lost attack reply reconciles through read without repeated damage; stale/offline state fails closed',async()=>{
 const x=fixture(),p=await x.open(0)
 await p.sync.refresh();x.loseAttack(0)
 assert.equal(await strike(p.sync),false);assert.equal(p.profile.locked(),false);assert.equal(p.profile.state.home.miles,130)
 assert.equal(p.sync.can(region,seed,slot,maximum),false)
 await p.sync.refresh();assert.equal(p.sync.entry(region,seed,slot,maximum).hp,9)
 assert.equal(x.calls.filter(([,op])=>op==='attack').length,1)
 x.offline(true);x.advance(13000);await p.sync.refresh()
 assert.equal(p.sync.can(region,seed,slot,maximum),false);assert.equal(await strike(p.sync),false)
 assert.equal(x.calls.filter(([,op])=>op==='attack').length,1)
})
test('lost redemption locks stale profile; fresh reconnect reads exactly one persisted award',async()=>{
 const x=fixture(),p=await x.open(0);await p.sync.refresh()
 for(let i=0;i<3;i++)assert.ok(await strike(p.sync))
 x.loseRedeem(0);assert.ok(await strike(p.sync));assert.equal(p.profile.locked(),true)
 assert.equal(x.records[0].state.home.miles,157);assert.equal(p.profile.state.home.miles,130)
 const resumed=await x.open(0);await resumed.sync.refresh()
 assert.equal(resumed.profile.state.home.miles,157);assert.equal(resumed.profile.locked(),false)
 assert.equal(x.calls.filter(([,op])=>op==='redeem').length,1)
})
test('overlay follows server damage, death and reappearance',async()=>{
 const x=fixture(),p=await x.open(0),model=new Group(),h=wildHealth(model,false,maximum)
 const point=position();model.position.set(point.x,0,point.z)
 const overlay=huntOverlay(p.sync)
 assert.equal(overlay(region,seed,slot,model,h),false);assert.equal(model.visible,false)
 await p.sync.refresh();assert.equal(overlay(region,seed,slot,model,h),true);assert.equal(model.visible,true)
 await strike(p.sync)
 overlay(region,seed,slot,model,h);assert.equal(h.hp,9)
 for(let i=0;i<3;i++)await strike(p.sync)
 overlay(region,seed,slot,model,h);assert.equal(h.hp,0);assert.equal(model.visible,false)
 x.advance(50000);x.respawn();await p.sync.refresh()
 overlay(region,seed,slot,model,h);assert.equal(h.hp,maximum);assert.equal(model.visible,true)
})

test('two clients racing a final hit receive only one accepted result and no spectator duplicate receipt',async()=>{
 const x=fixture(),players=await Promise.all([0,1,2,3].map(x.open))
 await Promise.all(players.map(p=>p.sync.refresh()))
 for(let i=0;i<3;i++)await strike(players[0].sync)
 await Promise.all(players.map(p=>p.sync.refresh()))
 const winners=await Promise.all([strike(players[1].sync),strike(players[2].sync)])
 assert.equal(winners.filter(Boolean).length,1)
 await Promise.all(players.map(p=>p.sync.refresh()))
 assert.equal(players[0].profile.state.home.miles,157)
 assert.equal(players[1].profile.state.home.miles+players[2].profile.state.home.miles,287)
 assert.equal(players[3].profile.state.home.miles,130)
 assert.ok(players.every(p=>p.sync.entry(region,seed,slot,maximum).hp===0))
})

test('distant observer reads bounded server result after a peer combat hint',async()=>{
 const x=fixture(),[attacker,observer]=await Promise.all([0,1].map(x.open))
 await Promise.all([attacker.sync.refresh(),observer.sync.refresh()])
 observer.sync.tick(region,true,false);await new Promise(resolve=>setImmediate(resolve))
 x.advance(1000);assert.ok(await strike(attacker.sync))
 const reads=()=>x.calls.filter(([role,op])=>role===1&&op==='read').length,before=reads()
 observer.sync.tick(region,true,false,true)
 assert.equal(observer.sync.entry(region,seed,slot,maximum).hp,maximum)
 for(let i=0;i<20;i++)observer.sync.tick(region,true,false,true)
 assert.equal(reads(),before)
 x.advance(1999);observer.sync.tick(region,true,false,true);assert.equal(reads(),before)
 x.advance(1);observer.sync.tick(region,true,false,true);await new Promise(resolve=>setImmediate(resolve))
 assert.equal(reads(),before+1);assert.equal(observer.sync.entry(region,seed,slot,maximum).hp,maximum-3)
 assert.equal(observer.profile.state.home.miles,130)
})

test('entering an expedition immediately refreshes instead of inheriting the 30-second home poll deadline',async()=>{
 const x=fixture(),p=await x.open(0),reads=()=>x.calls.filter(([role,op])=>role===0&&op==='read').length
 p.sync.tick('home',true,false);await new Promise(resolve=>setImmediate(resolve));assert.equal(reads(),1)
 x.advance(1000);p.sync.tick(region,true,false);await new Promise(resolve=>setImmediate(resolve));assert.equal(reads(),2)
 for(let i=0;i<30;i++)p.sync.tick(region,true,false)
 assert.equal(reads(),2)
})
