import type {islandForest} from '../land/island-forest.ts'
import type {homeStand} from '../timber/stand.ts'
import type {Wire} from '../build/share.ts'
import {type Region} from '../../world/land/terrain.ts'
import type * as T from 'three'
import {type sharedGarden} from '../farming/garden-sync.ts'
import type {Walk} from '../hud/autowalk.ts'
import type {settlement} from '../../world/land/settlement.ts'
export type Host={
 forest:ReturnType<typeof islandForest>,
 garden:ReturnType<typeof sharedGarden>|null,resources?:import('../online/resource-sync.ts').SharedResources|null,
 profile:import('../online/profile.ts').Profile|null,localTransport?:boolean,
 region:()=>Region,variant:()=>number,
 people:()=>readonly {x:number,z:number}[],home:T.Scene,woods:ReturnType<typeof homeStand>,wire?:Wire|null,active:()=>number,player:()=>T.Group,
 timedUpgrade?:(i:number)=>boolean|undefined,upgradeRemaining?:(i:number)=>number|undefined,onHome:()=>boolean,reset:()=>void,notice:(v:string)=>void,walk:Walk,enter:(id:number,level:number)=>void,
 now:()=>number,freeBlocked:(x:number,z:number)=>boolean,freeVisible:()=>boolean,lens?:()=>T.Camera,tilled:(plots:readonly {x:number,z:number}[])=>void
}
export type WorkshopState=ReturnType<typeof settlement>
/** `hold`: a key kept down repeats it. */
export type CloseUp={label:string,run:()=>void,hold?:boolean}
export type OrchardMotion={slot:number,message:string}
