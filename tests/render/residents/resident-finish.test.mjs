import test from 'node:test'
import assert from 'node:assert/strict'
import {Color,Group} from 'three'
import {neighborModel} from '../../../src/render/residents/visual/neighbor-model.ts'
import {residents} from '../../../src/world/residents/roster/neighbors.ts'

test('all resident dyes share one woven fabric, with smoother shoes, hair and swimwear',()=>{
 const weaves=new Set(),haircuts=new Set(),shoes=new Set()
 for(const spec of residents.flat()){
  const {root}=neighborModel(new Group(),spec)
  const outfit=root.getObjectByName('neighbor-outfit')
  const hair=root.getObjectByName('neighbor-hair'),shoe=root.getObjectByName('sole-l')
  haircuts.add(hair.material)
  shoes.add(shoe.material)
  if(spec.outfit==='swim'){
   assert.equal(outfit.material.map,null)
   assert.ok(outfit.material.roughness<.75)
   continue
  }
  weaves.add(outfit.material)
  assert.ok(hair.material.roughness<outfit.material.roughness)
  assert.ok(shoe.material.roughness<outfit.material.roughness)
  const {map}=outfit.material
  assert.ok(map?.generateMipmaps)
  const {uv,uv1,position,color}=outfit.geometry.attributes
  assert.equal(map.channel,1)
  assert.equal(uv.count,position.count)
  assert.equal(uv1.count,position.count)
  assert.ok(uv1.array.every(v=>v>=0&&v<=1))
  // A neutral swatch covers the neck even though it shares the body mesh.
  const {width,height,data}=map.image
  const texel=i=>4*(Math.floor(uv1.getX(i)*width)+width*Math.floor(uv1.getY(i)*height))
  const dyes=new Set()
  for(let i=0;i<position.count;i++){
   const dye=new Color().fromBufferAttribute(color,i).getHex()
   dyes.add(dye)
   if(dye===0xffe6c7)assert.deepEqual([...data.slice(texel(i),texel(i)+3)],[255,255,255])
  }
  assert.ok(dyes.has(spec.top)&&dyes.has(spec.bottom))
 }
 for(const group of [weaves,haircuts,shoes])assert.equal(group.size,1)
})

test('a curved highlight shapes the hair without repainting the ears or animated face',()=>{
 for(const [spec] of residents){
  const {root}=neighborModel(new Group(),spec)
  const hair=root.getObjectByName('neighbor-hair'),face=root.getObjectByName('neighbor-face')
  const {color,position}=hair.geometry.attributes
  const colors=new Set()
  for(let i=0;i<position.count;i++)colors.add(new Color().fromBufferAttribute(color,i).getHex())
  assert.ok(colors.size>20,spec.name)
  assert.ok(colors.has(0xffe6c7)&&colors.has(0xf7b687))
  assert.equal(face.geometry.attributes.uv1,undefined)
  assert.equal(face.material.map,null)
 }
})
