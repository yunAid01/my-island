import test from 'node:test'
import assert from 'node:assert/strict'
import {carried,friendAboard,petPlace,raftNews} from '../src/world/expedition/raft-riders.ts'
import {deckLevel,dwell,fromDeck,onDeck,raftAt,raftFloor,raftHalf,raftLandings,raftRound,setRaftClock,stageFloor} from '../src/world/expedition/raft.ts'
import {expeditionHeight} from '../src/world/travel/expedition-expansion.ts'
import {spanFor} from '../src/world/land/scale.ts'
import {deck} from '../src/world/fair/deck.ts'
import {islandTrees} from '../src/world/land/island-trees.ts'
import {stillGround,walkingGround} from '../src/world/travel/journey.ts'

const unit=spanFor('amazon'),seeds=[0,1,37,99]
const turn=seed=>{let t=0;while(raftRound(seed,0,t).from===0)t+=.5;return 2*t}
test('both rafts stay afloat, clear of each other and under the rope bridge all the way',()=>{
 for(const seed of seeds)for(let t=0,round=turn(seed),last;t<round;t+=.25){
  const a=raftAt(seed,0,t),b=raftAt(seed,1,t)
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>4.4)
  if(last)assert.ok(Math.hypot(a.x-last.x,a.z-last.z)<1.2,'no jumps')
  last=a
  for(const x of [-raftHalf.x,0,raftHalf.x])for(const z of [-raftHalf.z,0,raftHalf.z]){
   const p=fromDeck(a,{x,z}),d=deck('amazon',seed,p.x,p.z)
   assert.ok(expeditionHeight('amazon',p.x/unit,p.z/unit,seed)*2.8<deckLevel-1.1)
   if(d!==null)assert.ok(d-a.y>2.2,'head room '+(d-a.y))
  }
 }
})
test('a landing leads dry-shod from the path to a waiting raft, and only then',()=>{
 for(const seed of seeds)for(const [i,l] of raftLandings(seed).entries()){
  assert.ok(!islandTrees('amazon',seed).some(t=>Math.abs(t.z-l.z)<1.8&&Math.abs(t.x-l.x)<4),'trees '+seed)
  setRaftClock(i?raftRound(seed,0,0).wait+turn(seed)/2-dwell+5:5)
  let last=stillGround('amazon',seed,l.goal.x,l.goal.z)
  for(let x=l.goal.x;Math.abs(x-l.berth.x)>.2;x-=l.side*.1){
   const y=walkingGround('amazon',seed,x,l.z)
   assert.ok(y!==null,'gap at '+seed+'/'+i+' '+x)
   assert.ok(Math.abs(y-last)<.35,'step '+(y-last));last=y
  }
  setRaftClock(dwell+30)
  assert.equal(raftFloor(seed,l.berth.x,l.z),undefined)
  assert.equal(walkingGround('amazon',seed,l.berth.x,l.z),null)
  assert.ok(stageFloor(seed,l.tip+l.side,l.z)!==undefined)
  setRaftClock(undefined)
 }
})
test('whoever stands on a raft keeps the same plank under their feet',()=>{
 let p={...fromDeck(raftAt(0,0,20),{x:.8,z:-1}),yaw:0}
 let t=20
 for(;t<90;t+=1/30){const next=carried(0,p,t,t+1/30);assert.ok(next);p=next}
 const at=onDeck(raftAt(0,0,t),p)
 assert.ok(Math.hypot(at.x-.8,at.z+1)<.05,JSON.stringify(at))
 assert.equal(carried(0,{x:0,z:0},20,20.1),undefined)
})
test('a friend whose news is a moment old is still drawn on the deck, and pets keep clear of the edge',()=>{
 for(const late of [.1,.4,.8]){
  const then=fromDeck(raftAt(0,0,60-late),{x:1,z:-1.5});setRaftClock(60)
  const on=friendAboard(0,then);assert.ok(on)
  const q=onDeck(raftAt(0,0,60),on);assert.ok(Math.abs(q.x)<=1.6&&q.z>=-2.41&&q.z<=1.31)
 }
 assert.equal(friendAboard(0,{x:60,z:60}),undefined)
 const raft=raftAt(0,0,60)
 for(let role=0;role<6;role++)for(let i=0;i<5;i++){const q=onDeck(raft,petPlace(raft,role,i));assert.ok(Math.abs(q.x)<raftHalf.x-.3&&Math.abs(q.z)<raftHalf.z-.4)}
 setRaftClock(undefined)
})
test('the landing tells how long a raft will take',()=>{
 const [south,north]=raftLandings(0)
 assert.match(raftNews(0,south,3),/지금 탈 수 있어, 19초 뒤 출발/)
 assert.match(raftNews(0,south,dwell+20),/초 뒤 도착/)
 assert.match(raftNews(0,raftAt(0,0,dwell+40),dwell+40),/초 뒤 건너편 도착/)
 assert.equal(raftNews(0,{x:60,z:60},3),undefined)
 for(let t=0;t<260;t+=1)for(const l of [south,north])assert.ok(!/Infinity|NaN|undefined/.test(raftNews(0,l,t)))
})
