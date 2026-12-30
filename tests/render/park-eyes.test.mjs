import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {face} from '../../src/render/people/expression.ts'

test('Park keeps two white hand-drawn eyes without pupils at rest and when waving',()=>{
 const frames=[]
 const noop=()=>{}
 try{
  globalThis.Path2D=class{constructor(d){this.d=d}}
  globalThis.document={createElement(){
   const marks=[]
   frames.push(marks)
   const ctx={save:noop,restore:noop,translate:noop,scale:noop,fillRect:noop,stroke:noop,
    fill(path){marks.push([this.fillStyle,path.d])}}
   return {getContext:()=>ctx}
  }}
  face(new Group(),true)
  for(const i of [0,2]){
   const eyes=frames[i].filter(([color])=>color==='#fffff8')
   assert.equal(eyes.length,2)
   assert.notEqual(eyes[0][1],eyes[1][1])
   assert.ok(!frames[i].some(([color])=>color==='#251b22'))
  }
  assert.ok(!frames[1].some(([color])=>color==='#fffff8'))
 }finally{
  delete globalThis.document
  delete globalThis.Path2D
 }
})
