import test from 'node:test'
import assert from 'node:assert/strict'

const paths=[
 ['neighbors','neighbors'],
 ['neighbor-model','visual/neighbor-model'],
 ['neighbor-props','visual/neighbor-props'],
 ['residents','visual/residents'],
 ['cottage-floor','home/cottage-floor'],
 ['cottage-visit','home/cottage-visit'],
 ['neighbor-cottage','home/neighbor-cottage'],
 ['botta','botta/botta']
]
test('resident render compatibility paths share canonical implementation bindings',async()=>{
 for(const [name,canonical] of paths){
  const legacy=await import('../../src/render/'+name+'.ts')
  const current=await import('../../src/render/residents/'+canonical+'.ts')
  assert.deepEqual(Object.keys(legacy),Object.keys(current),name)
  for(const key of Object.keys(legacy))assert.equal(legacy[key],current[key],name+'::'+key)
 }
})