import test from 'node:test'
import assert from 'node:assert/strict'
import {trail} from '../src/world/parade.ts'

test('pets round a corner in order, settle and reset on arrival',()=>{
 const follow=trail(-1)
 const step=(x,z,region='a')=>follow({x,z},region,1/60,()=>0)
 for(let i=0;i<=80;i++)step(i/10,0)
 const [a,b]=step(8,.1)
 assert.ok(a.x>b.x&&a.x<8)
 for(let i=2;i<=70;i++)step(8,i/10)
 for(let i=0;i<90;i++)step(8,7)
 for(const p of step(8,7))assert.ok(p.z<7&&p.z>4&&p.distance<.001)
 for(const p of step(-50,12,'b'))assert.ok(Math.abs(p.x+50)<3&&p.distance===0)
})

test('a narrow pier keeps both pets on deck behind their owner',()=>{
 const [first,last]=trail(1)({x:.94,z:20},'port',.05,(x,z)=>Math.abs(x)<1.53&&z<=20?2:null)
 assert.ok(first.z<19&&last.z<first.z-1)
 assert.equal(last.y,2)
})

test('a front-facing walk fans out on open ground',()=>{
 const step=trail(1)
 let pair
 for(let i=0;i<100;i++)pair=step({x:0,z:i/12},'home',1/60,()=>0)
 assert.ok(pair[0].x>1&&pair[1].x>pair[0].x+.6)
})
