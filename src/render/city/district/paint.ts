import {soft,type Kit} from '../city-kit.ts'
import {made} from '../city-finish.ts'

// The walkable 미래도시: streets, plaza, market lane, sky garden, seaside
// promenade, the station hall on its viaduct and a skyline beyond the edges.
export const {sin,cos,PI}=Math
export const ink=0x2f4a5c,trim=0xeef3f1,stone=0xc9c3b6,paving=0xdcd6cb
export const lawn=0x9cc98a,deepLawn=0x86bb78,wood=0x9a6a48,water=0x6cc6d6
// Globes go in their own mesh so they can glow after dark (globeLights).
export const globes:[number,number][]=[]
export function bench(k:Kit,x:number,z:number,ry:number){
 const dx=cos(ry),dz=-sin(ry)
 for(const s of [-.7,.7])k.box(ink,x+dx*s,.25,z+dz*s,.08,.5,.5,ry)
 for(let i=0;i<3;i++)k.as(made.timber).geo(soft,wood,x-sin(ry)*(-.15+i*.15),.5,z-cos(ry)*(-.15+i*.15),1.7,.08,.13,ry)
 for(let i=0;i<2;i++)k.as(made.timber).geo(soft,wood,x+sin(ry)*.25,.75+i*.17,z+cos(ry)*.25,1.7,.13,.07,ry)
}
// Soft contact shade on the ground: [x, z, half-width, half-depth, darkness, turn, squareness].
// Shadow maps are off on low-spec phones, so this is what keeps props seated.
export type Blob=[number,number,number,number,number,number?,number?]
