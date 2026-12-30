import * as T from 'three'
import type {HousePlan} from '../../world/homes/house-plan.ts'
import type {RoomActivity} from '../../world/homes/room-activities.ts'
import type {Snack} from '../../world/plaza/snack.ts'
import {tastingFocus} from '../plaza/snack-motion.ts'

// The editor sees the full cutaway. Walking and activity shots use the same
// perspective lens so changing focus moves the viewer through real space.
export function roomCamera(camera:T.PerspectiveCamera){
 const eye=new T.Vector3(),aim=new T.Vector3(),look=new T.Vector3(),close=new T.Vector3()
 function overview(plan:HousePlan,aspect:number){
  const a=.705,c=Math.cos(a),s=Math.sin(a)
  const slope=Math.tan(camera.fov*Math.PI/360)
  let distance=0
  for(const y of [-2.35,2.35])for(const z of [-plan.depth/2,plan.depth/2]){
   const offset=y*s+z*c
   distance=Math.max(distance,offset+Math.max((plan.width/2+.48)/aspect,Math.abs(c*y-s*z)+.3)/slope)
  }
  camera.position.set(0,2+s*distance,c*distance)
  camera.lookAt(0,2,0)
 }
 function follow(plan:HousePlan,p:T.Vector3,kind:RoomActivity|undefined,dt:number,snap=false,snack?:Snack){
  const portrait=camera.aspect<1
  const inset=portrait?Math.max(1.32,.55/camera.aspect):1.2
  if(kind==='bed'){
   aim.set(p.x,p.y+.39,p.z-.61)
   eye.set(2.32,3.55,2.61).multiplyScalar(portrait?inset*.84:1).add(aim)
  }else if(kind==='tea'){
   aim.set(p.x-.068,.61,p.z+.17)
   eye.set(-1.31,1.36,3.64).multiplyScalar(inset).add(aim)
  }else if(kind==='books'){
   aim.set(p.x+.056,1.075,p.z+.22)
   eye.set(1.46,1.04,3.26).multiplyScalar(inset).add(aim)
  }else{
   const range=portrait?10.8:9+plan.depth*.29
   const forward=.65*p.z-.65
   aim.set(p.x*(portrait?.953:.66),.9,portrait?Math.max(forward,p.z-1.1):forward)
   eye.set(.77*p.x+.52,.9+range*.545,aim.z+range*.838)
  }
  if(snack){
   const k=tastingFocus(snack.age)
   close.set(p.x,1.12,p.z+.24)
   aim.lerp(close,k)
   close.x+=.47;close.y+=.57;close.z+=Math.max(3.25,2.52/camera.aspect)
   eye.lerp(close,k)
  }
  const u=snap?1:1-Math.exp(-dt*(kind?6:8))
  camera.position.lerp(eye,u)
  look.lerp(aim,u)
  camera.lookAt(look)
 }
 return {overview,follow}
}

