export type TackleSlot='float'|'reel'|'net'|'line'
export type TackleItem={id:string,name:string,cost:number,bonus:number,color:number}
type Rack={owned:string[],equipped:string}
export type FishingKit={float:Rack,reel:Rack,net?:Rack,line?:Rack}
type Wallet={miles:number,fishingKit?:FishingKit}
export const tackle:Record<TackleSlot,readonly TackleItem[]>
export function validFishingKit(value:unknown):value is FishingKit
export function equippedTackle(home:Wallet,slot:TackleSlot):TackleItem
export function ownsTackle(home:Wallet,slot:TackleSlot,id:string):boolean
export function changeTackle(home:Wallet,slot:TackleSlot,id:string,buy:boolean):boolean
