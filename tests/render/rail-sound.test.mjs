import test from 'node:test'
import assert from 'node:assert/strict'
import {railSoundClock} from '../../src/world/island-rail/rail-sound.ts'
import {railSound} from '../../src/render/island-rail/rail-sound.ts'
import {trainAt,waitFor,restTime} from '../../src/world/island-rail/timetable.ts'
import {stops} from '../../src/world/island-rail/stops.ts'
import {railAt} from '../../src/world/island-rail/line.ts'

test('one warning 5s before arrival, one hiss at stop, no repeat during dwell',()=>{
 const next=trainAt(0).next,arrival=waitFor(next,0),tick=railSoundClock(),p=stops[next],c=[]
 for(let t=arrival-7;t<arrival+restTime;t+=.16)for(const cue of tick(t,p,true))c.push({t,...cue})
 const bells=c.filter(x=>x.kind==='bell'),hiss=c.filter(x=>x.kind==='hiss')
 assert.equal(bells.length,1);assert.ok(arrival-bells[0].t>4.7&&arrival-bells[0].t<=5)
 assert.equal(hiss.length,1);assert.ok(hiss[0].t>=arrival&&hiss[0].t-arrival<.25)
 assert.ok(c.some(x=>x.kind==='chuff'))
 assert.ok(!c.some(x=>x.kind==='chuff'&&x.t>arrival+.05))
})
test('far, muted and resumed audio do not replay missed warning; chuff fades with distance',()=>{
 const next=trainAt(0).next,arrival=waitFor(next,0),p=stops[next],tick=railSoundClock()
 tick(arrival-5.3,p,false);assert.deepEqual(tick(arrival-4.9,p,false),[])
 assert.ok(tick(arrival-4.6,p,true).every(x=>x.kind!=='bell'))
 const skip=railSoundClock();skip(arrival-10,p,true);assert.deepEqual(skip(arrival-4.9,p,true),[])
 const far=railSoundClock();far(arrival-5.1,{x:999,z:999},true);assert.deepEqual(far(arrival-4.9,{x:999,z:999},true),[])
 const near=railSoundClock(),away=railSoundClock(),at=arrival-8,road=railAt(trainAt(at+1).distance)
 near(at,road,true);away(at,{x:road.x+17,z:road.z+17},true)
 const a=near(at+.6,road,true).find(x=>x.kind==='chuff'),b=away(at+.6,{x:road.x+17,z:road.z+17},true).find(x=>x.kind==='chuff')
 assert.ok(a&&a.level>0);assert.ok(!b||b.level<a.level)
})
test('synth uses context only when enabled and schedules three short bell sounds; stop cancels',()=>{
 const starts=[],stops=[],peaks=[]
 const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(v){peaks.push(v)}})
 const source=()=>({frequency:param(),connect(){return this},start(t){starts.push(t)},stop(t){stops.push(t)}})
 const ctx={state:'running',currentTime:10,createOscillator:source,createGain:()=>({gain:param(),connect(){return this}}),destination:{}}
 let opens=0;const play=railSound(()=>{opens++;return ctx})
 play({kind:'bell',level:0,speed:0});assert.equal(opens,0)
 play({kind:'bell',level:1,speed:0});assert.equal(opens,1);assert.equal(starts.length,9)
 assert.deepEqual([...new Set(starts)],[10,10.32,10.64]);assert.ok(peaks.some(x=>x>.05))
 play.stop();assert.equal(stops.length,18)
})
