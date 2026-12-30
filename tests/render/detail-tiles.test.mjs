import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {joiner} from '../../src/render/parts/house-kit.ts'
import {detailTiles,stretches} from '../../src/render/draw/detail-tiles.ts'
import {drawSavings} from '../../src/render/draw/draw-savings.ts'

const wall=flat=>{const k=joiner(7);for(let i=0;i<900;i++){k.box(0xaa5544,i%60,0,Math.floor(i/60)*2,.5,.4,.3);k.ball(0x44aa55,i%60,.6,Math.floor(i/60)*2,.04)}return k.bake('wall',flat)}
const key=(g,i)=>[0,1,2].map(j=>{const v=g.index?g.index.getX(i+j):i+j;return ['position','normal','color'].flatMap(n=>[0,1,2].map(k=>g.attributes[n].getComponent(v,k).toFixed(4))).join()}).sort().join('/')
const all=(g,from=g.drawRange.start,n=Math.min(g.index?.count??g.attributes.position.count,g.drawRange.count))=>Array.from({length:n/3},(_,i)=>key(g,from+i*3))
test('sharing corners and sorting parts keeps every triangle of the model',()=>{
 const flat=wall(true).geometry,shared=wall(false).geometry
 assert.deepEqual(all(shared).sort(),all(flat).sort())
 assert.ok(shared.attributes.position.count<flat.attributes.position.count)
 const near=detailTiles(shared).flatMap(t=>stretches(t,1e-9)).flatMap(([a,n])=>all(shared,a,n))
 assert.deepEqual(near.sort(),all(flat).sort(),'close by, nothing is left out')
})
test('far away only the small parts get simpler, then go',()=>{
 const g=wall(false).geometry,count=dot=>detailTiles(g).flatMap(t=>stretches(t,dot)).reduce((n,[,c])=>n+c,0)
 assert.ok(count(.02)<count(1e-9)*.8);assert.ok(count(.1)<count(.02));assert.ok(count(.1)>0)
})
test('a wide model draws only the neighbourhoods in view, also as a batch of one',()=>{
 const calls=[],sun=new T.DirectionalLight();sun.shadow.updateMatrices(sun)
 const renderer={info:{render:{frame:0}},getDrawingBufferSize:v=>v.set(800,800),renderBufferDirect:(_c,_s,g)=>calls.push(g.drawRange.count)}
 drawSavings(renderer,sun.shadow,sun)
 const mesh=wall(false),{geometry,material}=mesh,camera=new T.PerspectiveCamera(40,1,.1,200),full=geometry.index.count
 const one=new T.InstancedMesh(geometry,material,1);one.setMatrixAt(0,new T.Matrix4());one.updateMatrixWorld()
 camera.position.set(3,8,8);camera.lookAt(3,0,3);camera.updateMatrixWorld()
 for(const o of [mesh,one]){
  calls.length=0;renderer.renderBufferDirect(camera,null,geometry,material,o,null)
  const n=calls.reduce((a,b)=>a+b,0);assert.ok(n>0&&n<full*.7);assert.equal(geometry.drawRange.count,full)
 }
})
