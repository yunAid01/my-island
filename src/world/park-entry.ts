import {solidRect} from './park-contact.ts'
import {parkAttendants} from './park-social.ts'

type Point={x:number,z:number}
export const parkEntrySide=.65
export const parkEntryBase=.29
export const parkEntryPostOffsets=[{x:.95,z:.35},{x:.95,z:1.05}] as const
// Cantilever the shelter on the outer side of each attendant. The open
// passenger lane to the west stays available both on foot and by auto-walk.
export function parkEntryPosts(a:Point){return parkEntryPostOffsets.map(p=>({x:a.x+parkEntrySide+p.x,z:a.z+p.z}))}
export function parkEntryClear(x:number,z:number,active:(site:number)=>boolean){
 return parkAttendants.every(a=>!active(a.site)||parkEntryPostOffsets.every(p=>!solidRect(x,z,a.x+parkEntrySide+p.x,a.z+p.z,parkEntryBase,parkEntryBase)))
}
