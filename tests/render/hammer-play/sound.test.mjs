import test from 'node:test'
import assert from 'node:assert/strict'
import {hammerSound,loudness} from '../../../src/render/hammer-play/sound.ts'
import {setMenuSound} from '../../../src/render/hud/ui-feel.ts'

function speaker(){
 const tones=[],gains=[]
 const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(v){gains.push(v)}})
 const node=()=>({connect:n=>n})
 const ctx={currentTime:0,destination:{},createGain:()=>({...node(),gain:param()}),
  createBiquadFilter:()=>({...node(),frequency:param()}),
  createOscillator(){const o={...node(),frequency:param(),start(at){this.from=at},stop(at){this.until=at}};tones.push(o);return o}}
 return {ctx,tones,gains}
}
test('a charge keeps one whirr with a pop for every stage, and it ends by itself when frames stop',()=>{
 const {ctx,tones}=speaker(),sound=hammerSound(()=>ctx)
 for(let i=0;i<=120;i++){ctx.currentTime=i/60;sound.whirl(i*.2,Math.min(1,i/100),0)}
 assert.equal(tones.length,9)
 assert.ok(Math.abs(tones[0].until-2.4)<1e-9,'no frame, no whirr')
})
test('a stutter while charging does not ring a finished stage again',()=>{
 const {ctx,tones}=speaker(),sound=hammerSound(()=>ctx),pops=()=>tones.filter(o=>o.type==='sine').length
 for(const [at,level] of [[0,.05],[.1,.26],[1,.27],[2,.3]]){tones[0]?.onended?.();ctx.currentTime=at;sound.whirl(0,level,0)}
 assert.equal(pops(),1,'one stage, one pop')
 for(const level of [.2,.24]){ctx.currentTime++;sound.whirl(0,level,0)}
 assert.equal(pops(),1,'a late packet steps back over the edge of a stage')
 for(const level of [.02,.26]){ctx.currentTime++;sound.whirl(0,level,0)}
 assert.equal(pops(),2,'a new charge starts over')
})
test('one flattening squeaks once and pops back once, at any frame rate; a late join stays quiet',()=>{
 for(const step of [1/60,.11]){
  const {ctx,tones}=speaker(),sound=hammerSound(()=>ctx),heard=[]
  for(let round=0;round<2;round++)for(let age=0;age<1.5;age+=step){
   const n=tones.length;sound.crush(age,1,0);if(tones.length>n)heard.push(tones.length-n)
  }
  assert.deepEqual(heard,[3,1,3,1])
 }
 const {ctx,tones}=speaker(),sound=hammerSound(()=>ctx)
 sound.crush(.6,1,0);assert.equal(tones.length,0)
 for(let i=0;i<30;i++)sound.tap(i/60,0)
 assert.equal(tones.length,2)
 sound.tap(5,0);assert.equal(tones.length,4)
})
test('far friends and the sound switch are silent',()=>{
 const {ctx,tones}=speaker(),sound=hammerSound(()=>ctx)
 sound.crush(0,1,30);sound.whirl(0,1,30);assert.equal(tones.length,0)
 assert.ok(loudness(2)>loudness(9)&&loudness(18)===0)
 const kept=globalThis.AudioContext;let opened=0
 globalThis.AudioContext=function(){opened++;return ctx}
 try{setMenuSound(false);hammerSound().crush(0,1,0);assert.equal(opened,0)}
 finally{setMenuSound(true);globalThis.AudioContext=kept}
})
