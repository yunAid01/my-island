export type BarrelKind='fishtub'|'fruitcrate'|'cropbarrel'|'fieldbasket'
export type Spot=[number,number,number]
export type Parcel={barrel:string,good:string,n:number,from:number,seq:number,time:number,to?:number,turn?:number}
export type Gifts={spots:Record<string,Spot>,put:number[],took:number[],parcels:Parcel[]}
export type Outgoing={seq:number,barrel:string,good:string,n:number}
export type GiftLog={seq:number,seen:number,out:Outgoing[]}
export type GiftCommand={op:'giftRead',seen:number,spots:Partial<Record<BarrelKind,Spot>>}|({op:'giftPut',seen:number}&Outgoing)|{op:'giftTake',seen:number,from:number,seq:number}
export type GiftReply={spots:Record<string,Spot>,put:number,took:number,refused?:'gone'|'full'|'taken'|'busy',waiting:Parcel[],mine:Parcel[]}
export const barrelKinds:readonly BarrelKind[]
export const barrelLimit:number,stackLimit:number,waitingLimit:number
export function fits(kind:unknown,good:unknown):boolean
export function barrelId(owner:number,kind:BarrelKind):string
export function readBarrel(id:unknown):{owner:number,kind:BarrelKind}|null
export function emptyGifts():Gifts
export function validGifts(v:unknown):v is Gifts
export function validCommand(c:unknown):c is GiftCommand
export function giftCommand(store:Gifts,player:number,c:GiftCommand,now:number):{write:boolean,result:GiftReply}
export function validGiftLog(v:unknown):v is GiftLog
