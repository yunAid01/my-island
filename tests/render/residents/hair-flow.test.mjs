import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hairPart,portraitParts} from '../../../src/render/residents/visual/neighbor-model.ts'
import {residents} from '../../../src/world/residents/roster/neighbors.ts'
import {grainTile} from '../../../src/render/parts/material-grain.ts'

const cuts=['long','curl','bun','pony','braid','bob','bangs','short']
test('skin does not break through the crown above either temple when viewed from behind',()=>{
 for(const hair of cuts){
  const {face,hair:cap}=portraitParts(new T.Group(),{...residents[1][0],hair,prop:''})
  for(const a of [1.65,1.91,2.32,3.86,4.27,4.62]){
   const axis=new T.Vector3(Math.sin(a),0,Math.cos(a))
   for(const y of [.19,.33,.42,.51]){
    const ray=new T.Raycaster(axis.clone().multiplyScalar(2).setY(y),axis.clone().negate())
    const hit=ray.intersectObjects([face,cap],false)[0]
    assert.ok(hit?.object===cap,hair+' '+a+' '+y)
   }
  }
 }
})

test('the crown falls into the nape with separate partings and tapered tips inside one hair draw',()=>{
 const backs=new Set()
 for(const hair of cuts){
  const parent=new T.Group(),mesh=hairPart(parent,{...residents[1][0],hair,prop:''})
  assert.equal(parent.children.length,1)
  const {position:p,normal:n,color,comb}=mesh.geometry.attributes
  assert.ok(comb&&comb.count===p.count)
  assert.ok(mesh.geometry.index.count<18000,hair)
  const back=[]
  for(let i=0;i<p.count;i++){
   const c=new T.Color().fromBufferAttribute(color,i).getHex()
   if(c===0xffe6c7||c===0xf7b687)assert.equal(comb.getX(i),0)
   assert.ok(Number.isFinite(n.getY(i)))
   if(p.getZ(i)<-.5&&p.getY(i)<0&&comb.getX(i)>0)back.push(p.getZ(i))
  }
  assert.ok(back.length>=40,hair)
  backs.add(back.join())
  const morph=mesh.geometry.morphAttributes.position?.[0]
  if(morph)assert.equal(morph.count,p.count)
 }
 assert.equal(backs.size,cuts.length)
})

test('the brushed hair shader keeps the ears outside its strand texture',()=>{
 const mesh=hairPart(new T.Group(),residents[0][0])
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'}
 mesh.material.onBeforeCompile(shader)
 assert.ok(shader.uniforms.islandGrain?.value===grainTile())
 assert.match(shader.vertexShader,/attribute float comb/)
 assert.match(shader.fragmentShader,/texture2D\(islandGrain/)
})
