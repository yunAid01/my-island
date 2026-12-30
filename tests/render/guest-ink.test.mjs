import test from 'node:test'
import assert from 'node:assert/strict'
import {guestInk} from '../../src/render/people/guest-ink.ts'

test('Hyoseon has a swept double lid, Hyerin has tall eyes, and both blink and greet',()=>{
 const previous=globalThis.Path2D
 globalThis.Path2D=class{constructor(d){this.d=d}}
 try{
  const draw=(role,blink=false,wave=false)=>{
   const strokes=[],eyes=[],sparkles=[],mouth=[]
   const ctx={
    save(){},restore(){},translate(){},scale(){},
    stroke(path){strokes.push(path.d)},
    fill(path){
     if(this.fillStyle==='#181318')eyes.push(path.d)
     if(this.fillStyle==='#fffdf7')sparkles.push(path.d)
     if(this.fillStyle==='#ff8779')mouth.push(path.d)
    }
   }
   guestInk(ctx,role,blink,wave)
   return {strokes,eyes,sparkles,mouth}
  }
  const a=draw(2),b=draw(3)
  assert.ok(a.strokes.length>b.strokes.length)
  assert.notDeepEqual(a.eyes,b.eyes)
  assert.deepEqual([a.mouth.length,b.mouth.length],[0,1])
  for(const role of [2,3]){
   const idle=draw(role),closed=draw(role,true),wave=draw(role,false,true)
   assert.deepEqual([idle.eyes.length,idle.sparkles.length],[2,2])
   assert.deepEqual([closed.eyes.length,closed.sparkles.length],[0,0])
   assert.deepEqual(wave.eyes,idle.eyes)
   assert.notDeepEqual(wave.mouth,idle.mouth)
  }
 }finally{
  if(previous===undefined)delete globalThis.Path2D
  else globalThis.Path2D=previous
 }
})
