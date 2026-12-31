import * as T from 'three'
import type {Fighter} from './move-pose.ts'
type Part={o:T.Object3D,p:T.Vector3,q:T.Quaternion,s:T.Vector3}
export type Still=Part[]
/** Everything of a figure that a blow moves, down to its boots. */
const parts=({body,head,arms,legs,grip}:Fighter)=>[body,head,...arms,grip,...legs.flatMap(l=>[l,...l.children])]
export const still=(f:Fighter):Still=>parts(f).map(o=>({o,p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()}))
export function restore(pose:Still){for(const {o,p,q,s} of pose){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s)}}
/** Draws the figure part of the way back to a pose it had. */
export function towards(pose:Still,k:number){for(const {o,p,q,s} of pose){o.position.lerp(p,k);o.quaternion.slerp(q,k);o.scale.lerp(s,k)}}
