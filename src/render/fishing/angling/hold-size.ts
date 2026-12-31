import {fish} from '../../../world/fishing/catalog/fishing.ts'
import {livery} from '../catalog/fish-livery.ts'
const sizes=new Map<string,number>(fish.map(f=>[f.name,f.size]))
// Broad bodies stop growing sooner, so the angler stays in the picture.
const widest:Partial<Record<ReturnType<typeof livery>['kind'],number>>={ray:1.25,puffer:1.4,angler:1.45,flat:1.55,horse:1.2,bream:1.7,eel:2.6,gar:2.4}
/** How large a landed fish is held up. Every model is about 1.3 long, so 1 is a
 *  fish of some 80 cm. The curve is flatter than life: a minnow can still be made
 *  out in the palms, and a basking shark still fits between two arms and a screen. */
export function holdScale(name:string,cm=sizes.get(name)??50){
 return Math.min(widest[livery(name,0).kind]??1.95,Math.max(.36,.8*Math.sqrt(Math.max(1,cm)/50)))
}
/** Clear of the big round head: small fry a little out in the palms, large ones further. */
export const holdOffset=(scale:number)=>({y:-.05*Math.max(0,scale-1),z:.12+.2*Math.max(0,scale-.8)})
/** How much further back the camera stands to fit it, for the catch portrait. */
export const holdRoom=(scale:number)=>1+.34*Math.max(0,scale-1.15)
