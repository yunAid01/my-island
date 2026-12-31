export type Halls={seeds:number[],goods:number[],seen:number[],garden:string,bugs:string}
export const plantKinds:number,goodsKinds:number,goodsFrom:number,bugsFrom:number,bedLimit:number,bedSize:number,middle:number,quarterX:number,quarterZ:number
export function readNumber(text:string,from:number,size:number):number
export function isBugKind(n:number):boolean
export function validBeds(v:unknown,bugs?:boolean):v is string
export function validHalls(v:unknown):v is Halls
