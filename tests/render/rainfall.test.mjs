import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {rainStrength,weatherClock} from '../../src/world/sky/island-weather.ts'
import {rainfall} from '../../src/render/sky/snowfall.ts'
import {ids} from '../../src/world/land/terrain.ts'

test('rain is an Amazon shower only and follows shared deterministic weather clock',()=>{
 for(const id of ids.filter(p=>p!=='amazon'))for(let t=0;t<150;t++)assert.equal(rainStrength(id,t),0)
 assert.equal(rainStrength('amazon',40),0)
 assert.ok(rainStrength('amazon',45)>.9)
 assert.equal(rainStrength('amazon',65),0)
 for(let t=0;t<500;t+=.5)assert.equal(rainStrength('amazon',t),rainStrength('amazon',t+weatherClock))
})
test('rain streaks are world-space, fall downward and are hidden outside a shower',()=>{
 const scene=new T.Scene(),{lines,tick}=rainfall(scene,false)
 const read=()=>Array.from(lines.geometry.attributes.position.array)
 assert.equal(lines.visible,false)
 tick(20,0,0,1);const a=read()
 tick(20,7,-5,1);const b=read()
 assert.equal(lines.visible,true)
 let stable=0
 for(let i=0;i<a.length;i+=6){
  if(Math.abs(a[i])>16||Math.abs(a[i+2])>16)continue
  assert.deepEqual(a.slice(i,i+6),b.slice(i,i+6));stable++
  assert.ok(a[i+4]>a[i+1])
 }
 assert.ok(stable>45)
 assert.deepEqual(lines.position.toArray(),[0,0,0])
 tick(20.02,7,-5,1);const c=read()
 for(let i=0;i<b.length;i+=6){
  if(b[i+1]<-.7||Math.abs(b[i]-7)>25||Math.abs(b[i+2]+5)>25)continue
  assert.ok(c[i+1]<b[i+1]);assert.ok(Math.abs(c[i]-b[i])<.1)
 }
 tick(20,7,-5,0);assert.equal(lines.visible,false)
})
