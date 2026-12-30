import {railLoop} from './route.ts'
import {along,railAt} from './line.ts'
import {inTunnel} from './grade.ts'
import {railScale} from './size.ts'

// Where the line goes under the cliff and comes out again.
const under=railLoop.map(([x,z])=>along([x,z])).filter(s=>inTunnel(railAt(s).z)).sort((a,b)=>a-b)
export const tunnel={from:under[0]!,to:under[under.length-1]!} as const
// The stone mouths stand this far out of the cliff, so that no earth of the
// bank shows in the dark of the arch.
export const porch=1.5
export const mouths=[tunnel.from-porch,tunnel.to+porch].map((s,i)=>{const p=railAt(s);return {s,x:p.x,z:p.z,yaw:p.yaw+(i?0:Math.PI)}})
// Beside the line and out from the face, in the measure the model is drawn in.
const space=(m:typeof mouths[number],x:number,z:number)=>{
 const u=(x-m.x)/railScale,v=(z-m.z)/railScale
 return {x:u*Math.cos(m.yaw)-v*Math.sin(m.yaw),z:u*Math.sin(m.yaw)+v*Math.cos(m.yaw)}
}
export const nearMouth=(x:number,z:number,margin=0)=>mouths.some(m=>{
 if(Math.abs(x-m.x)>10||Math.abs(z-m.z)>10)return false
 const p=space(m,x,z),wide=margin/railScale
 return Math.abs(p.x)<4.9+wide&&p.z>-4.6-wide&&p.z<.8+wide
})
/** The boulders on either side of the arch, which nobody walks through. */
export const mouthBlocked=(x:number,z:number)=>mouths.some(m=>{
 if(Math.abs(x-m.x)>8||Math.abs(z-m.z)>8)return false
 const p=space(m,x,z)
 return Math.abs(p.x)>1.7&&Math.abs(p.x)<4.4&&p.z>-4.2&&p.z<.3
})
