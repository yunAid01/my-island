import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {parts,triangles} from '../../src/render/pets/pet-meshes.ts'

const sha=b=>createHash('sha256').update(b).digest('hex')
test('pet topology, ids and millimetre coordinates retain the original values',()=>{
 assert.equal(Object.keys(parts).length,12)
 assert.equal(Object.keys(triangles).length,12)
 assert.equal(sha(JSON.stringify([triangles,parts])),'391a1d51d537271edd46fe2971566b280f02bbd2d4b3bd366206f989bba8f0d4')
})
