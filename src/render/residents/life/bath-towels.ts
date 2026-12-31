import type * as T from 'three'
type Sitting={y?:number|undefined,sit?:boolean|undefined}
/** In up to the shoulders; at the foot bath one only sits by the water. */
export const inBath=(p:Sitting)=>!!p.sit&&p.y!==undefined&&p.y<0
// Their legs are shorter than a player's, so they sit a little higher in the water.
export const floats=(p:Sitting)=>inBath(p)?p.y!+.3:p.y
type Rig={root:T.Object3D,head:T.Object3D}
// A folded towel for the head of everybody in the water. The bath house's
// linen is only fetched when somebody first gets in.
export function bathTowels(){
 let linen:typeof import('../../bathhouse/wear.ts')['headTowel']|undefined,asked=false
 return (rig:Rig,on:boolean)=>{
  if(!linen){if(on&&!asked){asked=true;void import('../../bathhouse/wear.ts').then(m=>{linen=m.headTowel}).catch(()=>{asked=false})}return}
  linen(rig.head,on)
 }
}
