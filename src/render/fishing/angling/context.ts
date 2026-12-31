import type {Specialty,Weather} from '../../../world/gear-dungeon/specialty-craft.ts'
import type * as T from 'three'
import type {Walk} from '../../hud/autowalk.ts'
import type {Region} from '../../../world/land/terrain.ts'

// What the island lends to fishing.
export type Context={
 localLava?:()=>boolean,localTank?:boolean,
 specialty?:()=>{rod?:Specialty,float?:Specialty,weather:Weather}|undefined,
 saveInventory:()=>boolean,findPlant:(kind:'flower'|'mushroom')=>void,holdNet:(tool:'net'|'bugnet')=>void,
 mirror:(host:HTMLElement)=>void,
 profile:import('../../online/profile.ts').Profile|null,equip:(host:HTMLElement)=>void,
 active:()=>number,players:readonly T.Group[],region:()=>Region,seed:()=>number,
 reset:()=>void,notice:(s:string)=>void,now:()=>number,worldTime:()=>number,walk:Walk,restock:()=>void,bait:()=>boolean,aquarium?:{inside:()=>boolean,enter:()=>void},recordCatch:()=>void,inventory:()=>import('../../../world/land/settlement.ts').Settlement
}
