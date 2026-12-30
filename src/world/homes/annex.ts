import type {Settlement} from '../land/settlement.ts'

// The shared annex is gone. Whoever had built one gets its price back, and the
// furniture left inside returns to their stock. Old saves stay valid.
export function retireAnnex(s:Pick<Settlement,'built'|'wood'|'miles'|'furnitureRooms'>){
 const rooms=s.furnitureRooms
 if(!s.built&&!rooms?.['2.0'])return false
 if(rooms)s.furnitureRooms=Object.fromEntries(Object.entries(rooms).filter(([key])=>key!=='2.0'))
 if(s.built){
  s.wood=Math.min(Number.MAX_SAFE_INTEGER,s.wood+9);s.miles=Math.min(Number.MAX_SAFE_INTEGER,s.miles+120)
  s.built=false
 }
 return true
}
