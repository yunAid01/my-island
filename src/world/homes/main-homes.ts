import {homeAngle,homeSites,hillLot,hillLotSite} from '../homestead/sites.ts'
import {highlandLevel} from '../homestead/hill-steps.ts'
import {memberCount,memberName,memberWorld} from './house-lots.ts'
import {mainLook} from '../residents/roster/neighbors.ts'

type MainHome={role:number,name:string,x:number,y:number,z:number,roof:number,angle:number,door:{x:number,z:number}}
const names=['윤꾸익','박꾸익',mainLook('hyoseon').name,mainLook('hyerin').name],roofs=[0xe35b44,0x269a90,0xf34d90,0x9bd746]
// The saved seat stays relative to each pair. Map it to an island-wide address
// only at the boundary where the real door, mailbox and construction are drawn.
// All four homes are the same size, each on its own cape.
export const mainHomes:MainHome[]=homeSites.map(({x,z},role)=>({role,name:names[role]!,x,y:0,z,roof:roofs[role]!,angle:homeAngle(x),door:{x,z:z+4.91}}))
const hillHome=():MainHome=>{const {x,z}=hillLotSite;return {role:hillLot,name:memberName(hillLot),x,y:highlandLevel,z,roof:0xc79c55,angle:0,door:{x,z:z+4.91}}}
// The four worlds put a member's name on each lot. An empty lot has none, and
// only a fifth member brings the house on the hill.
export function selectHomes(){
 mainHomes.length=homeSites.length
 for(const home of mainHomes)home.name=memberWorld()?memberName(home.role):names[home.role]!
 if(memberWorld()&&memberCount()>hillLot)mainHomes.push(hillHome())
}
export function atHomeDoor(role:number,x:number,z:number){
 const house=mainHomes[role]
 return !!house&&Math.hypot(x-house.x,z-house.z-4.45)<2.65
}
