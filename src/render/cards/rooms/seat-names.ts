import type {LiveRoom} from './turn.ts'
import type {Sitter} from '../table/card-seats.ts'
import {worldNames as mailNames} from '../../online/island-storage.ts'

// Empty chairs are taken by the island's pets, always in the same order.
export const petSeats=[['boksul','복슬이'],['curl','곱슬이'],['tiger','아기 호랑이'],['wawa','와와']] as const
export function whoSits(r:Pick<LiveRoom,'members'>,seat:number,local:boolean):{who:Sitter,name:string}{
 const member=r.members[seat]
 if(member!==undefined)return {who:{kind:'player',role:member},name:local?r.members.length>1?(seat+1)+'번 친구':'나':mailNames[member]??'친구'}
 const [pet,name]=petSeats[(seat-r.members.length)%petSeats.length]!;return {who:{kind:'pet',pet},name}
}
// The rules speak of numbered seats; at the table everyone has a name.
export const byName=(text:string,name:(seat:number)=>string)=>text.replace(/(\d)번 자리/g,(_,n)=>name(Number(n)-1))
