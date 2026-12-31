import type {Group} from 'three'
import type {Newcomer} from '../../world/monsters/roster.ts'

// The kinds that came later are fetched when an island first needs them; until then their place stays empty.
let arrivals:typeof import('../field-creatures/newcomers/rig.ts')|undefined,coming:Promise<void>|undefined
export const newcomersReady=()=>coming??=import('../field-creatures/newcomers/rig.ts').then(m=>{arrivals=m},()=>{coming=undefined})
export function newcomer(model:Group,kind:Newcomer,air:boolean,braces:(brace:()=>void)=>void){
 let pose:((t:number,phase:number)=>number)|undefined,asked=-Infinity
 return (t:number,phase:number)=>{
  if(!pose){
   if(!arrivals){if(!(t-asked<5)){asked=t;void newcomersReady()}return air?1.448:0}
   const rig=arrivals.newcomerRig(model,kind);braces(rig.brace);pose=rig.pose
  }
  return pose(t,phase)
 }
}
