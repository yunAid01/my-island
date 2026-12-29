import type {RoomPiece} from './furniture.ts'
export const furnitureKinds:number
export function validFurnitureRooms(value:unknown,owned:number[]):value is Record<string,RoomPiece[]>
export function freeFurniture(owned:number[],rooms:Record<string,RoomPiece[]>,key:string,index:number):number
export const placeStep:16
export const turnStep:32
