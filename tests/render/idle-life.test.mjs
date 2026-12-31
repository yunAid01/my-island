import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshStandardMaterial,MeshBasicMaterial,Scene} from 'three'
import {dyed,idleGlance,stepSquash,plush} from '../../src/render/people/idle-life.ts'
import {friend} from '../../src/render/people/friends.ts'
import {applyAvatar} from '../../src/render/people/player-avatar.ts'
import {drawnReady} from '../../src/render/avatar/arrive.ts'
import {avatars} from '../../src/world/wardrobe/avatar.ts'

test('idle glances turn the head a little, now and then, and settle back to front',()=>{
 let peak=0,front=0
 for(let t=0;t<30;t+=.05){const y=idleGlance(t,0);peak=Math.max(peak,Math.abs(y));if(Math.abs(y)<.02)front++}
 assert.ok(peak>.25&&peak<.6,'a visible but natural head turn: '+peak)
 assert.ok(front>300,'mostly faces forward')
 let apart=0
 for(let t=0;t<30;t+=.05)if(Math.abs(idleGlance(t,0)-idleGlance(t,1))>.05)apart++
 assert.ok(apart>40,'two characters do not glance in sync')
})
test('step squash keeps the body volume and is exactly neutral when standing',()=>{
 assert.deepEqual(stepSquash(0,0),{x:1,y:1})
 for(const rise of [-.02,0,.03,.06]){const s=stepSquash(rise,1);assert.ok(Math.abs(s.x*s.x*s.y-1)<1e-9);assert.ok(Math.abs(s.y-1)<.08)}
})
test('characters get a plush finish with a soft rim, patched once in place so tints keep working',()=>{
 const base=new MeshStandardMaterial({color:0x336699})

 assert.equal(plush(base,'hair'),base);assert.equal(plush(base,'cloth'),base)
 assert.equal(base.userData.plush,'hair','the first finish wins, no double patch')
 assert.ok(base.customProgramCacheKey().endsWith('plush-hair'))
 assert.equal(base.color.getHex(),0x336699)
 const basic=new MeshBasicMaterial();assert.equal(plush(basic,'cloth'),basic,'unlit face paint is left alone')
 const s=new Scene(),f=friend(s,true);let soft=0
 f.root.traverse(o=>{if(o.isMesh&&o.material.userData?.plush)soft++})
 assert.ok(soft>8,'friend meshes use the plush finish')
})
test('every character has the hosts\' soft rim and hair sheen, and keeps it through a new hair colour',async()=>{
 await drawnReady
 const {root}=friend(new Scene(),false)
 for(const id of avatars){
  applyAvatar(root,id)
  for(const name of ['play-'+id,'play-shirt-'+id])root.getObjectByName(name).traverse(o=>{
   if(o.isMesh&&o.material.isMeshStandardMaterial)assert.ok(o.material.customProgramCacheKey().includes('|plush-'),id+' '+o.name)
  })
 }
 const hair=plush(new MeshStandardMaterial({color:0x222222}),'hair'),red=dyed(hair,0xaa3322)
 assert.equal(red.color.getHex(),0xaa3322);assert.equal(red.customProgramCacheKey(),hair.customProgramCacheKey())
})
