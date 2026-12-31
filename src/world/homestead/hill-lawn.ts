import {smooth} from '../smooth.ts'
import {joined} from '../sports/headland.ts'

// The hill behind the falls is open country: a broad, level lawn above the
// railway tunnel, won from the sea to the north. World metres.
const lawn={x:0,z:-109,w:62,d:39.5,corner:17} as const
// Metres outside the lawn; the shore wanders so no edge is drawn by a ruler.
export function hillOutside(x:number,z:number){
 // Carry the east headland north to the lighthouse bridge, clear of the fishing pier.
 const shoulder=29*smooth(26,52,x)*smooth(-116,-145,z)
 const u=Math.abs(x-lawn.x)-lawn.w+lawn.corner,v=Math.abs(z+shoulder-lawn.z)-lawn.d+lawn.corner
 return Math.hypot(Math.max(0,u),Math.max(0,v))+Math.min(0,Math.max(u,v))-lawn.corner+
  1.3*Math.sin(x*.13+z*.07)+.8*Math.sin(z*.21-x*.09)
}
// The hill together with the sports ground on its eastern headland.
export const highlandOutside=(x:number,z:number)=>x<40?hillOutside(x,z):joined(hillOutside(x,z),x,z)
