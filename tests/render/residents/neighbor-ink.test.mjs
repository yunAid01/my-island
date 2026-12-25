import test from 'node:test'
import assert from 'node:assert/strict'
import {residents} from '../../../src/world/residents/roster/neighbors.ts'
import {drawPortrait} from '../../../src/render/residents/visual/neighbor-ink.ts'

test('each home resident keeps a different eye contour even during speech and after blinking',()=>{
 const old=globalThis.Path2D
 globalThis.Path2D=class {constructor(path){this.path=path}}
 try{
  const eyes=(spec,blink,speech)=>{
   const shapes=[]
   const ctx={save(){},restore(){},translate(){},rotate(){},scale(){},beginPath(){},
    ellipse(){},stroke(){},fill(p){if(p?.path&&this.fillStyle==='#211a22')shapes.push(p.path)}}
   drawPortrait(ctx,spec,blink,speech)
   return shapes
  }
  const styles=new Set()
  for(const [spec] of residents){
   const open=eyes(spec,false,false)
   assert.ok(open.length>=2,spec.name)
   assert.deepEqual(eyes(spec,false,true),open)
   assert.notDeepEqual(eyes(spec,true,false),open)
   styles.add(open.join(' '))
  }
  assert.equal(styles.size,5)
 }finally{globalThis.Path2D=old}
})
