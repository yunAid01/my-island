import type {BufferGeometry,Mesh,MeshBasicMaterial,Vector3} from 'three'
import type {Nibbles} from '../../../world/fishing/encounter/nibbles.ts'
import {holdScale} from './hold-size.ts'
/** The shadow under the float: how near, how big, and how long it has been fleeing. */
export type Lurk={near:number,tap:number,feint:number,side:number,size:number,flee:number}
export function lurking(){
 let last:Lurk|undefined
 return (cast:Nibbles|null,name:string|undefined,phase:string,seconds:number,now:number):Lurk|undefined=>{
  if(cast&&name&&(phase==='wait'||phase==='bite'))return last={...cast.shadow(now),side:cast.side,size:Math.min(2.4,Math.max(.62,1.25*holdScale(name))),flee:0}
  if(phase==='miss'&&last&&seconds<.8)return {...last,tap:-1,feint:0,flee:seconds}
  return last=undefined
 }
}
/** Drawn this far above the water at the float, or the next wave would swallow it. */
const swell=.15
/** Mouth to middle of the shadow outline, in its own length. */
const nose=.27
export const lurkDip=(l:Lurk|undefined)=>l&&l.tap>=0?(.12+.05*l.feint)*Math.exp(-7*l.tap)*Math.cos(9*l.tap):0
/** Lays the shadow on the water by the float, nose towards the bait. */
export function drawLurk(shadow:Mesh<BufferGeometry,MeshBasicMaterial>,l:Lurk,float:Vector3,water:number,t:number){
 const a=.7*l.side,gap=2.3*(1-l.near)+7*l.flee+nose*l.size
 shadow.position.set(float.x+Math.sin(a)*gap,water+swell,float.z+Math.cos(a)*gap)
 shadow.rotation.y=a+(l.flee>0?-Math.PI/2:Math.PI/2)+.1*Math.sin(t*6)
 shadow.scale.set(l.size,1,l.size)
 shadow.material.opacity=.5*Math.min(1,.25+l.near)*(1-l.flee/.8)
}
