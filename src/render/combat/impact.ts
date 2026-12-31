import type * as T from 'three'
import type {FightPose} from '../../world/combat/fight-pose.ts'
import type {Body} from './woozy.ts'
import type {Weapon} from '../../world/forge/equipment.ts'
/** What the fight needs to know about whoever is out hunting, once a frame. */
export type Hunter={key:string,t:number,actor:T.Object3D,armed:boolean,online:boolean,alone:boolean,ground:(x:number,z:number)=>number|null,notice:(text:string)=>void}
type Drift={x:number,z:number,fall:boolean,message:string,hold?:boolean}
/** Hooks that the fight stage fills in once it has been fetched. Until then, and for
 *  whoever never fights, a monster is drawn exactly as its own rig poses it. */
export const impact:{after?:(model:T.Group)=>void,reeling?:(model:T.Group)=>boolean,
 /** Whether it is still going down. `fresh` starts it for a monster that somebody else has beaten. */
 fall?:(model:T.Group,fresh?:boolean)=>boolean,
 /** Runs the hearts; true on the frame a blow lands on the hunter. */
 duel?:(hunter?:Hunter)=>boolean,dizzy?:()=>number,sway?:(drift:Drift)=>Drift,pose?:(root:T.Object3D,body:Body)=>void,eat?:(root:T.Object3D)=>void,hurting?:(root:T.Object3D)=>boolean,
 /** Chooses the stroke of a swing that is just beginning, before anybody is told of it. */
 begin?:(root:T.Object3D,weapon:Weapon,relic?:string)=>void,
 /** Brings a figure back from its last blow to the way it carries the weapon. */
 settle?:(root:T.Object3D)=>void,
 /** The fight as friends should see it, what a friend told of theirs, and the least health anybody saw left. */
 report?:()=>FightPose|undefined,friend?:(root:T.Object3D,fight:FightPose|undefined)=>void,left?:(slot:number,life:number)=>number}={}
