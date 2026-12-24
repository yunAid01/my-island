export type Starlight = {lastWish:number,pending:boolean,shards:number}
export type IslandCalendar = {day:number,year:number,month:number,date:number,hour:number,season:'봄'|'여름'|'가을'|'겨울',meteor:boolean,night:boolean,next:number}
export function islandCalendar(now:number):IslandCalendar|undefined
export function validStarlight(value:unknown):value is Starlight
export function wishStatus(saved:Starlight|undefined,now:number):'unavailable'|'claim'|'waiting'|'done'|'wish'|'wait'
export function starlightAction(home:{starlight?:Starlight},now:number):'wish'|'claim'|false
export function calendarDate(day:number):string