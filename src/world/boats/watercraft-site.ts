import {waterparkCabin} from '../waterpark/waterpark.ts'
// The shop door faces the dry promenade, not the adjacent swimming pool.
export const watercraftSite={x:waterparkCabin.x,z:waterparkCabin.back-.48} as const
export function nearBoatClubDoor(x:number,z:number){
 return Math.abs(x-watercraftSite.x)<.85&&z>=waterparkCabin.back-.85&&z<waterparkCabin.back
}
