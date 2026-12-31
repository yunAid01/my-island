import {waitingAt} from '../pets/ground-wait.ts'
import {builtSeatAt,type BuiltSeat} from './places.ts'

type Spot={x:number,y:number,z:number}
const spots=new WeakMap<BuiltSeat,{x:number,z:number}>()
// Pets do not come along on rides, up the tower or into the water. They wait on
// the grass beside it, as if their owner stood there.
export function petsWaitAt<P extends Spot>(p:P,seconds:number,floor:(x:number,z:number)=>number|null):P|Spot{
 const flown=waitingAt(p);if(flown)return flown
 const s=builtSeatAt(p,seconds)
 if(!s||!s.ride&&!s.view&&floor(s.x,s.z)!==null)return p
 let q=spots.get(s)
 if(!q){
  const c=s.ride??s,front=c.yaw+((s.ride?.i??0)%3-1)*.7,clear=(x:number,z:number)=>floor(x,z)!==null
  // Room for the spot itself and the row of pets behind it.
  search:for(let r=1.2;r<8;r+=.4)for(let k=0;k<12;k++){
   const a=front+(k%2?1:-1)*Math.ceil(k/2)*Math.PI/6,u=Math.sin(a),v=Math.cos(a)
   if([0,.8,1.6].every(d=>clear(c.x+u*(r+d),c.z+v*(r+d)))){q={x:c.x+u*(r+.8),z:c.z+v*(r+.8)};break search}
  }
  spots.set(s,q??={x:s.x,z:s.z})
 }
 return {x:q.x,y:floor(q.x,q.z)??p.y,z:q.z}
}
