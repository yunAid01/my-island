import * as T from 'three'

type Kind='wheel'|'carousel'|'ship'|'tower'|'cups'|'swing'
const optics:Record<Kind,{y:number,z:number,tilt:number,yaw:number,fov:number,roll:number}>={
 // Eyes stay inside the open gondola and just behind the safety rail.
 wheel:{y:1.13,z:.03,tilt:-.16,yaw:0,fov:68,roll:0},
 carousel:{y:1.15,z:.10,tilt:-.19,yaw:0,fov:72,roll:0},
 // Faces along the swing, so the sea and the sky take turns ahead.
 ship:{y:1.10,z:.03,tilt:-.05,yaw:0,fov:76,roll:.40},
 tower:{y:1.12,z:.03,tilt:-.30,yaw:0,fov:74,roll:0},
 cups:{y:1.13,z:.06,tilt:-.10,yaw:0,fov:72,roll:0},
 swing:{y:1.12,z:.06,tilt:-.16,yaw:0,fov:74,roll:.18}
}
const worldUp=new T.Vector3(0,1,0),q=new T.Quaternion(),seatUp=new T.Vector3()
// Use the actual seat rig, not the avatar's model scale or animated torso.
// Preserve a mostly level horizon, even when the boat/swing is banking.
export function rideEyes(kind:Kind,seat:T.Object3D,offset:number,camera:T.PerspectiveCamera,eye:T.Vector3,look:T.Vector3){
 const v=optics[kind]
 seat.localToWorld(eye.set(offset,v.y,v.z))
 const ahead=4.8
 seat.localToWorld(look.set(offset+Math.sin(v.yaw)*ahead,v.y+v.tilt*ahead,v.z+Math.cos(v.yaw)*ahead))
 seat.getWorldQuaternion(q)
 seatUp.copy(worldUp).applyQuaternion(q)
 camera.up.copy(worldUp).lerp(seatUp,v.roll).normalize()
 // Portrait screens need a little extra vertical FOV to keep the scenery
 // outside the rails visible without extreme fisheye.
 camera.fov=v.fov+T.MathUtils.clamp((.92-camera.aspect)*12,0,7)
}
const front=new T.Vector3(),side=new T.Vector3(),crown=new T.Vector3()
// Turns the head on the rider's own neck, not on the world's vertical, so a
// neighbour stays level beside you while the whole boat is tipped.
export function turnLook(camera:T.PerspectiveCamera,eye:T.Vector3,look:T.Vector3,yaw:number,pitch:number){
 front.copy(look).sub(eye)
 side.crossVectors(front,camera.up).normalize()
 crown.crossVectors(side,front).normalize()
 front.applyAxisAngle(side,pitch).applyAxisAngle(crown,-yaw)
 look.copy(eye).add(front)
}
