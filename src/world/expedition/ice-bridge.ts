import {expeditionHeight} from '../travel/expedition-expansion.ts'
import {rise} from '../harbor/harbor.ts'
import {spanFor} from '../land/scale.ts'

// An arch of ice over the fjord of the ice island, just inside its mouth. It is
// newer than the paths and saved spots, so only walking knows about it.
export const bridgeHalf=1.9,bridgeLine=9.8*spanFor('ice')
const rail=.45,wade=-.39*rise,bow=1.35
export type IceBridge={west:number,east:number,z:number,low:number,high:number}
export const bedUnder=(seed:number,x:number,z:number)=>expeditionHeight('ice',x/spanFor('ice'),z/spanFor('ice'),seed)*rise
const built=new Map<number,IceBridge>()
export function iceBridge(seed:number):IceBridge{
 const known=built.get(seed);if(known)return known
 const top=(x:number)=>Math.max(...[-1,-.5,0,.5,1].map(k=>bedUnder(seed,x,bridgeLine+k*bridgeHalf)))
 // From the middle of the water walk to each bank, then on to its first crest.
 const land=(side:number)=>{
  let x=-1.4*spanFor('ice');while(bedUnder(seed,x,bridgeLine)<wade&&Math.abs(x)<60)x+=side*.25
  let best=x+side
  for(let d=1;d<=6;d+=.25)if(top(x+side*d)>top(best)+.02)best=x+side*d
  return best
 }
 const west=land(-1),east=land(1),made={west,east,z:bridgeLine,low:top(west)+.04,high:top(east)+.04}
 if(built.size>7)built.delete(built.keys().next().value!)
 built.set(seed,made);return made
}
/** Drifts of snow run down from both ends to the ground behind the crest. */
export const drift=7,fall=.42
/** Height of the snow on the arch at a place along it. */
export function bridgeTop(b:IceBridge,x:number){
 if(x<b.west)return b.low-fall*(b.west-x)
 if(x>b.east)return b.high-fall*(x-b.east)
 const u=(x-b.west)/(b.east-b.west),ease=u*u*(3-2*u)
 return b.low+(b.high-b.low)*ease+bow*Math.sin(Math.PI*u)**1.5
}
/** Undefined away from the bridge, null in the rail beside it. */
export function bridgeFloor(seed:number,x:number,z:number):number|null|undefined{
 const off=Math.abs(z-bridgeLine)
 if(off>bridgeHalf+rail||Math.abs(x)>70)return undefined
 const b=iceBridge(seed)
 if(x<b.west-drift||x>b.east+drift)return undefined
 const top=bridgeTop(b,x),bed=bedUnder(seed,x,z)
 if(off<=bridgeHalf&&(x>b.west&&x<b.east||top>bed))return Math.max(top,bed)
 if(off<=bridgeHalf)return undefined
 return top-bed>.45?null:undefined
}
