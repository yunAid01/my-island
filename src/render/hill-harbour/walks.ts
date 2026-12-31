import type {Joiner} from '../parts/house-kit.ts'
import {court,harbourWays,ring,stationCross,type Walk} from '../../world/homestead/harbour-walks.ts'
import {highlandLevel as y} from '../../world/homestead/highland.ts'
import {brickLane,laneSlabs} from '../highland/park/paving.ts'

const cream=0xf0dfba,teal=0x2f8f86,gold=0xe3ae58
export const brickWays=(k:Joiner,ways:readonly Walk[])=>ways.forEach(({line,half,across})=>laneSlabs(k,y+.004,line,{...brickLane,half,across,kerb:cream}))
/** All brick ways before the harbour, in one pattern with a pale edging course. */
export function harbourWalks(k:Joiner){
 brickWays(k,harbourWays)
 // The round courts lie a hair higher, so every way ends cleanly at their rim.
 for(const [o,bands,eye] of [[court,2,.95],[stationCross,1,.8]] as const){
  const wide=(o.r-.16-eye)/bands
  k.pole(brickLane.joint,o.x,y+.008,o.z,o.r-.05,.09)
  for(let b=0;b<bands;b++)laneSlabs(k,y+.022,ring(o,eye+(b+.5)*wide),{...brickLane,half:wide/2-.08,across:bands===2?3:4,kerb:cream})
  compass(k,o.x,o.z,eye)
 }
}
function compass(k:Joiner,x:number,z:number,r:number){
 k.pole(gold,x,y+.03,z,r,.09);k.pole(cream,x,y+.04,z,r-.09,.09)
 for(let i=0;i<4;i++)k.within(x,y+.083,z,{ry:i*Math.PI/4},()=>k.box(i%2?gold:teal,0,0,0,r*(i%2?1:1.7),.02,r*(i%2?.12:.17)))
 k.pole(teal,x,y+.05,z,r*.26,.1)
}
