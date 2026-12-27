import * as T from 'three'
import {angleDelta,frontWorkView} from '../world/work-stance.ts'
// Work is watched from the front, but a house or a treetop may stand there.
// Asked once as the job begins: the closest direction that shows the worker.
const turns=[0,.5,-.5,1,-1,1.55,-1.55,2.2,-2.2] as const
const ray=new T.Raycaster(),sphere=new T.Sphere(),head=new T.Vector3(),way=new T.Vector3()
export function clearWorkView(scene:T.Object3D,worker:T.Object3D,cameraYaw:number,eye:{distance:number,rise:number},maxTurn=Infinity){
 const front=frontWorkView(worker.rotation.y,cameraYaw)
 head.copy(worker.position);head.y+=1
 const near:T.Mesh[]=[]
 const visit=(o:T.Object3D)=>{
  if(!o.visible||o===worker)return
  if(o instanceof T.Mesh&&!(Array.isArray(o.material)||(o.material as T.Material).transparent)){
   if(o instanceof T.InstancedMesh)near.push(o)
   else{
    if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
    sphere.copy(o.geometry.boundingSphere!).applyMatrix4(o.matrixWorld)
    if(sphere.radius<60&&sphere.center.distanceTo(head)<sphere.radius+eye.distance)near.push(o)
   }
  }
  o.children.forEach(visit)
 }
 visit(scene)
 let best=front,least=Infinity
 for(const turn of turns){
  if(Math.abs(turn)>maxTurn)continue
  const yaw=front+turn;let hidden=Math.abs(turn)*.2
  // Feet, head and both shoulders have to be in the open.
  for(const [side,up] of [[0,.7],[0,-.55],[.5,.1],[-.5,.1]] as const){
   head.copy(worker.position);head.x+=Math.cos(yaw)*side;head.y+=1+up;head.z-=Math.sin(yaw)*side
   way.set(Math.sin(yaw),eye.rise,Math.cos(yaw)).normalize()
   ray.set(head,way);ray.near=.9;ray.far=eye.distance
   if(ray.intersectObjects(near,false).length)hidden++
  }
  if(hidden<least-.001){least=hidden;best=yaw}
  if(hidden<1)break
 }
 return angleDelta(best,front)
}
