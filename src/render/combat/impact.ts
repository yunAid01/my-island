import type * as T from 'three'
import type {Body} from './woozy.ts'
/** What the fight needs to know about whoever is out hunting, once a frame. */
export type Hunter={key:string,t:number,actor:T.Object3D,armed:boolean,online:boolean,alone:boolean,ground:(x:number,z:number)=>number|null,notice:(text:string)=>void}
type Drift={x:number,z:number,fall:boolean,message:string}
/** Hooks that the fight stage fills in once it has been fetched. Until then, and for
 *  whoever never fights, a monster is drawn exactly as its own rig poses it. */
export const impact:{after?:(model:T.Group)=>void,reeling?:(model:T.Group)=>boolean,fall?:(model:T.Group)=>boolean,
 /** Runs the hearts; true on the frame a blow lands on the hunter. */
 duel?:(hunter?:Hunter)=>boolean,dizzy?:()=>number,sway?:(drift:Drift)=>Drift,pose?:(root:T.Object3D,body:Body)=>void,eat?:(root:T.Object3D)=>void}={}
