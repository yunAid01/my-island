import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

for(const name of ['friends','expression','rider','outfit','walker','portrait','companion','community','monster','rare','life','carvings','ride','steeds','transport']){
 test(name+' uses authored contours even before batching',()=>{
  const src=readFileSync(new URL('../src/render/'+name+'.ts',import.meta.url),'utf8')
  assert.doesNotMatch(src,/from ['"]\.\/forms\.ts|\boval\b|\.(?:ellipse|arc)\(|(?:Sphere|Torus|Circle|Cylinder|Capsule|Cone|Lathe)Geometry\b/)
 })
}
