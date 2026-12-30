import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {fishForms} from '../../src/render/fishing/fish-forms.ts'
import {patterns} from '../../src/render/parts/patterns.ts'
import {faunaData} from '../../src/render/wildlife/fauna-data.ts'

function digest(records){
 const hash=createHash('sha256')
 for(const [name,record] of Object.entries(records)){
  hash.update(name).update(new Uint8Array([0]))
  const text=typeof record==='string'?record:record[1]
  if(typeof record!=='string')hash.update(String(record[0])).update(new Uint8Array([0]))
  hash.update(Buffer.from(text,'base64'))
 }
 return hash.digest('hex')
}
test('all original fish, portrait and fauna identifiers, ring counts and mesh bytes survive exact packing',()=>{
 assert.equal(digest(fishForms),'fb62dfb12423c5df61357ff5bb54b69573c057b47a892d76e26f2354dabc6632')
 assert.equal(digest(patterns),'2b6890af238bf1f527beb18e85932098aa0a4117fb6fbbf4d2c3160a7a96f805')
 assert.equal(digest(faunaData),'986ba4aa78d0cee5033b408cf2c0bf030af9cd1ac604b58045fa33d0473908e5')
 assert.equal(digest(patterns),'2b6890af238bf1f527beb18e85932098aa0a4117fb6fbbf4d2c3160a7a96f805')
})
