import * as T from 'three'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {islet,tower} from '../../world/homestead/lighthouse.ts'
import {viewYaw} from '../../world/land/view.ts'

type Spot={x:number,y:number,z:number}
const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a))
/** How far the usual lens has to turn to look at somebody from outside the
 *  tower, or undefined where the turn may stay as it is. */
export function outward({x,y,z}:Spot){
 const r=Math.hypot(x-tower.x,z-tower.z)
 if(y<highlandLevel-1||r>islet)return 0
 return r<tower.deck+.4?undefined:wrap(Math.atan2(x-tower.x,z-tower.z)-viewYaw)
}
// On the rock of the lighthouse the lens goes round the tower with the walker,
// always out over the sea, so the tower never stands between them. The keys turn
// with it: whoever holds "right" climbs all the way up.
export function towerView(){
 let turn=0,last=0,aim=0,square=0,walker:Spot={x:0,y:0,z:0}
 const eye=new T.Vector3(),up=new T.Vector3(0,1,0),q=new T.Quaternion()
 return {
  turned:()=>turn,
  // Elsewhere the keys keep to the compass, `viewYaw` off the picture. On the
  // rock they follow the picture, and the round of the stairs, exactly.
  steer:(x:number,z:number)=>aim?{x:x*Math.cos(aim)+z*Math.sin(aim),z:z*Math.cos(aim)-x*Math.sin(aim)}:{x,z},
  follow(p:Spot,t:number){
   const dt=Math.min(.1,Math.max(0,t-last));last=t;walker=p
   const goal=outward(p)
   if(goal===undefined)return
   turn=wrap(turn+wrap(goal-turn)*(1-Math.exp(-dt*(goal?4.5:3))))
   if(!goal&&Math.abs(turn)<.002)turn=0
   square+=((goal?1:0)-square)*(1-Math.exp(-dt*5));if(!goal&&square<.002)square=0
   aim=(goal&&Math.abs(wrap(goal-turn))<.4?goal:turn)+viewYaw*square
  },
  frame(lens:T.Camera){
   if(!turn)return
   q.setFromAxisAngle(up,turn);eye.set(walker.x,walker.y,walker.z)
   lens.position.sub(eye).applyQuaternion(q).add(eye);lens.quaternion.premultiply(q)
  }
 }
}
