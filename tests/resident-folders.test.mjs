import test from 'node:test'
import assert from 'node:assert/strict'

// Old public paths must resolve to the exact ESM bindings, not duplicate state.
const paths=[
 ['neighbors','roster/neighbors'],
 ['neighbor-walk','life/neighbor-walk'],
 ['villager-motion','life/villager-motion'],
 ['conversation','dialogue/conversation'],
 ['cottage-plan','home/cottage-plan'],
 ['botta-village','botta/botta-village']
]
test('resident world compatibility paths share canonical implementation bindings',async()=>{
 for(const [name,canonical] of paths){
  const legacy=await import('../src/world/'+name+'.ts')
  const current=await import('../src/world/residents/'+canonical+'.ts')
  assert.deepEqual(Object.keys(legacy),Object.keys(current),name)
  for(const key of Object.keys(legacy))assert.equal(legacy[key],current[key],name+'::'+key)
 }
})