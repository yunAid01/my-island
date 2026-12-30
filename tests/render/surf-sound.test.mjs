import test from 'node:test'
import assert from 'node:assert/strict'
import {surfSound} from '../../src/render/sea/surf-sound.ts'

test('one surf loop swells, recedes and stops on leaving the shore, using the existing effects context',()=>{
 const sources=[],targets=[]
 const param=()=>({value:0,setTargetAtTime(v){targets.push(v)}})
 const node={connect(n){return n}}
 const ctx={state:'running',currentTime:0,destination:{},
  createGain:()=>({...node,gain:param()}),
  createBiquadFilter:()=>({...node,frequency:param(),Q:param()}),
  createBuffer:(channels,length)=>({length,getChannelData:()=>new Float32Array(length)}),
  createBufferSource(){
   const src={...node,start(){this.playing=true},stop(t){this.stopTime=t}}
   sources.push(src)
   return src
  },
 }
 let opens=0
 const surf=surfSound(()=>{opens++;return ctx})
 surf(0)
 assert.equal(opens,0)
 for(let i=0;i<100;i++){ctx.currentTime=i*.16;surf(.8)}
 assert.equal(sources.length,1)
 assert.ok(sources[0].loop&&sources[0].playing)
 assert.ok(new Set(targets.filter(v=>v>0&&v<1)).size>20)
 surf(0)
 assert.ok(sources[0].stopTime<=ctx.currentTime+1)
 surf(.4)
 assert.equal(sources.length,2)
 assert.equal(sources[0].buffer,sources[1].buffer)
})

test('one effects source follows world time even if its audio context started late',()=>{
 const levels=[],node={connect(n){return n}},param=()=>({value:0,setTargetAtTime(v){levels.push(v)}})
 let sources=0
 const ctx={state:'running',currentTime:34,destination:{},createGain:()=>({...node,gain:param()}),
  createBiquadFilter:()=>({...node,frequency:param(),Q:param()}),
  createBuffer:(_,length)=>({getChannelData:()=>new Float32Array(length)}),
  createBufferSource(){sources++;return {...node,start(){},stop(){}}}}
 const surf=surfSound(()=>ctx)
 function envelope(t,kind){
  levels.length=0;surf(.8,t,kind)
  return levels.slice()
 }
 const sand=envelope(1,'sand')
 assert.notDeepEqual(sand,envelope(3,'sand'))
 ctx.currentTime+=7
 assert.deepEqual(sand,envelope(1,'sand'))
 assert.notDeepEqual(sand,envelope(1,'rocks'))
 assert.notDeepEqual(sand,envelope(1,'pilings'))
 assert.equal(sources,1)
})
