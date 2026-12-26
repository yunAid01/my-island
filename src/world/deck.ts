import {spanFor} from './scale.ts'
import {height,type Region} from './terrain.ts'
import {rise} from './harbor.ts'
import {naturalHomeHeight} from './home.ts'
// The rope bridge ends short of the railway. Saved flowers count along the
// longer first one.
export const ropeBridge={x:-77.1,half:17.7} as const
export function deck(id:Region,seed:number,x:number,z:number,first=false){
 const span=spanFor(id)
 if(id!=='home'&&id!=='amazon'||Math.abs(z)>1.4)return null
 const c=id!=='home'?0:first?-11.5*span:ropeBridge.x,w=id!=='home'?2.84*span:first?3.5*span:ropeBridge.half
 const u=(x-c)/w
 if(Math.abs(u)>1)return null
 const end=(x:number)=>(first?naturalHomeHeight(x/span,0):height(id,x/span,0,seed))*rise,a=end(c-w),b=end(c+w)
 return .16+(a*(1-u)+b*(1+u))*.5+.78*Math.sin(Math.PI*Math.abs(u))-.31*(1-u*u)
}
