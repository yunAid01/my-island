import test from 'node:test'
import assert from 'node:assert/strict'
import { groundMaterial } from '../../src/render/land/ground.ts'
import { islands } from '../../src/world/land/islands.ts'

test('ice reflects more sharply than sand and each mesh owns its material', () => {
  const ice = groundMaterial('ice')
  const sand = groundMaterial('desert')
  const other = groundMaterial('ice')
  assert.ok(ice.isMeshStandardMaterial)
  assert.ok(ice.roughness < sand.roughness)
  assert.equal(ice.color.getHex(), islands.ice.ground)
  assert.notEqual(ice, other)
  for (const material of [ice, sand, other]) material.dispose()
})
