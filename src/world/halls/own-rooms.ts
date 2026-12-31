import type {Interior,Stand} from '../shops/shop-interiors.ts'
// The two halls every player lays out alone, one behind each public hall. Both
// have the same floor, so one set of rules fits them.
export type Hall='garden'|'bugs'
const book=(label:string):readonly Stand[]=>[{id:'book',label,x:-3.6,z:7.7,w:.55,d:.4}]
export const greenhouse:Interior={name:'나의 온실',keeper:'',x:11,z:9,stands:book('정원 수첩 펼치기')}
export const bughouse:Interior={name:'나의 곤충관',keeper:'',x:11,z:9,stands:book('곤충관 수첩 펼치기')}
export const ownRooms={garden:{room:'greenhouse',plan:greenhouse,from:'garden'},bugs:{room:'bughouse',plan:bughouse,from:'insectarium'}} as const
/** The inner door, at the same place in both public halls. */
export const wingDoor={x:14.72,z:9.85} as const
