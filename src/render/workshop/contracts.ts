import type {islandForest} from '../island-forest.ts'
import {type Region} from '../../world/terrain.ts'
import type * as T from 'three'
import {type sharedGarden} from '../farming/garden-sync.ts'
import type {Walk} from '../autowalk.ts'
import type {Point} from '../../world/farming/free-farm.ts'
import type {settlement} from '../../world/settlement.ts'
export type Host={
 forest:ReturnType<typeof islandForest>,
 garden:ReturnType<typeof sharedGarden>|null,
 profile:import('../profile.ts').Profile|null,
 region:()=>Region,variant:()=>number,
 people:()=>readonly {x:number,z:number}[],home:T.Scene,orchard:T.Group[],active:()=>number,player:()=>T.Group,
 onHome:()=>boolean,reset:()=>void,notice:(v:string)=>void,walk:Walk,enter:(id:number,level:number)=>void,
 now:()=>number,freeBlocked:(x:number,z:number)=>boolean,freeVisible:()=>boolean,tilled:(plots:readonly Point[])=>void
}
export type WorkshopState=ReturnType<typeof settlement>
export type CloseUp={label:string,run:()=>void}
export type OrchardMotion={slot:number,message:string}
