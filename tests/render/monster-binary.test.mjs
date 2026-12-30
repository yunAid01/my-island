import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {moulds} from '../../src/render/monsters/monster-data.ts'
import {decodeMonster} from '../../src/render/monsters/monster-binary.ts'

test('every monster mould id and original mesh byte remains unchanged',()=>{
 const hash=createHash('sha256')
 assert.equal(Object.keys(moulds).length,17)
 for(const [name,id] of Object.entries(moulds))hash.update(name).update(new Uint8Array([0])).update(decodeMonster(id))
 assert.equal(hash.digest('hex'),'23e8392bb223beb01e71afe0511bb6de5570b17ff5b199750844b9a9e324d9b3')
})
