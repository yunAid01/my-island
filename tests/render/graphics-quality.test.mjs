import test from 'node:test'
import assert from 'node:assert/strict'
import {qualityController,qualitySettings,storedQuality,applyQuality} from '../../src/render/graphics-quality.ts'
const frames=(c,start,count,ms)=>{for(let i=1;i<=count;i++)c.sample(start+i*ms,true);return start+count*ms}
test('auto reduces only sustained slow rendering and recovers with a long fast interval',()=>{
 const c=qualityController('auto')
 assert.equal(c.tier(),'standard')
 let t=frames(c,0,20,50)
 assert.equal(c.tier(),'standard')
 t=frames(c,t,130,50)
 assert.equal(c.tier(),'low')
 t=frames(c,t,150,16)
 assert.equal(c.tier(),'low')
 t=frames(c,t,750,16)
 assert.equal(c.tier(),'standard')
})
test('auto earns the sharp picture on a fast device and steps back only once',()=>{
 const c=qualityController('auto')
 let t=frames(c,0,170,16)
 assert.equal(c.tier(),'standard')
 t=frames(c,t,170,16)
 assert.equal(c.tier(),'high')
 t=frames(c,t,210,38)
 assert.equal(c.tier(),'standard')
 frames(c,t,900,16)
 assert.equal(c.tier(),'standard','no flicker between sharp and soft')
})
test('hidden or blocked samples do not trigger a downshift; manual selection overrides auto',()=>{
 const c=qualityController('auto')
 let t=frames(c,0,30,50)
 c.sample(t+10000,false)
 t=frames(c,t+10000,20,50)
 assert.equal(c.tier(),'standard')
 c.choose('high');frames(c,t,150,50)
 assert.equal(c.tier(),'high')
 c.choose('auto')
 assert.equal(c.tier(),'standard')
})
test('three tiers preserve baseline high, software fallback and inexpensive low',()=>{
 assert.deepEqual(qualitySettings('high',2,1440,false),{ratio:1.7,shadowSize:2048})
 assert.deepEqual(qualitySettings('high',2,390,true),{ratio:.52,shadowSize:0})
 assert.equal(qualitySettings('standard',2,1440,false).shadowSize,1024)
 assert.equal(qualitySettings('low',2,1440,false).shadowSize,0)
 assert.ok(qualitySettings('low',2,1440,false).ratio<qualitySettings('standard',2,1440,false).ratio)
 assert.equal(storedQuality('unknown'),'auto')
 assert.equal(storedQuality('low'),'low')
})

test('shadow target is disposed once on downshift and allocated lazily on restore',()=>{
 let disposed=0,ratio=1.7
 const renderer={getPixelRatio:()=>ratio,setPixelRatio:r=>ratio=r,shadowMap:{enabled:true}}
 const shadow={map:{dispose:()=>disposed++},mapSize:{x:2048,set(x){this.x=x}},needsUpdate:false}
 const sun={shadow,castShadow:true}
 applyQuality(renderer,sun,{ratio:.75,shadowSize:0})
 assert.equal(sun.castShadow,false,'materials must stop reading the discarded map')
 assert.equal(disposed,1);assert.equal(shadow.map,null);assert.equal(renderer.shadowMap.enabled,false)
 applyQuality(renderer,sun,{ratio:1.15,shadowSize:1024})
 assert.equal(sun.castShadow,true)
 assert.equal(shadow.mapSize.x,1024);assert.equal(shadow.needsUpdate,true)
 assert.equal(renderer.shadowMap.enabled,true);assert.equal(ratio,1.15)
 assert.equal(disposed,1)
})