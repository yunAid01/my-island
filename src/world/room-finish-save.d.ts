export type RoomFinish={wall:number,floor:number,quilt:number,rug:number,bedside:number,cabinet:number,desk:number}
export type RoomFinishes=Record<string,RoomFinish>
export const roomFinishLimits:Readonly<Record<keyof RoomFinish,number>>
export function validRoomFinish(value:unknown):value is RoomFinish
export function validRoomFinishes(value:unknown,level?:number):value is RoomFinishes
