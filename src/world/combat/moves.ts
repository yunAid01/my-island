import {rarePlans} from '../forge/rare-weapons.ts'
import type {Weapon} from '../forge/equipment.ts'
import type {IslandId} from '../land/islands.ts'
import type {Move,Style} from './moves/key.ts'
import {plainSpear,plainSword} from './moves/plain.ts'
import {amazonSword,lavaSword} from './moves/wild-swords.ts'
import {desertSword,moonSword} from './moves/dancing-swords.ts'
import {iceSpear,skySpear} from './moves/weather-spears.ts'
import {deepSpear,squirrelSpear} from './moves/playful-spears.ts'
export type {Key,Move,Style} from './moves/key.ts'

const sets:Record<Style,readonly Move[]>={sword:plainSword,spear:plainSpear,lava:lavaSword,amazon:amazonSword,desert:desertSword,moon:moonSword,
 sky:skySpear,ice:iceSpear,deep:deepSpear,squirrel:squirrelSpear}
export const moves:readonly Move[]=Object.values(sets).flat()
/** Every weapon has a set of its own, so changing weapons changes the whole way of fighting. */
export const movesOf=(style:Style)=>sets[style]
export const styleOf=(weapon:Weapon,relic?:string):Style=>relic&&Object.hasOwn(rarePlans,relic)&&rarePlans[relic as IslandId].type===weapon?relic as IslandId:weapon
/** Which move follows: a quick second press goes on with the set, and a pause starts at a fresh place. */
export function nextMove(style:Style,last:{index:number,at:number}|undefined,now:number){
 return last&&now-last.at<30?(last.index+1)%movesOf(style).length:0
}
