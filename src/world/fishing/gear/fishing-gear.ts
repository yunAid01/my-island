import {equippedRod,rods,type Rod,type RodRack} from './fishing-rods.ts'
import {equippedTackle,tackle,type FishingKit} from './fishing-kit.js'
import {baitKinds,type BaitStock,validBait} from './bait.ts'

// What the tackle in your hands looks like. It travels to friends as six
// digits, one per part; plain starter gear is not sent at all.
export type Gear={rod:number,reel:number,line:number,float:number,bait:number,net:number}
type Wallet={miles:number,rodRack?:RodRack,fishingKit?:FishingKit,bait?:BaitStock}
export const starterGear:Readonly<Gear>={rod:0,reel:0,line:0,float:0,bait:0,net:0}
const order=['rod','reel','line','float','bait','net'] as const
const sizes={rod:rods.length,reel:tackle.reel.length,line:tackle.line.length,float:tackle.float.length,bait:baitKinds.length,net:tackle.net.length}
export const rodIndex=(id:Rod|string)=>Math.max(0,rods.findIndex(r=>r.id===id))
export function gearOf(home:Wallet):Gear{
 const at=(slot:'reel'|'line'|'float'|'net')=>tackle[slot].indexOf(equippedTackle(home,slot))
 return {rod:rodIndex(equippedRod(home).id),reel:at('reel'),line:at('line'),float:at('float'),bait:validBait(home.bait)?home.bait.selected:0,net:at('net')}
}
export function gearCode(gear:Gear){
 const code=order.map(k=>gear[k]).join('')
 return code==='000000'?undefined:code
}
export const validGear=(code:unknown):code is string=>typeof code==='string'&&code.length===order.length&&code!=='000000'&&
 order.every((k,i)=>{const n=code.charCodeAt(i)-48;return n>=0&&n<sizes[k]})
export function readGear(code?:string):Gear{
 if(!validGear(code))return {...starterGear}
 return Object.fromEntries(order.map((k,i)=>[k,Number(code[i])])) as Gear
}
