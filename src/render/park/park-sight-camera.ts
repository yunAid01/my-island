import {starRunPost} from '../monsters/star-run.ts'
import * as T from 'three'
type Block={x:number,y:number,z:number,r:number}
// Use the real batched support matrices instead of guesswork or expensive
// triangle raycasts on every frame. A half-metre spacing covers thin braces.
export function coasterSight(scene:T.Scene){
 const points:Block[]=[]
 const track=scene.getObjectByName('star-run-track')
 track?.updateWorldMatrix(true,true)
 track?.traverse(o=>{
  if(!(o instanceof T.InstancedMesh)||o.geometry.type!=='CylinderGeometry')return
  const material=o.material as T.MeshStandardMaterial
  if(material.color?.getHex()!==starRunPost)return
  const m=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3(),scale=new T.Vector3()
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)
   a.set(0,-.5,0).applyMatrix4(m);b.set(0,.5,0).applyMatrix4(m)
   scale.setFromMatrixScale(m)
   const n=Math.max(1,Math.ceil(a.distanceTo(b)/.52)),r=Math.max(scale.x,scale.z)+.72
   for(let k=0;k<=n;k++){
    const t=k/n
    points.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t,r})
   }
  }
 })
 return points
}
export function viewObstruction(eye:T.Vector3,look:T.Vector3,points:readonly Block[]){
 const dx=look.x-eye.x,dy=look.y-eye.y,dz=look.z-eye.z
 const l=dx*dx+dy*dy+dz*dz
 let score=0
 for(const p of points){
  if(p.x<Math.min(eye.x,look.x)-p.r||p.x>Math.max(eye.x,look.x)+p.r||
    p.z<Math.min(eye.z,look.z)-p.r||p.z>Math.max(eye.z,look.z)+p.r)continue
  const x=p.x-eye.x,y=p.y-eye.y,z=p.z-eye.z,t=(x*dx+y*dy+z*dz)/l
  if(t<0||t>1)continue
  const d=(x-t*dx)**2+(y-t*dy)**2+(z-t*dz)**2
  if(d<p.r*p.r)score+=1-d/(p.r*p.r)
 }
 return score
}
// A modest orbit preserves controls, perspective and all scenery; only when
// a physical coaster support crosses the view do we seek a clearer angle.
export function parkSightCamera(points:readonly Block[]){
 let offset=0
 const candidate=new T.Vector3(),player=new T.Vector3()
 function adjust(eye:T.Vector3,look:T.Vector3,p:T.Vector3,dt:number){
  player.copy(p);player.y+=1.15
  const d=eye.z-look.z,base=eye.x
  const score=(shift:number)=>{
   candidate.copy(eye);candidate.x=base+shift*d
   return viewObstruction(candidate,look,points)+viewObstruction(candidate,player,points)*1.25
  }
  let best=0,bestScore=score(0)
  if(bestScore>.01){
   for(const s of [-.19,.19,-.34,.34,-.52,.52]){
    const value=score(s)+Math.abs(s)*.07
    if(value<bestScore){best=s;bestScore=value}
   }
  }
  offset+=(best-offset)*(1-Math.exp(-Math.max(0,dt)*7))
  eye.x=base+offset*d
 }
 return {adjust,reset:()=>{offset=0}}
}
