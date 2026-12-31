import test from 'node:test'
import assert from 'node:assert/strict'
import {selectHillHamlet} from '../../../../src/world/residents/club/hill-hamlet.ts'
import {setWestStationLayout} from '../../../../src/world/city/city.ts'
import {circles,prepareRoam,roamAt,roamers} from '../../../../src/world/residents/roam/day.ts'
import {castOf,chapterSeconds,crew,hostIds,neighbourIds,visiting} from '../../../../src/world/residents/roam/cast.ts'
import {planOf} from '../../../../src/world/residents/roam/plan.ts'
import {circleStory} from '../../../../src/world/residents/roam/circle-talk.ts'
import {rings,ways} from '../../../../src/world/residents/roam/ways-book.ts'
import {isSoak,rounds,soaks} from '../../../../src/world/residents/roam/places.ts'
import {wayThrough} from '../../../../src/world/residents/roam/ways.ts'
import {residentLife} from '../../../../src/world/residents/life/resident-life.ts'
import {bottaLife} from '../../../../src/world/residents/botta/botta-day.ts'
import {wanderPass} from '../../../../src/world/residents/life/resident-ground.ts'
import {residentRailPass} from '../../../../src/world/residents/life/resident-rail.ts'
import {ground} from '../../../../src/world/travel/journey.ts'
import {railCrossings} from '../../../../src/world/island-rail/route.ts'
import {gateShut} from '../../../../src/world/island-rail/timetable.ts'

const from=2000,many=7,clockFolk=[...crew,'jinju','jiwon','yejin'],all=[...clockFolk,...neighbourIds,...hostIds]
const newVillage=run=>()=>{selectHillHamlet(4);setWestStationLayout(true);try{run()}finally{selectHillHamlet(0);setWestStationLayout(false)}}

