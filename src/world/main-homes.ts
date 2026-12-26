import {homeAngle,homeSites} from './homestead/sites.ts'
import {mainLook} from './neighbors.ts'

const names=['윤꾸익','박꾸익',mainLook('hyoseon').name,mainLook('hyerin').name],roofs=[0xe35b44,0x269a90,0xf34d90,0x9bd746]
// The saved seat stays relative to each pair. Map it to an island-wide address
// only at the boundary where the real door, mailbox and construction are drawn.
// All four homes are the same size, each on its own cape.
export const mainHomes=homeSites.map(({x,z},role)=>({role,name:names[role]!,x,z,roof:roofs[role]!,angle:homeAngle(x),door:{x,z:z+4.91}}))
export function atHomeDoor(role:number,x:number,z:number){
 const house=mainHomes[role]!
 return Math.hypot(x-house.x,z-house.z-4.45)<2.65
}
