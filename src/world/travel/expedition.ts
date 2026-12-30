import { islands, type IslandId } from '../land/islands.ts'

// Both clients must use the same catalog and route version.
export class Expedition {
  plan(id: IslandId, seed: number) {
    if (!Object.hasOwn(islands, id)) throw new RangeError('Unknown island')
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff)
      throw new RangeError('Expected a uint32 seed')
    const habitat = islands[id]
    const sites = [...habitat.sites]
    let state = seed
    const route = Array.from({ length: 3 }, () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0
      const index = (state >>> 8) % sites.length
      return sites.splice(index, 1)[0]!
    })
    return { version: 1, id, seed, route, ...habitat }
  }
}
