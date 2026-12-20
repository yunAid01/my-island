import {harbor} from './harbor.ts'
import {ids} from './terrain.ts'

const dock=harbor('home',0)
export const berths=ids.slice(1).map((id,i)=>({
 id,x:i%2?6:-6,z:dock.start+3.49+6.08*Math.floor(i/2)
}))
export function occupied(x:number,z:number){
 return Math.abs(x)>1.53&&berths.some(b=>Math.abs(b.x-x)<4.41&&Math.abs(b.z-z)<2.84)
}
