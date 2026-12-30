import {quays} from '../harbor-town/quay.ts'
import {ids} from '../land/terrain.ts'

// Eight boats lie side by side in one straight line along the white quay, right
// in front of the tall ship, with their sterns to the wall and bows out to sea.
// The moon train takes the open east end, where its rails run out.
export const berths=ids.slice(1).map((id,i)=>({id,x:13.2+5.8*i,z:quays.plaza.front+5.3}))
export function occupied(x:number,z:number){
 return berths.some(b=>Math.abs(b.x-x)<2.84&&Math.abs(b.z-z)<4.41)
}

export const tideLine=-.7*2.8
export function heave(x:number,z:number,t:number){
 const u=x/6.32455532,v=z/6.32455532
 return 2.8*(.053*Math.sin(.93*u+.48*v-t*1.83)+.024*Math.sin(-1.25*u+1.5*v-t*2.47))
}
export const draft=(id:string)=>id==='deep'?.68:id==='sky'?.54:id==='amazon'?.27:0
