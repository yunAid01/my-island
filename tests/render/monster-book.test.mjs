import test from 'node:test'
import assert from 'node:assert/strict'
import {ids,names} from '../../src/world/terrain.ts'
import {settle} from '../../src/world/community.ts'
import {fieldMonster} from '../../src/world/field-monsters.ts'
import {guideLinks} from '../../src/render/insect-book.ts'
import {islandPages} from '../../src/render/bestiary/pages.ts'

test('도감은 발견 여부와 무관하게 원정 8개 섬의 실제 몬스터 64종을 한 번씩 보여준다',()=>{
 const known=new Set()
 assert.deepEqual(islandPages.map(page=>page.id),ids.slice(1))
 for(const [index,page] of islandPages.entries()){
  assert.equal(page.title,names[index+1])
  assert.equal(page.data.length,8)
  const {wild}=settle(page.id,17)
  for(const {name,rank} of page.data){
   const slot=wild.findIndex(creature=>creature.name===name)
   assert.ok(slot>=0,name)
   assert.deepEqual(rank,fieldMonster(page.id,slot))
   known.add(name)
  }
 }
 assert.equal(known.size,64)
})

test('소지품·도감에만 몬스터 도감 연결, 기증 메뉴에서는 제외',t=>{
 t.after(()=>{delete globalThis.document})
 globalThis.document={createElement:()=>({setAttribute(){}})}
 assert.deepEqual(guideLinks({},false,()=>{}).map(b=>b.id),['bugGuide','monsterGuide'])
 assert.deepEqual(guideLinks({},true,()=>{}).map(b=>b.id),['bugGuide'])
})
