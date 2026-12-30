import test from 'node:test'
import assert from 'node:assert/strict'
import {railAt,railLength} from '../src/world/island-rail/line.ts'
import {inTunnel} from '../src/world/island-rail/grade.ts'
import {railClock,setRailClock,stepAside,waitsForTrain} from '../src/world/island-rail/footing.ts'
import {lapTime} from '../src/world/island-rail/timetable.ts'
import {stride} from '../src/world/land/footpath.ts'

test('a character being walked over the line is never run down, even on a slow screen',()=>{
 assert.equal(railClock(),undefined)
 let walks=0,longest=0
 for(let s=0;s<railLength;s+=railLength/9){
  const r=railAt(s);if(inTunnel(r.z))continue
  const side=n=>({x:r.x+n*Math.cos(r.yaw),z:r.z-n*Math.sin(r.yaw)})
  for(const dt of [.06,.4,1,2.5])for(let start=0;start<lapTime;start+=.9){
   const path=[side(7)],p=side(-7);let t=0
   while(path.length){
    t+=dt;setRailClock(start+t);assert.ok(t<120,'waits for ever')
    const rest=path.slice(),q=stride(p,rest,Math.min(dt,1)*6.6)
    if(waitsForTrain(p,q))continue
    path.splice(0,path.length-rest.length);Object.assign(p,q)
    const aside=stepAside(p.x,p.z,()=>true)
    assert.ok(!aside||aside.speed<=1.2,`run down at ${s}, ${start}, ${dt}`)
   }
   walks++;longest=Math.max(longest,t)
  }
 }
 assert.ok(walks>1000&&longest>3)
})
