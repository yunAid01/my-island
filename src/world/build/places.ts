// Floors and seats that players built. The home islands' building room fills
// this in; walking, fishing and sitting only read it, so the server and the
// first download know nothing of buildings.
export type BuiltSeat={x:number,z:number,y:number,yaw:number,floor:number,label:string,built:true,swing?:0|1,view?:1|-1}
export type BuiltFloors=(x:number,z:number)=>number|undefined
let floors:BuiltFloors|undefined,seats:readonly BuiltSeat[]=[]
export function layPlaces(f:BuiltFloors|undefined,s:readonly BuiltSeat[]){floors=f;seats=s}
export const builtFloor:BuiltFloors=(x,z)=>floors?.(x,z)
export const builtSeats=()=>seats
// A friend on a seat is known by the spot alone; a swing also moves to and fro.
export const builtSeatAt=(x:number,z:number)=>seats.find(s=>{
 const dx=x-s.x,dz=z-s.z,c=Math.cos(s.yaw),n=Math.sin(s.yaw)
 return Math.abs(dx*c-dz*n)<.3&&Math.abs(dx*n+dz*c)<(s.swing===undefined?.3:1.15)
})
