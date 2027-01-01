import test from 'node:test'
import assert from 'node:assert/strict'
import {paces,tablePace} from '../../../src/render/cards/table/table-pace.ts'

const run=(pace,frames,gap,from=1)=>{let t=from;for(let i=0;i<frames;i++)pace.seen(t+=typeof gap==='function'?gap(i):gap);return t}

test('one long first picture never makes the whole evening coarse',()=>{
 const pace=tablePace();pace.seen(1)
 const t=run(pace,300,i=>i<4?.45:1/60);run(pace,300,i=>i%50?1/60:.3,t)
 assert.equal(pace.level(),0);assert.equal(pace.now().sharp,1)
})
test('a device that cannot keep up gets a smaller picture, and keeps it while that helps',()=>{
 const pace=tablePace();let t=1
 for(let i=0;i<600;i++)pace.seen(t+=[.05,.035,.02][pace.level()])
 assert.equal(pace.level(),2);assert.equal(paces[2].sharp<paces[1].sharp,true)
})
test('a screen that is slow by itself keeps the sharp picture',()=>{
 const pace=tablePace();run(pace,900,1/30)
 assert.equal(pace.level(),0)
})
test('a hidden tab is not counted as a slow picture',()=>{
 const pace=tablePace();run(pace,300,30);assert.equal(pace.level(),0)
})
