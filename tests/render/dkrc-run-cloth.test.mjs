import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {runCloth} from '../../src/render/residents/club/run-cloth.ts'
import {dkrcPlayerBannerMaterial,dkrcHandheldBannerMaterial} from '../../src/render/plaza/dkrc-banner.ts'
import {dkrcMonoTexture} from '../../src/render/plaza/dkrc-mono-texture.ts'
test('running cloth is pinned, continuous and deterministic, with a traveling free-edge wave and no folded self-crossing',()=>{
 const g=new T.PlaneGeometry(2.98,1.41,16,8),p=g.getAttribute('position'),uv=g.getAttribute('uv')
 const snapshot=(t,fold=1)=>{runCloth(g,2.98,1.41,.55,t,1,fold);return Array.from(p.array)}
 const a=snapshot(600),b=snapshot(600.12);assert.notDeepEqual(a,b);assert.deepEqual(a,snapshot(600))
 for(let i=0;i<p.count;i++)if(uv.getX(i)===1)assert.deepEqual(a.slice(3*i,3*i+3),b.slice(3*i,3*i+3))
 for(const fold of [1,.5,.06]){
  snapshot(600,fold)
  for(let i=0;i<p.count;i++){
   assert.ok(Number.isFinite(p.getZ(i))&&Math.abs(p.getZ(i))<.36*fold)
   if(i%17)assert.ok(p.getX(i)>p.getX(i-1))
  }
 }
 const period=10*Math.PI/5.2,edge=snapshot(period-1e-5),next=snapshot(period+1e-5)
 assert.ok(Math.max(...edge.map((v,i)=>Math.abs(v-next[i])))<.001)
})
test('blue participant uses exactly the same monochrome graphic as a white mask, with undistorted print and readable reverse',()=>{
 const blue=dkrcPlayerBannerMaterial(),black=dkrcHandheldBannerMaterial()
 assert.equal(blue.map,dkrcMonoTexture());assert.equal(black.map,blue.map);assert.equal(blue.color.getHex(),0x205acd)
 const shader={fragmentShader:'#include <map_fragment>'};blue.onBeforeCompile(shader)
 assert.match(shader.fragmentShader,/mix\(diffuseColor.rgb,vec3\(1\.\),ink\)/)
 assert.match(shader.fragmentShader,/gl_FrontFacing/);assert.match(shader.fragmentShader,/step\(printUV.y,1\.\)/)
})
