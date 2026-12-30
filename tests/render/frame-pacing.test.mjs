import test from 'node:test'
import assert from 'node:assert/strict'
import {shadowBeat} from '../../src/render/draw/shadow-beat.ts'
import {warmShaders} from '../../src/render/draw/warm-shaders.ts'

const run=(beat,frames,dt,from=0,at={x:0,z:0})=>{let n=0;for(let i=1;i<=frames;i++)n+=beat(from+i*dt,at);return n}
test('a fast machine refreshes the shadow map every frame, a slow one every other frame',()=>{
 assert.equal(run(shadowBeat(),300,16.7),300)
 const slow=shadowBeat();run(slow,60,40)
 assert.equal(run(slow,100,40,2400),50)
 // A jump to another place never shows shadows from the last one.
 assert.equal(slow(6440,{x:9,z:0}),true);assert.equal(slow(6480,{x:20,z:0}),true)
 // One long pause is not a slow machine.
 const paused=shadowBeat();run(paused,50,16.7);paused(9000,{x:0,z:0})
 assert.equal(run(paused,50,16.7,9000),50)
})
test('new shader programs are all started before any of them is waited for',async()=>{
 const old={isReady(){throw Error('already in use')}},programs=[old];let polls=0
 const renderer={info:{programs},compile(){for(let i=0;i<4;i++)programs.push({isReady:()=>++polls>9})}}
 await warmShaders(renderer,{},{})
 assert.ok(polls>9)
 // A driver that never answers cannot keep the door shut.
 const stuck={info:{programs:[]},compile(){this.info.programs.push({isReady:()=>false})}},t=performance.now()
 await warmShaders(stuck,{},{},60)
 assert.ok(performance.now()-t<1500)
})
