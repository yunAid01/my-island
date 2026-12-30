import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Expedition } from '../src/world/travel/expedition.ts'
import { islands } from '../src/world/land/islands.ts'

const trip = new Expedition()
test('both players see the same expedition across sessions', () => {
  assert.deepEqual(trip.plan('lava', 91), new Expedition().plan('lava', 91))
})
test('eight distinct habitats, each with its own landmark and fish pool', () => {
  const ids = Object.keys(islands)
  assert.equal(ids.length, 8)
  const plans = ids.map(id => trip.plan(id, 0))
  assert.equal(new Set(plans.map(p => p.landmark)).size, 8)
  assert.equal(new Set(plans.flatMap(p => p.fish)).size, 24)
})
for (const id of Object.keys(islands)) {
  test(id + ' varies its route without losing its identity', () => {
    const routes = new Set()
    for (let seed = 0; seed < 100; seed++) {
      const p = trip.plan(id, seed)
      assert.equal(p.landmark, islands[id].landmark)
      assert.equal(new Set(p.route).size, 3)
      assert.ok(p.route.every(site => islands[id].sites.includes(site)))
      routes.add(p.route.join('/'))
    }
    assert.ok(routes.size >= 12)
  })
}
test('invalid seeds and unknown habitats cannot silently start a trip', () => {
  for (const seed of [-1, NaN, 1.5, 2 ** 32]) assert.throws(() => trip.plan('lava', seed))
  assert.throws(() => trip.plan('home', 1))
})
