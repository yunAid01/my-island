import test from 'node:test'
import assert from 'node:assert/strict'
import {phenomenon} from '../src/world/talk/community.ts'
import {ids} from '../src/world/land/terrain.ts'
import {spanFor} from '../src/world/land/scale.ts'

test('there are long, irregular breaks between events and a separate rhythm on every island',()=>{
 const rhythms=new Set()
 for(const id of ids.filter(i=>!['moon','home'].includes(i))){
  const starts=[],gaps=[]
  let active=false,affected=0
  for(let t=0;t<1800;t+=.25){
   const e=phenomenon(id,t,0,0),visible=!!e.message
   if(visible&&!active)starts.push(t)
   if(visible)affected+=.25
   if(!visible)assert.ok(!e.fall&&!e.x&&!e.z)
   active=visible
  }
  for(let i=1;i<starts.length;i++)gaps.push(starts[i]-starts[i-1])
  assert.ok(starts.length>=8&&starts.length<=23,id+' count '+starts.length)
  assert.ok(affected<110,id+' active seconds '+affected)
  assert.ok(Math.min(...gaps)>60&&new Set(gaps).size>3,id+' spacing')
  rhythms.add(gaps.join())
 }
 assert.equal(rhythms.size,7)
})
test('volcanic knockdown is limited to the crater and sand is a gentle push',()=>{
 assert.ok(!phenomenon('lava',1,0,8*spanFor('lava')).fall)
 assert.ok(phenomenon('lava',1,0,-2*spanFor('lava')).fall)
 assert.ok(phenomenon('desert',2,0,0).x<.24)
})
