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
// Each attraction's entrance gate has its own look and sign. The gate is
// built on the same two posts, so the walkable area never changes.
export type QueueStyle='tent'|'station'|'race'|'rocket'|'teacup'|'cloud'|'haunt'|'depot'
const queues:Record<number,{style:QueueStyle,sign:string}>={
 4:{style:'race',sign:'범퍼카 출발선'},
 8:{style:'station',sign:'코스터 승강장'},
 10:{style:'rocket',sign:'별똥 발사대'},
 11:{style:'teacup',sign:'찻잔 정원'},
 12:{style:'cloud',sign:'구름 정류장'},
 13:{style:'haunt',sign:'귀신의 집'},
 15:{style:'depot',sign:'별빛 역'}
}
export function queueStyle(site:number){return queues[site]??{style:'tent' as QueueStyle,sign:'입장 안내'}}
