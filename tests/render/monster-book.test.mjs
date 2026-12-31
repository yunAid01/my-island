import test from 'node:test'
import assert from 'node:assert/strict'
import {ids,names} from '../../src/world/land/terrain.ts'
import {wildField} from '../../src/world/monsters/wild-field.ts'
import {wildMonster} from '../../src/world/monsters/roster.ts'
import {retreatStore} from '../../src/render/travel/retreat-store.ts'
import {guideLinks} from '../../src/render/quests/insect-book.ts'
import {islandPages} from '../../src/render/bestiary/pages.ts'

const field=id=>wildField(id,0)
test('도감 번호는 원정 8개 섬의 실제 몬스터 128종과 일대일로 대응한다',()=>{
 const known=new Set(),keys=new Set()
 assert.deepEqual(islandPages.map(page=>page.id),ids.slice(1))
 for(const [index,page] of islandPages.entries()){
  assert.equal(page.title,names[index+1])
  assert.equal(page.data.length,16)
  for(const {name,rank,key} of page.data){
   keys.add(key)
   const slot=field(page.id).findIndex(creature=>creature.name===name)
   assert.ok(slot>=0,name)
   assert.deepEqual(rank,wildMonster(page.id,slot))
   known.add(name)
  }
 }
 assert.equal(known.size,128)
 assert.equal(keys.size,128)
})

test('소지품·도감에만 몬스터 도감 연결, 기증 메뉴에서는 제외',t=>{
 t.after(()=>{delete globalThis.document})
 globalThis.document={createElement:()=>({setAttribute(){}})}
 assert.deepEqual(guideLinks({},false,()=>{}).map(b=>b.id),['bugGuide','monsterGuide'])
 assert.deepEqual(guideLinks({},true,()=>{}).map(b=>b.id),['bugGuide'])
 const home={defeated:[[1],[]]}
 assert.match(guideLinks(home,false,()=>{},0)[1].textContent,/1\/128/)
 assert.match(guideLinks(home,false,()=>{},1)[1].textContent,/0\/128/)
})

test('던전에서 쓰러뜨린 각 상대만 등록하고 같은 프레임을 중복 저장하지 않는다',()=>{
 const home={},saved=[]
 const store=retreatStore(null,()=>1,{state:()=>home,save:()=>saved.push(1)})
 store.defeatWave('ice',1)
 store.defeatWave('ice',1)
 store.defeatWave('ice',3)
 assert.deepEqual(home.defeated,[[],[16,19]])
 assert.equal(saved.length,2)
})
