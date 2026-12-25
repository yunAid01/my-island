import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {parts,triangles} from '../../src/render/pet-meshes.ts'
import {neighbors,residentPacked} from '../../src/render/resident-meshes.ts'
import {createResidentDecoder} from '../../src/render/studio-mesh-binary.ts'

const sha=b=>createHash('sha256').update(b).digest('hex')
test('pet topology, ids and millimetre coordinates retain the original values',()=>{
 assert.equal(Object.keys(parts).length,12)
 assert.equal(Object.keys(triangles).length,12)
 assert.equal(sha(JSON.stringify([triangles,parts])),'391a1d51d537271edd46fe2971566b280f02bbd2d4b3bd366206f989bba8f0d4')
})
test('all resident meshes and metadata decode exactly, in the original order',()=>{
 assert.equal(neighbors.length,36)
 const decode=createResidentDecoder(residentPacked)
 const raw=Buffer.concat(neighbors.map(row=>decode(row[7])))
 assert.equal(sha(raw),'e968e1d1c0be15fdfbc7486457300be3a42d05d1442ff569215858a257411987')
 assert.equal(sha(JSON.stringify(neighbors.map(row=>row.slice(0,7)))),'4f5e044af20ffe2b3c0712df414b627a8885b467f5c427ef21bb0818e7cb40e4')
})
