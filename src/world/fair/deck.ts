import {spanFor} from '../land/scale.ts'
import {height,type Region} from '../land/terrain.ts'
import {rise} from '../harbor/harbor.ts'
import {naturalHomeHeight} from '../homes/home.ts'
// Amazon's rope bridge. The home island had one too: only saved flowers still
// count along it.
export function deck(id:Region,seed:number,x:number,z:number,first=false){
 const span=spanFor(id)
 if(id!=='amazon'&&!(id==='home'&&first)||Math.abs(z)>1.4)return null
 const c=first?-11.5*span:0,w=(first?3.5:2.84)*span
 const u=(x-c)/w
 if(Math.abs(u)>1)return null
 const end=(x:number)=>(first?naturalHomeHeight(x/span,0):height(id,x/span,0,seed))*rise,a=end(c-w),b=end(c+w)
 return .16+(a*(1-u)+b*(1+u))*.5+.78*Math.sin(Math.PI*Math.abs(u))-.31*(1-u*u)
}
