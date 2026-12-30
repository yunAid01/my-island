import * as T from 'three'
import type {SkylineSite} from '../../world/sky/skyline.ts'

// Ease back along the approach, keeping the walker's feet and finial in the same shot.
// No cutaway, teleport or change to the user's zoom setting.
export function landmarkView(lens:T.Camera,site:SkylineSite,walker:T.Vector3,target:T.Vector3,aspect:number){
 const dx=walker.x-site.goal.x,dz=walker.z-site.goal.z
 const distance=Math.hypot(dx,dz)
 if(distance>=7||walker.z<=site.z+2)return target
 const amount=(1-T.MathUtils.smootherstep(distance,1.35,7))*T.MathUtils.smootherstep(walker.z-site.z,2,4.1)
 const wide=lens instanceof T.OrthographicCamera
 const center=new T.Vector3(site.x+dx*.34,site.y+(wide||aspect<.75?4.9:5.85),site.z+1.8+dz*.42)
 const reach=wide?36:Math.max(28.4,17.2/aspect)
 const east=site.x< -6?-1:1
 const eye=new T.Vector3(east*.21,wide?.93:.5,1).normalize().multiplyScalar(reach).add(center)
 lens.position.lerp(eye,amount)
 return target.clone().lerp(center,amount)
}
