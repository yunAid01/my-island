import {spanFor} from './scale.ts'
import {height,type Region} from './terrain.ts'
import {rise} from './harbor.ts'
export function deck(id:Region,seed:number,x:number,z:number){
 const span=spanFor(id)
 if(id!=='home'&&id!=='amazon'||Math.abs(z)>1.4)return null
 const c=id==='home'?-11.5*span:0,w=(id==='home'?3.5:2.84)*span
 const u=(x-c)/w
 if(Math.abs(u)>1)return null
 const a=height(id,(c-w)/span,0,seed)*rise,b=height(id,(c+w)/span,0,seed)*rise
 return .16+(a*(1-u)+b*(1+u))*.5+.78*Math.sin(Math.PI*Math.abs(u))-.31*(1-u*u)
}
