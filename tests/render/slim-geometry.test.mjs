import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {slimGeometry,HalfFloatPaint} from '../../src/render/draw/slim-geometry.ts'

const shape=paint=>new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(9),3))
 .setAttribute('normal',new T.BufferAttribute(new Float32Array([0,1,0,-1,0,0,.6,-.8,0]),3)).setAttribute('color',new T.BufferAttribute(new Float32Array(paint),3)).setIndex(new T.BufferAttribute(new Uint32Array([0,1,2]),1))
const same=(a,b,near)=>{for(let i=0;i<b.length;i++)assert.ok(Math.abs(a.getComponent(Math.floor(i/3),i%3)-b[i])<=near,i+': '+b[i])}
const paint=[0,.001,.02,.2,.5,.7,.9,.99,1]
test('a slim shape reads the same in half the memory',()=>{
 const g=slimGeometry(shape(paint))
 same(g.attributes.normal,[0,1,0,-1,0,0,.6,-.8,0],2e-5);same(g.attributes.color,paint,1e-5)
 assert.equal(g.attributes.color.array.BYTES_PER_ELEMENT,2);assert.equal(g.attributes.normal.array.BYTES_PER_ELEMENT,2);assert.equal(g.index.array.BYTES_PER_ELEMENT,2)
})
test('paint brighter than white is never cut off',()=>{
 const bright=[...paint.slice(0,8),1.23]
 assert.ok(slimGeometry(shape(bright)).attributes.color.array instanceof Float32Array,'a small shape may still be joined, so it keeps floats')
 const {color}=slimGeometry(shape(bright),true).attributes
 assert.ok(color instanceof HalfFloatPaint);same(color,bright,5e-4);assert.ok(color.clone() instanceof HalfFloatPaint);same(color.clone(),bright,5e-4)
})
test('an attribute that moves keeps its floats',()=>{
 const g=shape(paint);g.attributes.color.setUsage(T.DynamicDrawUsage)
 assert.ok(slimGeometry(g).attributes.color.array instanceof Float32Array)
})
