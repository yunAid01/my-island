import {offFarm} from '../farming/fields.ts'
import {smooth} from '../smooth.ts'
import {depthAt} from '../land/basins.ts'
import {nearGardenLane} from '../talk/community.ts'
import {deck} from '../fair/deck.ts'
import {districtLane} from '../harbor/harbor-district.ts'
import {harbor,onPier,rise} from '../harbor/harbor.ts'
import {onHallCourt} from '../harbor-town/cape-halls.ts'
import {onQuay} from '../harbor-town/quay.ts'
import {marketReserved} from './high-street.ts'
import {ground} from '../travel/journey.ts'
import {span,spanFor} from '../land/scale.ts'
import {peaks,rim} from '../sky/sky.ts'
import {height,type Region} from '../land/terrain.ts'
import {plazaTree} from '../land/walk.ts'
import {inPlaza} from './plaza.ts'

// Walking supports planks and shallow pools; scenery roots need actual soil.
// Keep the entire footprint above the maximum ordinary sea swell and off decks.
export function drySoil(id:Region,seed:number,x:number,z:number,radius=.22){
 const unit=spanFor(id),port=harbor(id,seed),center=ground(id,seed,x,z)
 if(center===null)return false
 for(const dx of [-radius,0,radius])for(const dz of [-radius,0,radius]){
  const u=x+dx,v=z+dz,a=u/unit,b=v/unit
  if(depthAt(id,u,v)||deck(id,seed,u,v)!==null||onPier(port,u,v))return false
  const floor=ground(id,seed,u,v)
  if(floor===null||Math.abs(floor-center)>.48)return false
  if(id==='sky'){
   if(!peaks.some(([cx,cz,r])=>Math.hypot(a-cx,b-cz)<r*rim(Math.atan2(b-cz,a-cx),seed*2.4+cx+cz)-.12))return false
  }else{
   const h=height(id,a,b,seed)
   if(id!=='deep'&&h<-.53||Math.abs(floor-h*rise)>.18)return false
  }
 }
 return true
}

// Match the garden-walk centre lines, curved promenade and civic road widths.
// A small allowance includes the stone edging; margin is the prop radius.
export function homePath(x:number,z:number,margin=0){
 const a=Math.abs(x)
 return onQuay(x,z)||onHallCourt(x,z,margin)||districtLane(x,z,1.25+margin)||marketReserved(x,z,.1+margin)||nearGardenLane(x,z,1.2+margin)||
  (z>=plazaTree.z-margin&&z<=.3+margin&&a<1.49+margin)||
  (z>=.33*span-margin&&z<=8.57*span+margin&&Math.abs(x-.55*span*Math.sin(z/span/1.5))<1.96-.64*smooth(47,54,z)+margin)||
  inPlaza(x,z,margin)
}

export function habitatPlacement(id:Region,seed:number,x:number,z:number){
 return !(id==='home'&&homePath(x,z,.22))&&drySoil(id,seed,x,z)
}

// Correct one legacy flower's visible footprint, without mutating the seeded
// habitat array (whose entire coordinate order is guarded by a save test).
export const dragonflyFlower={slot:364,x:2.65,z:30.42} as const
export function habitatAnchor(id:Region,seed:number,slot:number,x:number,z:number){
 if(id!=='home'||seed!==0)return {x,z}
 if(slot===dragonflyFlower.slot&&Math.abs(x-1.57)<.05&&Math.abs(z-30.42)<.05)return dragonflyFlower
 return offFarm(x,z)
}
