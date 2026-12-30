import test from 'node:test'
import assert from 'node:assert/strict'
import {readAudioLevels,audioLevel,setAudioLevel,audioOutput,effectiveAudioLevel} from '../../src/render/hud/audio-volume.ts'

test('legacy saves retain old loudness, bad values default, persisted volume is clamped',()=>{
 assert.deepEqual(readAudioLevels(()=>null),{master:100,music:100,sea:100,effects:100})
 assert.deepEqual(readAudioLevels(()=>'{broken'),{master:100,music:100,sea:100,effects:100})
 assert.deepEqual(readAudioLevels(()=>JSON.stringify({master:123,music:-2,sea:17.4,effects:'35'})),{master:100,music:0,sea:17,effects:100})
})
test('slider changes existing loops immediately, independent of category, same context reused and no autoplay',()=>{
 let stored=null
 globalThis.localStorage={getItem:()=>stored,setItem:(_,v)=>{stored=v}}
 let nodes=0
 const make=()=>({state:'running',currentTime:10,destination:{},createGain(){nodes++;return {gain:{value:0,setTargetAtTime(v){this.value=v}},connect(){return this}}}})
 const ctx=make(),musicCtx=make()
 const sea=audioOutput(ctx,'sea'),effects=audioOutput(ctx,'effects'),music=audioOutput(musicCtx,'music')
 assert.equal(audioOutput(ctx,'sea'),sea);assert.equal(nodes,3)
 setAudioLevel('master',50);setAudioLevel('sea',30)
 assert.equal(sea.gain.value,.15);assert.equal(effects.gain.value,.5);assert.equal(music.gain.value,.5)
 setAudioLevel('effects',0);assert.equal(effects.gain.value,0);assert.equal(sea.gain.value,.15)
 setAudioLevel('master',0);assert.equal(music.gain.value,0);assert.equal(sea.gain.value,0)
 setAudioLevel('master',100);assert.equal(effects.gain.value,0);assert.equal(sea.gain.value,.3)
 assert.equal(effectiveAudioLevel('sea'),.3);assert.equal(audioLevel('music'),100)
 assert.deepEqual(readAudioLevels(()=>stored),{master:100,sea:30,music:100,effects:0})
})
