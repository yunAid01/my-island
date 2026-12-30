import { MeshStandardMaterial } from 'three'
import { islands, type IslandId } from '../../world/land/islands.ts'

/** Caller owns the material and disposes it when unloading the island. */
export function groundMaterial(id: IslandId): MeshStandardMaterial {
  const { ground, roughness } = islands[id]
  return new MeshStandardMaterial({ color: ground, roughness, metalness: 0 })
}
