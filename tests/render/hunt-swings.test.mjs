import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture,maximum,position,region,seed,slot,strike} from '../support/shared-hunt-fixture.mjs'
test('a swing that landed lowers the bar at once, and fast swings reach the server in order without one being lost',async()=>{
 const x=fixture(),p=await x.open(0);await p.sync.refresh()
 let won=0
 for(let i=1;i<=4;i++){
  assert.equal(p.sync.can(region,seed,slot,maximum),true)
  assert.equal(p.sync.hit(region,seed,slot,maximum,position(),3,()=>won++),true)
  assert.equal(p.sync.entry(region,seed,slot,maximum).hp,maximum-3*i)
 }
 assert.equal(p.sync.can(region,seed,slot,maximum),false,'nobody strikes what is already beaten on this screen')
 for(let i=0;i<100&&!won;i++)await new Promise(r=>setTimeout(r,10))
 assert.equal(won,1);assert.equal(x.calls.filter(([,op])=>op==='attack').length,4)
 assert.equal(p.sync.entry(region,seed,slot,maximum).hp,0);assert.equal(p.profile.state.home.miles,157)
})
test('a blow the server never confirms gives the bar back',async()=>{
 const x=fixture(),p=await x.open(0);await p.sync.refresh();x.offline(true);x.loseAttack(0)
 p.sync.hit(region,seed,slot,maximum,position(),3);assert.equal(p.sync.entry(region,seed,slot,maximum).hp,9)
 await new Promise(r=>setTimeout(r,40));x.offline(false);await p.sync.refresh()
 // The fixture did apply it, so the next read shows the truth: struck once, never twice.
 assert.equal(p.sync.entry(region,seed,slot,maximum).hp,9);assert.equal(x.calls.filter(([,op])=>op==='attack').length,1)
})
test('what the server put in the bag is told once, with its amount',async()=>{
 const x=fixture(),p=await x.open(0),got=[];p.sync.earned=g=>got.push(g);await p.sync.refresh()
 for(let i=0;i<4;i++)await strike(p.sync)
 await p.sync.refresh();assert.deepEqual(got,[{miles:27,gear:[1,0,0]}])
})
test('the reward is told with the answer to the last blow, names its monster, and does not wait for the bag',async()=>{
 const x=fixture(),p=await x.open(0),got=[];await p.sync.refresh()
 p.sync.earned=(g,from)=>got.push([g.miles,from,x.calls.filter(([,op])=>op==='redeem').length])
 for(let i=0;i<4;i++)await strike(p.sync)
 assert.deepEqual(got,[[27,[region+'/'+slot],0]]);assert.equal(p.profile.state.home.miles,157)
})
test('a reward earned by a friend\'s last blow is told at the next read, also to the one who struck first',async()=>{
 const x=fixture(),a=await x.open(0),b=await x.open(1),got=[];await a.sync.refresh();await b.sync.refresh()
 a.sync.earned=(g,from)=>got.push([g.miles,from.length]);await strike(a.sync);await b.sync.refresh()
 for(let i=0;i<3;i++)await strike(b.sync)
 assert.deepEqual(got,[]);await a.sync.refresh();await a.sync.refresh();assert.deepEqual(got,[[27,1]]);assert.equal(a.profile.state.home.miles,157)
})
test('a refused payment locks nothing: it is asked for again, paid once and told once',async()=>{
 const x=fixture(),p=await x.open(0),got=[];p.sync.earned=g=>got.push(g.miles);await p.sync.refresh();x.refuseRedeem(2)
 for(let i=0;i<4;i++)await strike(p.sync)
 assert.deepEqual(got,[27]);assert.equal(p.profile.locked(),false);assert.equal(p.profile.state.home.miles,130)
 await p.sync.refresh();await p.sync.refresh();assert.equal(p.profile.state.home.miles,157);assert.deepEqual(got,[27])
})
test('a server whose clock runs a little behind still counts',async()=>{
 const x=fixture(),p=await x.open(0),got=[];p.sync.earned=g=>got.push(g.miles);await p.sync.refresh();x.lagging(20)
 for(let i=0;i<4;i++)await strike(p.sync)
 assert.deepEqual(got,[27]);assert.equal(p.profile.locked(),false);assert.equal(p.profile.state.home.miles,157)
})
