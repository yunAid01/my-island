import {test} from 'node:test'
import assert from 'node:assert/strict'
import {FishingChallenge,fishingTargets} from '../src/world/fishing-challenge.ts'
const scan=(c,start=0,end=18)=>Array.from({length:Math.ceil((end-start)*100)},(_,i)=>[start+i/100,c.snapshot(start+i/100)])
const readyAt=(c,start=0)=>{for(let t=start;t<18;t+=.01)if(c.snapshot(t).ready)return t;throw Error('no ready target')}
test('timing course has white oval opportunities and one yellow bonus',()=>{
 assert.equal(fishingTargets.length,4)
 const c=new FishingChallenge(0,false,0)
 let time=0,previous=c.snapshot(0).stamina
 const used=[]
 while(c.snapshot(time).status==='playing'){
  time=readyAt(c,time+.01);const s=c.snapshot(time),r=c.hit(time)
  const after=c.snapshot(time);used.push(s.special)
  assert.equal(after.stamina,Math.max(0,previous-(s.special?2:1)));previous=after.stamina
  assert.ok(['hit','gold','won'].includes(r))
 }
 assert.equal(previous,0);assert.equal(c.snapshot(time).status,'won')
 assert.equal(c.hit(time+.1),'idle');assert.ok(used.filter(Boolean).length<=1)
})
test('misses spend hearts, including repeat hits without leaving a timing spot',()=>{
 const c=new FishingChallenge(0,false,0),t=readyAt(c)
 assert.ok(['hit','gold'].includes(c.hit(t)));assert.equal(c.hit(t),'miss')
 assert.equal(c.hit(t+.001),'miss');assert.equal(c.hit(t+.002),'lost')
 assert.equal(c.snapshot(t+.002).hearts,0);assert.equal(c.hit(t+.003),'idle')
})
test('rare fish moves faster, timing is narrower, stamina is higher; rods help timing',()=>{
 const normal=new FishingChallenge(0,false),rare=new FishingChallenge(0,true),rod=new FishingChallenge(0,true,0,.54)
 assert.ok(rare.snapshot(.5).position>normal.snapshot(.5).position)
 assert.ok(rare.snapshot(0).tolerance<normal.snapshot(0).tolerance)
 assert.ok(rare.snapshot(0).stamina>normal.snapshot(0).stamina)
 assert.ok(rod.snapshot(0).tolerance>rare.snapshot(0).tolerance)
})
test('same seed schedules four distinct reactions with an observable warning and recovery',()=>{
 for(const rare of [false,true])for(const seed of [0,.37,.92]){
  const c=new FishingChallenge(0,rare,seed),d=new FishingChallenge(0,rare,seed)
  const frames=scan(c,0,17.99),kinds=new Set()
  for(const [t,s] of frames){
   assert.deepEqual(s,d.snapshot(t));assert.ok(s.position>=0&&s.position<=1)
   if(s.phase==='react')kinds.add(s.pattern)
   if(s.submerged)assert.equal(s.ready,false)
  }
  assert.equal(kinds.size,4)
  for(const kind of kinds){
   const warn=frames.find(([,s])=>s.pattern===kind&&s.phase==='warning')
   const react=frames.find(([,s])=>s.pattern===kind&&s.phase==='react')
   const recover=frames.find(([,s])=>s.pattern===kind&&s.phase==='recovery')
   assert.ok(warn&&react&&recover);assert.ok(react[0]-warn[0]>=.5);assert.ok(recover[0]>react[0])
  }
 }
})
test('active dive cannot hit, stop really stops, reverse changes direction and burst accelerates',()=>{
 const c=new FishingChallenge(0,false,0),frames=scan(c,0,17.99)
 for(const kind of ['burst','reverse','stop','dive']){
  const r=frames.find(([,s])=>s.pattern===kind&&s.phase==='react');assert.ok(r)
  const [t,s]=r
  if(kind==='dive'){assert.equal(s.submerged,true);assert.equal(c.hit(t),'miss')}
  if(kind==='stop')assert.equal(c.snapshot(t+.1).position,s.position)
  if(kind==='burst')assert.ok(s.motionSpeed>c.speed)
  if(kind==='reverse')assert.equal(s.direction,-c.snapshot(t-.02).direction)
 }
})
test('golden target applies two damage once, then is white',()=>{
 const c=new FishingChallenge(0,false,0)
 const [time,s]=scan(c,0,9).find(([,s])=>s.special&&s.ready)
 assert.equal(c.hit(time),'gold');assert.equal(c.snapshot(time).stamina,s.stamina-2)
 assert.equal(c.snapshot(time).special,false);assert.equal(c.snapshot(time).goldTarget,-1)
})
test('timeout loses even after one hit, cannot award late',()=>{
 const c=new FishingChallenge(0,false),t=readyAt(c)
 assert.ok(['hit','gold'].includes(c.hit(t)));assert.equal(c.snapshot(19).status,'lost');assert.equal(c.hit(19),'idle')
})

test('every deterministic schedule is beatable with accurate timing before timeout',()=>{
 for(const rare of [false,true])for(let seed=0;seed<1;seed+=.05){
  const c=new FishingChallenge(0,rare,seed)
  for(let t=0;t<18&&c.snapshot(t).status==='playing';t+=.016){
   if(c.snapshot(t).ready)c.hit(t)
  }
  assert.equal(c.snapshot(18).status,'won',`${rare}/${seed}`)
  assert.equal(c.snapshot(18).hearts,3)
 }
})
