export type BarrelKind='fishtub'|'fruitcrate'|'cropbarrel'|'fieldbasket'
export type Spot=[number,number,number]
export type Parcel={barrel:string,good:string,n:number,from:number,seq:number,time:number}
export const barrelKinds:readonly BarrelKind[]
export const barrelLimit:number,stackLimit:number
export function fits(kind:unknown,good:unknown):boolean
export function barrelId(owner:number,kind:BarrelKind):string
export function readBarrel(id:unknown):{owner:number,kind:BarrelKind}|null
