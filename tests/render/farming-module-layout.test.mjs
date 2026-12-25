import test from 'node:test'
import assert from 'node:assert/strict'
const world=['farm-motion.ts','field-shortcut.ts','fields.ts','free-farm-save.js','free-farm.ts','fruit-picking.ts','meadow.ts','orchard.ts']
const render=['crops.ts','farm-site.ts','farm-surfaces.ts','free-farm-view.ts','garden-sync.ts','joined-field.ts','meadow.ts','orchard-page.ts','orchard-view.ts']
test('farming compatibility entries expose canonical bindings, not second module instances',async()=>{
 for(const [layer,files] of [['world',world],['render',render]])for(const file of files){
  const previous=await import('../../src/'+layer+'/'+file)
  const grouped=await import('../../src/'+layer+'/farming/'+file)
  assert.deepEqual(Object.keys(previous),Object.keys(grouped),layer+'/'+file)
  for(const key of Object.keys(previous))assert.equal(previous[key],grouped[key],layer+'/'+file+'#'+key)
 }
})
