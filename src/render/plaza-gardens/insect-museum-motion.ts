import {bugKind,bugSpec} from '../../world/nature/insects.ts'
export const museumCase=(id:number)=>bugSpec(id)?.frame??id
// All movement stays in existing cabinet volume. Crawlers keep feet on the soil;
// cicadas rest on low vegetation and grasshoppers hop rather than hover.
export function exhibitMotion(id:number,t:number,w:number,d:number){
 const kind=bugKind(id),walk=kind==='beetle'||kind==='ladybug'||kind==='grasshopper',perch=kind==='cicada'
 const a=t*(walk?.36:perch?.13:kind==='dragonfly'?.94:kind==='bee'?.78:.52)+id*2.39996
 const rx=Math.max(.12,w-.85),rz=Math.max(.1,d-.78),x=rx*Math.sin(a),z=rz*Math.cos(a)
 const hop=kind==='grasshopper'?Math.max(0,Math.sin(t*2.1+id))**6*.28:0
 const y=walk?.56+hop:perch?.56:1.60+.40*Math.sin(a*2+id*.7)
 return {x,y,z,yaw:Math.atan2(rx*Math.cos(a),-rz*Math.sin(a)),pitch:walk||perch?0:.12+.09*Math.sin(a*1.7),grounded:walk||perch,rate:walk?.4:perch?.24:kind==='dragonfly'?1.6:kind==='bee'?1.2:.8}
}