import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {enamel,enamelGroups} from '../../src/render/atelier-data.ts'
import {createGroupDecoder,decodeBase85} from '../../src/render/atelier-groups.ts'

test('Python base85 partial and complete blocks decode exactly',()=>{
 assert.deepEqual(decodeBase85('0RjU'),new Uint8Array([1,2,3]))
 assert.deepEqual(decodeBase85('00000'),new Uint8Array([0,0,0,0]))
})
test('grouped atelier mesh records retain exact original bytes and names',()=>{
 const read=createGroupDecoder(enamelGroups),hash=createHash('sha256')
 assert.equal(Object.keys(enamel).length,46)
 for(const [name,range] of Object.entries(enamel))hash.update(name).update(new Uint8Array([0])).update(read(range))
 assert.equal(hash.digest('hex'),'2d633f542729de4d404a98107ac9eb47aa043240a90752a6127bb894e321018f')
 // Reverse order crosses and reopens every lazy decode group.
 for(const range of Object.values(enamel).reverse())assert.deepEqual(read(range),createGroupDecoder(enamelGroups)(range))
})
