import {test} from 'node:test'
import assert from 'node:assert/strict'
import {passage} from '../src/world/park/passage.ts'
test('twenty seconds at 30 and 90 fps, with covered transitions, banking and camera changes',()=>{
 for(const hz of [30,90]){
  const frames=Array.from({length:20*hz+1},(_,i)=>passage(i/hz))
  assert.equal(frames.filter(f=>f.done).length,1)
  assert.equal(frames[0].fade,0)
  assert.equal(frames.at(-1).fade,0)
  for(const t of [3.5,16.5])assert.equal(passage(t).fade,1)
  const views=frames.filter(f=>f.crossing).map(f=>f.angle)
  assert.ok(Math.max(...views)-Math.min(...views)>2.4)
  for(const [i,f] of frames.entries()){
   if(i)assert.ok(f.distance>=frames[i-1].distance)
   assert.ok(f.fade>=0&&f.fade<=1)
  }
 }
 assert.ok(passage(30).done)
})
