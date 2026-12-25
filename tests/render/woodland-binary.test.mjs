import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {deflateSync} from 'node:zlib'
import {decodeWoodland} from '../../src/render/woodland-binary.ts'
import {woodlandData} from '../../src/render/woodland-data.ts'

test('lossless woodland packing preserves every baseline mesh byte',()=>{
 const original={
  maple:[44468,'11e7fb0b3d867db1fb37798343c6b20be8e3e7311a40943b9accfa6bf5cd2e24'],
  willow:[52820,'1e4c08ad42f48036c6afc58806f3da3da08b763405cdd2707acb6eac122d72be'],
  pine:[19865,'90d99e4eeced1ddeb73898ed22b18188a26f941e1693d5be2223bb36281a984b'],
  birch:[36497,'75bb258c5a2bd7d8bc5cb9f2d045d0073178ea809847ec79e395fe263af6d998'],
 }
 for(const [name,encoded] of Object.entries(woodlandData)){
  const decoded=decodeWoodland(encoded)
  assert.equal(encoded[0],'~',name)
  assert.equal(decoded.length,original[name][0],name)
  assert.equal(createHash('sha256').update(decoded).digest('hex'),original[name][1],name)
  assert.deepEqual(decodeWoodland(deflateSync(decoded).toString('base64')),decoded)
 }
})

