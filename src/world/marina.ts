import {harbor} from './harbor.ts'
import {ids} from './terrain.ts'

const dock=harbor('home',0)
export const berths=ids.slice(1).map((id,i)=>({
 id,x:i%2?6:-6,z:dock.end-30.6+8.25*Math.floor(i/2)
}))
export function occupied(x:number,z:number){
 return Math.abs(x)>1.53&&berths.some(b=>Math.abs(b.x-x)<4.41&&Math.abs(b.z-z)<2.84)
}

export const tideLine=-.7*2.8
export function heave(x:number,z:number,t:number){
 const u=x/6.32455532,v=z/6.32455532
 return 2.8*(.053*Math.sin(.93*u+.48*v-t*1.83)+.024*Math.sin(-1.25*u+1.5*v-t*2.47))
}
export const draft=(id:string)=>id==='deep'?.68:id==='sky'?.54:id==='amazon'?.27:0
