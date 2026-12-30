import * as T from 'three'
import {homeBreezeFlow} from '../../sky/home-breeze-clock.ts'

export type RunAir={localX:number,localZ:number,pressure:number}
type Wind={readonly x:number,readonly z:number}
// R(yaw) maps the runner's forward +Z to (sin(yaw),cos(yaw)).
// Relative airflow is world wind minus the runner's velocity, then R^-1.
// Negative local Z is behind; preserve the signed crosswind.
export function relativeRunAir(yaw:number,speed:number,t:number,wind:Wind=homeBreezeFlow,velocity?:Wind):RunAir{
 const c=Math.cos(yaw),s=Math.sin(yaw),gust=1+.18*Math.sin(t*1.72)
 const pace=3*T.MathUtils.clamp(speed,0,1),x=wind.x*gust-(velocity?.x??s*pace),z=wind.z*gust-(velocity?.z??c*pace)
 const localX=x*c-z*s
 const localZ=x*s+z*c
 return {localX,localZ,pressure:T.MathUtils.clamp(Math.hypot(localX,localZ)/3.5,0,1)}
}
// The right hand holds the pole on the negative-X (outer) side. Turn
// the cloth with the signed apparent wind; a short outboard allowance
// keeps a tailwind or inward crosswind out of the runner's head.
export function safeRunTail(air:RunAir){
 const length=Math.hypot(air.localX,air.localZ)
 if(length<.001)return {x:-1,z:0}
 const x=Math.min(-.18,-.34+air.localX/length),z=air.localZ/length
 const norm=Math.hypot(x,z)
 return {x:x/norm,z:z/norm}
}
// Pole-local analytic cloth. Fixed hoist u=1, free edge follows a
// travelling wave. Geometry is the inverse of the pole's outward lean,
// so aerodynamic vectors describe true world-horizontal airflow.
export function runCloth(geometry:T.PlaneGeometry,width:number,height:number,lean:number,time:number,speed:number,fold=1,air?:RunAir){
 const p=geometry.getAttribute('position'),uv=geometry.getAttribute('uv'),w=width*fold
 const stride=T.MathUtils.clamp(speed,0,1),phase=time*5.2%(Math.PI*10)
 const pressure=air?.pressure??stride,tail=air?safeRunTail(air):{x:-1,z:0}
 const c=Math.cos(lean),sn=Math.sin(lean),sag=(.025+.055*(1-stride))*fold,amplitude=(.085+.14*pressure)*fold
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),v=uv.getY(i),s=1-u,free=s*s
  if(s===0){p.setXYZ(i,w/2,(v-.5)*height,0);continue}
  const wave=Math.sin(phase-10*s+1.4*v),ripple=Math.sin(phase*1.6-19*s+2.6*v)
  const billow=free*(amplitude*(.45+wave*.8)+.055*fold*ripple)
  const along=s*w,drop=-free*sag+free*.026*fold*wave
  if(!air){
   // Retain the original side-sheet analytic geometry for generic callers.
   p.setXYZ(i,w/2-along,(v-.5)*height+along*Math.tan(lean)+drop,billow)
   continue
  }
  const x=Math.min(-along*.08,along*tail.x-billow*tail.z),z=along*tail.z+billow*tail.x
  p.setXYZ(i,w/2+x*c+drop*sn,(v-.5)*height-x*sn+drop*c,z)
 }
 p.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere()
}