test('the surveyed ways still lie on open ground; otherwise rerun tools/resident-ways.mjs',newVillage(()=>{
 assert.equal(Object.keys(rings).length,rounds.length)
 let points=0,shut=0
 for(const [a,b] of ways){
  const {points:at}=wayThrough([a,b])
  for(let k=1;k<at.length;k++){
   const n=Math.ceil(Math.hypot(at[k].x-at[k-1].x,at[k].z-at[k-1].z)/.4);let last
   for(let i=0;i<=n;i++){
    const x=at[k-1].x+(at[k].x-at[k-1].x)*i/n,z=at[k-1].z+(at[k].z-at[k-1].z)*i/n,y=ground('home',0,x,z);points++
    if(!wanderPass(x,z)||!residentRailPass(x,z))shut++
    if(last!==undefined)assert.ok(Math.abs(y-last)<.5,`${a}/${b} falls ${y-last} at ${x}, ${z}`);last=y
   }
  }
 }
 assert.ok(points>5000&&shut<=points*.002,shut+' of '+points+' steps are blocked')
}))
test('the old village keeps its old days',()=>{
 selectHillHamlet(0)
 assert.equal(roamAt('beomjin',from*chapterSeconds),undefined);assert.equal(visiting('kang',from*chapterSeconds),undefined);assert.deepEqual(circles(5),[])
})
test('everybody walks without a jump, off the walls and never through a closed gate',newVillage(()=>{
 const last=new Map(),step=.5;let poses=0,shut=0,tight=0
 for(let t=from*chapterSeconds;t<(from+many)*chapterSeconds;t+=step){
  const here=[]
  for(const id of all){
   const p=roamAt(id,t),q=last.get(id);last.set(id,p)
   if(roamers(id))assert.ok(p,id+' is somewhere at any time')
   if(!p)continue
   here.push(p);poses++
   if(q){
    assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<8*step,`${id} jumps at ${t}`)
    const dy=(p.y??ground('home',0,p.x,p.z))-(q.y??ground('home',0,q.x,q.z));assert.ok(Math.abs(dy)<1.3,`${id} falls ${dy} at ${t}`)
   }
   if(p.y===undefined&&!p.groupRun&&!hostIds.includes(id)&&!wanderPass(p.x,p.z))shut++
   railCrossings.forEach(([x,z],i)=>{if(Math.hypot(p.x-x,p.z-z)<1.5)assert.ok(gateShut(i,t)<.6,`${id} is on the closed crossing at ${t}`)})
  }
  for(let i=0;i<here.length;i++)for(let j=0;j<i;j++)if(Math.hypot(here[i].x-here[j].x,here[i].z-here[j].z)<.5)tight++
 }
 assert.ok(shut<poses*.002,shut+' blocked of '+poses);assert.ok(tight<poses*.01,tight+' tight of '+poses)
}))
test('neighbours and hosts come home exactly in time, and life there goes on from the same spot',newVillage(()=>{
 let trips=0
 for(let c=from;c<from+40;c++)for(const [id,{from:a,to:b}] of castOf(c).visits){
  const i=neighbourIds.indexOf(id),life=t=>i<0?bottaLife(hostIds.indexOf(id),t):residentLife(i,t)
  for(const [edge,out,home] of [[a,a+.01,a-.01],[b,b-.01,b+.01]]){
   const p=roamAt(id,out),q=roamAt(id,home)??life(home);assert.ok(p,id)
   assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.35,`${id} at ${edge}: ${Math.hypot(p.x-q.x,p.z-q.z)}`)
  }
  trips++
 }
 assert.ok(trips>50)
}))
test('no two chapters are alike, the counters are never empty and the bath is not either',newVillage(()=>{
 const places=new Set(),pairs=new Set();let soaked=0,laps=0
 for(let c=from;c<from+60;c++){
  const {cast,outings}=planOf(c),taken=outings.flatMap(o=>[o.first,o.next,...o.last?[o.last]:[]])
  assert.equal(new Set(taken).size,taken.length,'two circles never want the same place')
  assert.ok(hostIds.filter(id=>cast.visits.has(id)).length<=2)
  for(const o of outings){
   assert.ok(o.order.length<=5)
   for(const p of [o.first,o.next])if(isSoak(p)){soaked++;assert.ok(o.order.length<=soaks[p].seats.length&&!o.order.includes('hyerin'))}
   for(const a of o.order)for(const b of o.order)if(a<b)pairs.add(a+b)
  }
  taken.forEach(p=>places.add(p));if(cast.kind==='crew')laps++
 }
 assert.ok(places.size>=rounds.length,places.size+' places');assert.ok(pairs.size>60,pairs.size+' pairs have met');assert.ok(soaked>8&&laps>10)
}))
test('friends who stand together mostly talk, one at a time',newVillage(()=>{
 let talks=0,seen=0
 for(let t=from*chapterSeconds;t<(from+3)*chapterSeconds;t+=3)for(const c of circles(t)){
  const kinds=c.members.map(id=>roamAt(id,t).kind);seen++
  assert.ok(kinds.filter(k=>k==='talk').length<=1);if(kinds.includes('talk')){talks++;assert.ok(c.speaker)}
  const lines=circleStory(c.place,c.members.length,t);assert.ok(lines.length>1&&lines.every(l=>l.who<c.members.length&&l.text))
 }
 assert.ok(seen>300&&talks>seen*.4)
}))
test('working ahead bit by bit gives the same day as working it out at once',newVillage(()=>{
 const t=(from+200)*chapterSeconds+300;for(const step of [...prepareRoam(t)])assert.equal(step,undefined)
 const a=all.map(id=>roamAt(id,t));for(let c=1;c<8;c++)roamAt('jinju',c*chapterSeconds)
 assert.deepEqual(all.map(id=>roamAt(id,t)),a)
}))
test('a circle talks on without a friend who is being played, and nobody moves for it',newVillage(()=>{
 for(let t=from*chapterSeconds;t<(from+2)*chapterSeconds;t+=11){
  const a=roamAt('jinju',t),b=roamAt('jinju',t,id=>id!=='jiwon'&&id!=='yejin');assert.equal(a.x,b.x);assert.equal(a.z,b.z)
 }
}))
