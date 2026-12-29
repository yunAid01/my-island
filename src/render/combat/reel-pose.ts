import * as T from 'three'
import type {Reel} from '../../world/combat/reel.ts'
const turn=new T.Quaternion(),tilt=new T.Quaternion(),axis=new T.Vector3(),wide=new T.Vector3(),speck=1e-4
/** Adds a blow to a body that has just been put in its place. `yaw` is where the fighter faced. */
export function reelPose(model:T.Object3D,r:Reel,yaw:number){
 const s=Math.sin(yaw),c=Math.cos(yaw);model.parent!.getWorldScale(wide)
 model.position.x+=(s*r.back+c*r.side)/wide.x;model.position.z+=(c*r.back-s*r.side)/wide.z;model.position.y+=r.up/wide.y
 model.rotation.y+=r.spin
 turn.setFromAxisAngle(axis.set(c,0,-s),r.tip);tilt.setFromAxisAngle(axis.set(s,0,c),r.lean)
 model.quaternion.premultiply(tilt).premultiply(turn)
 model.scale.x=Math.max(speck,model.scale.x*r.wide*r.size);model.scale.y=Math.max(speck,model.scale.y*r.tall*r.size);model.scale.z=Math.max(speck,model.scale.z*r.wide*r.size)
}
