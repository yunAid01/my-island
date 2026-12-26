import type * as T from 'three'
import {emotionDuration,validEmotion,type Emotion} from '../../world/reactions/reaction.ts'
import {reactionFace,reactionTarget,clearReaction} from './reaction-face.ts'
const states=new WeakMap<T.Object3D,{kind:Emotion,expires:number,target:T.Mesh}>()
export const supportsLocalReaction=(root:T.Object3D)=>!!reactionTarget(root)
export function startLocalReaction(root:T.Object3D,kind:Emotion,now=Date.now()){
 const target=reactionTarget(root)
 if(!validEmotion(kind)||!target||!Number.isFinite(now))return false
 const old=states.get(root);if(old&&old.target!==target)clearReaction(old.target)
 states.set(root,{kind,expires:now+emotionDuration,target});return true
}
export function drawLocalReaction(root:T.Object3D,park:boolean,now=Date.now()){
 const state=states.get(root);if(!state)return
 if(now>=state.expires||reactionTarget(root)!==state.target){states.delete(root);clearReaction(state.target);return}
 reactionFace(root,state.kind,park)
}
