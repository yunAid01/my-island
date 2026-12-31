import {test} from 'node:test'
import assert from 'node:assert/strict'
import {FishingChallenge,fishingTargets,wildness} from '../../../../src/world/fishing/encounter/fishing-challenge.ts'
const scan=(c,start=0,end=18)=>Array.from({length:Math.ceil((end-start)*100)},(_,i)=>[start+i/100,c.snapshot(start+i/100)])
const readyAt=(c,start=0)=>{for(let t=start;t<18;t+=.01)if(c.snapshot(t).ready)return t;throw Error('no ready target')}
test('timing course has white oval opportunities and random yellow bonuses',()=>{
 assert.equal(fishingTargets.length,18)
 const c=new FishingChallenge(0,false,0)
 let time=0,previous=c.snapshot(0).stamina
  while(c.snapshot(time).status==='playing'){
  time=readyAt(c,time+.01);const s=c.snapshot(time),r=c.hit(time)
  const after=c.snapshot(time)
  assert.equal(after.stamina,Math.max(0,previous-1-Number(s.special)-Number(s.perfect)));previous=after.stamina
  assert.ok(['hit','gold','critical','won'].includes(r))
 }
 assert.equal(previous,0);assert.equal(c.snapshot(time).status,'won')
 assert.equal(c.hit(time+.1),'idle')
})
test('misses spend hearts, including repeat hits without leaving a timing spot',()=>{
 const c=new FishingChallenge(0,false,0),t=readyAt(c)
 assert.ok(['hit','gold'].includes(c.hit(t)));assert.equal(c.hit(t),'miss')
 for(let left=c.snapshot(t).hearts;left>1;left--)assert.equal(c.hit(t),'miss')
 assert.equal(c.hit(t),'lost');assert.equal(c.snapshot(t).hearts,0);assert.equal(c.hit(t+.003),'idle')
})
test('every fish gives three lives and gets away on the third mistake',()=>{
 for(const [rare,legend] of [[false,false],[true,false],[true,true]]){
  const c=new FishingChallenge(0,rare,.3,0,0,.5,0,0,legend)
  assert.equal(c.snapshot(0).hearts,3)
  assert.deepEqual([c.hit(0),c.snapshot(0).hearts,c.hit(0),c.snapshot(0).hearts,c.hit(0),c.snapshot(0).status],['miss',2,'miss',1,'lost','lost'])
 }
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
test('a golden target counts double once, then is white',()=>{
 const c=[0,.1,.2,.3,.4].map(roll=>new FishingChallenge(0,false,roll)).find(c=>scan(c,0,9).some(([,s])=>s.special))
 const [time,s]=scan(c,0,9).find(([,s])=>s.special&&s.ready)
 assert.equal(c.hit(time),'gold');assert.equal(c.snapshot(time).stamina,s.stamina-2)
 assert.equal(c.snapshot(time).special,false);assert.ok(!c.snapshot(time).goldTargets.includes(s.target))
})
test('timeout loses even after one hit, cannot award late',()=>{
 const c=new FishingChallenge(0,false),t=readyAt(c)
 assert.ok(['hit','gold'].includes(c.hit(t)));assert.equal(c.snapshot(19).status,'lost');assert.equal(c.hit(19),'idle')
})

test('every deterministic schedule is beatable with accurate timing before timeout',()=>{
 for(const wild of [0,1])for(const rare of [false,true])for(let seed=0;seed<1;seed+=.02){
  const c=new FishingChallenge(0,rare,seed,0,0,wild)
  for(let t=0;t<18&&c.snapshot(t).status==='playing';t+=.016){
   if(c.snapshot(t).ready)c.hit(t)
  }
  assert.equal(c.snapshot(18).status,'won',`${rare}/${seed}`)
  assert.equal(c.snapshot(18).hearts,3)
 }
})

test('the middle of a spot is a critical pull worth twice as much',()=>{
 const c=new FishingChallenge(0,false,0)
 const [time,s]=scan(c,0,9).find(([,s])=>s.perfect&&!s.special)
 assert.equal(c.hit(time),'critical');assert.equal(c.snapshot(time).stamina,s.stamina-2)
 const edge=new FishingChallenge(0,false,0),t=readyAt(edge)
 assert.equal(edge.snapshot(t).perfect,false)
})
test('a heart spot restores a spent chance but never stacks beyond three',()=>{
 let restored=0
 for(let roll=0;roll<1;roll+=.02){
  const c=new FishingChallenge(0,false,roll);let hearts=3;assert.equal(c.hit(0),'miss');hearts--
  for(let t=0;t<18;t+=.01){
   const s=c.snapshot(t)
   if(s.status!=='playing')break
   if(!s.special||s.stamina<3)continue
   assert.equal(c.hit(t),'gold');restored+=Number(hearts<3);hearts=Math.min(3,hearts+1);assert.equal(c.snapshot(t).hearts,hearts)
  }
  assert.ok(hearts<=3)
 }
 assert.ok(restored>0,'a spent heart can be restored')
})
test('rarer fish offer fewer hearts and fewer spots, and move less predictably',()=>{
 const survey=(rare,wild)=>{
  let hearts=0,spots=0;const paces=new Set()
  for(let roll=0;roll<1;roll+=.01){
   const c=new FishingChallenge(0,rare,roll,0,0,wild)
   for(let k=0;k<6;k++){const s=c.sweep(k);hearts+=s.golds.length;spots+=s.lit.length}
   for(let t=0;t<18;t+=.1)paces.add((c.snapshot(t).motionSpeed/c.speed).toFixed(2))
  }
  return {hearts,spots,paces:paces.size}
 }
 const common=survey(false,0),rare=survey(true,0),rarest=survey(true,1)
 assert.ok(common.hearts>rare.hearts&&rare.hearts>rarest.hearts&&rarest.hearts>0,JSON.stringify([common,rare,rarest]))
 assert.ok(common.spots>rare.spots)
 assert.ok(rare.paces>common.paces*3&&rarest.paces>rare.paces,JSON.stringify([common,rare,rarest]))
})
test('rarer and bigger fish are quicker, and rare timing differs from fish to fish',()=>{
 assert.ok(wildness(true,20)>wildness(false,80));assert.ok(wildness(true,150)>wildness(true,20))
 assert.equal(wildness(false,NaN),0);assert.equal(wildness(true,9999),1)
 assert.ok(new FishingChallenge(0,true,0,0,0,1).speed>new FishingChallenge(0,true,0,0,0,0).speed)
 const starts=seed=>scan(new FishingChallenge(0,true,seed),0,17.9).filter(([,s],i,all)=>s.phase==='warning'&&all[i-1]?.[1].phase!=='warning').map(([t])=>t)
 const plans=[.1,.3,.5,.7,.9].map(starts)
 assert.equal(new Set(plans.map(String)).size,5)
 const gaps=plans[0].slice(1).map((t,i)=>t-plans[0][i]);assert.ok(Math.max(...gaps)-Math.min(...gaps)>.1)
})

test('each sweep floats up a different handful of the eighteen spots, clear of each other and of the turning fish',()=>{
 for(const rare of [false,true])for(let seed=0;seed<1;seed+=.05){
  const c=new FishingChallenge(0,rare,seed,.72),plans=new Set()
  for(let section=0;section<8;section++){
   const {lit,golds}=c.sweep(section);plans.add(String(lit))
   assert.ok(lit.length>=(rare?4:5)&&lit.length<=(rare?6:7),String(lit));assert.ok(golds.every(k=>lit.includes(k)))
   assert.ok(!lit.includes(section%2?17:0));assert.equal(c.sweep(section),c.sweep(section))
   lit.slice(1).forEach((k,i)=>assert.ok(fishingTargets[k]-fishingTargets[lit[i]]>2*c.tolerance,'spots overlap'))
  }
  assert.ok(plans.size>=5,'the pattern keeps changing')
 }
 const used=new Set();for(let seed=0;seed<1;seed+=.1)for(let k=0;k<4;k++)for(const i of new FishingChallenge(0,false,seed).sweep(k).lit)used.add(i)
 assert.equal(used.size,18)
})

