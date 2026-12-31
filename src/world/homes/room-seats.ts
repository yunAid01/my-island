import {pieceKey,type RoomPiece} from '../furniture/furniture.ts'

// Every place to sit or lie down in a room. A friend is recognised by the spot
// alone, so nothing new has to travel between players.
export type SeatUse={y:number,forward:number,back?:boolean,pose?:'run'|'soak'|'lift'|'sleep'}
export type RoomSeat={key:number,index:number,x:number,y:number,z:number,yaw:number,lean?:number,pose?:SeatUse['pose']}
type Point={x:number,y?:number,z:number}
// The bed that belongs to the house is not a piece of furniture.
export const houseBed=-1
const own:Record<number,SeatUse>={0:{y:.73,forward:.37},3:{y:.88,forward:.18},6:{y:.665,forward:.984,back:true},7:{y:.665,forward:.984,back:true},9:{y:.64,forward:.21},8:{y:1.263,forward:.14,pose:'sleep'}}
// Pieces wide enough for two: how far each one is from the middle.
const pairs:Record<number,number>={0:.6,8:.6,26:.62,28:.6,35:.6,39:.56,42:.58,51:.6,52:.6,57:.62,58:.64,68:.58,85:.62,93:.56,94:.6}
// Two side by side tip a little outwards, so that their big heads keep apart.
const tip=.075
const lift=(u:SeatUse)=>u.pose==='run'||u.pose==='sleep'?0:.31
const around=(key:number,index:number,at:{x:number,z:number},angle:number,u:SeatUse,apart=0):RoomSeat[]=>(apart?[-apart,apart]:[0]).map(side=>{
 const c=Math.cos(angle),n=Math.sin(angle),yaw=angle+(u.back?Math.PI:0)
 return {key,index,x:at.x+side*c+u.forward*n,y:u.y-lift(u),z:at.z-side*n+u.forward*c,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),...side&&u.pose!=='sleep'?{lean:-Math.sign(side)*tip}:{},...u.pose?{pose:u.pose}:{}}
})
export const seatsOf=(p:RoomPiece,key:number,themed:(index:number)=>SeatUse|undefined)=>{
 const u=own[p.index]??themed(p.index)
 return u?around(key,p.index,p,p.turn*Math.PI/2,u,pairs[p.index]):[]
}
export const roomSeats=(pieces:RoomPiece[],bed:{x:number,z:number}|undefined,themed:(index:number)=>SeatUse|undefined)=>[
 ...pieces.flatMap(p=>seatsOf(p,pieceKey(pieces,p),themed)),
 ...bed?around(houseBed,houseBed,bed,0,{y:1.263,forward:.04,pose:'sleep'},.6):[]]
export const seatAt=(seats:readonly RoomSeat[],p:Point)=>seats.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<.2&&Math.abs(s.y-(p.y??s.y))<.2)
// The free place of one piece that is closest by.
export const freeSeat=(seats:readonly RoomSeat[],key:number,taken:readonly RoomSeat[],p:Point)=>seats.filter(s=>s.key===key&&!taken.includes(s))
 .sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]
