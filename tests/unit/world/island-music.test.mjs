import test from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../../../src/world/land/terrain.ts'
import {scores} from '../../../src/world/music/scores.ts'
import {arrange,readTune} from '../../../src/world/music/arrange.ts'
import {purseWatch} from '../../../src/world/music/purse.ts'

test('every island, the park and the city have a tune of their own',()=>{
 assert.deepEqual(Object.keys(scores).sort(),[...ids,'park','city'].sort())
 assert.equal(new Set(Object.values(scores).map(s=>s.a.tune)).size,ids.length+2)
})
test('every bar of every tune is full and has its chord',()=>{
 for(const [place,s] of Object.entries(scores)){
  for(const line of [s.arp,s.bass,s.beat])assert.equal(line.length,s.bar,place+' '+line)
  for(const [name,part] of [['a',s.a],['b',s.b]]){
   const bars=readTune(part.tune)
   assert.equal(bars.length,8,place+name);assert.equal(part.chords.length,8,place+name)
   bars.forEach((bar,i)=>assert.equal(bar.reduce((n,x)=>n+x.length,0),s.bar,`${place} ${name} bar ${i+1}`))
  }
 }
})
test('long notes sit on the chord under them, so nothing sounds wrong by accident',()=>{
 for(const [place,s] of Object.entries(scores))for(const part of [s.a,s.b])readTune(part.tune).forEach((bar,i)=>{
  const chord=Number(part.chords[i])
  // A long note may be the root, third, fifth, seventh or ninth of its chord.
  for(const n of bar)if(n.length>=4&&n.step)assert.ok([0,2,4,6,1].includes(((n.step-chord)%7+7)%7),`${place} bar ${i+1}: ${n.step} over ${chord}`)
 })
})
test('a pass stays in a gentle range, repeats exactly and differs from the next',()=>{
 for(const [place,s] of Object.entries(scores)){
  const one=arrange(s,0),again=arrange(s,0),next=arrange(s,1),night=arrange(s,0,1)
  assert.deepEqual(one,again);assert.notDeepEqual(one.notes,next.notes)
  assert.ok(one.seconds>40&&one.seconds<150,place+' '+one.seconds)
  assert.ok(night.seconds>one.seconds&&!night.notes.some(n=>n.voice==='shaker'),place)
  for(const n of one.notes){
   assert.ok(n.at>=0&&n.at<one.seconds&&n.length>0,place)
   if(n.voice!=='shaker')assert.ok(n.pitch>=33&&n.pitch<=93,place+' '+n.voice+' '+n.pitch)
  }
  // Few enough notes at once for a phone.
  for(let t=0;t<one.seconds;t+=1)assert.ok(one.notes.filter(n=>n.at>=t&&n.at<t+1).length<=22,place+' at '+t)
 }
})
test('the purse rings once when miles leave it, not when they arrive or another save loads',()=>{
 let purse={miles:100}
 const spent=purseWatch(()=>purse)
 assert.equal(spent(),0);purse.miles-=20;assert.equal(spent(),20);assert.equal(spent(),0)
 purse.miles+=50;assert.equal(spent(),0)
 purse={miles:5};assert.equal(spent(),0);purse.miles-=5;assert.equal(spent(),5)
})
