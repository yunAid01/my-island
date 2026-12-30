import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {decodeAtelierGroup} from '../../src/render/atelier/atelier-groups.ts'
import {holiday} from '../../src/render/plants/festive-data.ts'
import {meadow} from '../../src/render/land/meadow-data.ts'
import {solstice} from '../../src/render/plaza/plaza-data.ts'
import {parkProps} from '../../src/render/park/park-props-data.ts'

// Captured from original independently compressed decoded mesh byte records at 1b307c19.
test('secondary grouped meshes match all original positions, normals, paint and indices byte-for-byte',()=>{
 const hash=createHash('sha256')
 for(const dataset of [holiday,meadow,solstice,parkProps])for(const name of Object.keys(dataset).sort()){
  hash.update(name+'\0');hash.update(decodeAtelierGroup(dataset[name]))
 }
 assert.equal(hash.digest('hex'),'48462e962a96949e4f73a7a5df7e85af01fddcb7c2437d38d7b0f87604ece437')
})
