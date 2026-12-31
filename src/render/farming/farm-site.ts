import {farmFields,farmPitch} from '../../world/farming/fields.ts'
import {bedSites} from '../../world/farming/meadow.ts'
import {batch,box,group} from '../pets/toys.ts'

const site={x:farmFields[1].x,z:bedSites[16]!.z},row=farmPitch.row,cream=0xfff0c5
/** The mown squares and stakes behind the front row in the east. */
export function farmSite(parent:Parameters<typeof group>[0]){
 const pins=group(parent,site.x,0,site.z)
 pins.name='east-pins'
 // Freshly mown borders outline all twelve working squares, below eventual crop beds.
 for(const col of [-1.5,-.5,.5,1.5])for(const line of [-1,0,1]){
  const x=col*farmPitch.col,z=line*row
  for(const s of [-1,1]){
   box(pins,0xa7d958,x+s*1.15,.012,z,.158,.024,2.5)
   box(pins,0xa7d958,x,.012,z+s*1.25,2.2,.024,.12)
  }
 }
 for(const s of [-1,1])for(const j of [-2,-1,0,1,2]){
  const x=j*2.65
  box(pins,0xae713e,x,.133,s*6-1.35,.21,.266,.21)
  box(pins,cream,x,.27,s*6-1.35,.232,.074,.232)
 }
 for(const s of [-1,1])for(const j of [-1,1]){
  box(pins,0xae713e,s*5.3,.133,j*2-1.35,.21,.266,.21)
  box(pins,cream,s*5.3,.27,j*2-1.35,.232,.074,.232)
 }
 batch(pins)
}
