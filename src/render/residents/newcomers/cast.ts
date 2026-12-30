import type {Region} from '../../../world/land/terrain.ts'
import type {Newcomer} from './kit.ts'
import {lava,ice} from './cast-lava-ice.ts'
import {desert,amazon} from './cast-desert-amazon.ts'
import {sky,deep} from './cast-sky-deep.ts'
import {moon,squirrel} from './cast-moon-squirrel.ts'
// Six more people for every travel island, so that with the four who have
// always lived there each island counts ten. The first four keep their names,
// faces, houses and saved numbers; nobody here is written into a save.
export const cast:Record<Exclude<Region,'home'>,readonly Newcomer[]>={lava,ice,desert,amazon,sky,deep,moon,squirrel}
