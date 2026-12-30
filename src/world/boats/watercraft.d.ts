export type Watercraft='raft'|'banana'|'motorboat'|'yacht'
export type WatercraftKit={owned:Exclude<Watercraft,'raft'>[],equipped:Watercraft}
type Wallet={miles:number,watercraft?:WatercraftKit}
type CraftSpec={name:string,price:number,speed:number,turn:number,clearance:number}
export const watercraft:Record<Watercraft,CraftSpec>
export const craftOrder:readonly Watercraft[]
export function isWatercraft(id:unknown):id is Watercraft
export function validWatercraft(value:unknown):value is WatercraftKit
export function equippedWatercraft(home:Wallet):Watercraft
export function ownsWatercraft(home:Wallet,id:unknown):boolean
export function canBuyWatercraft(home:Wallet,id:unknown):boolean
export function buyWatercraft(home:Wallet,id:unknown):boolean
export function equipWatercraft(home:Wallet,id:unknown):boolean
export type WaterState={x:number,z:number,yaw:number,speed:number}
export const waterBounds:{x:number,z:number}
export function watercraftStart():WaterState
export function watercraftSwell(x:number,z:number,t:number):number
export function steerWatercraft(state:WaterState,id:Watercraft,dx:number,dz:number,dt:number):WaterState
