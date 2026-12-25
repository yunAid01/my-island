import * as T from 'three'

// Triangles near one spot, copied out once, so a handful of sight lines does
// not have to walk through every blade and board of the island each time.
const centre=new T.Vector3(),placed=new T.Matrix4(),back=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
export function nearbyTriangles(scene:T.Object3D,at:T.Vector3,radius:number){
 const out:number[]=[]
 function take(mesh:T.Mesh,matrix:T.Matrix4){
  const p=mesh.geometry.getAttribute('position'),index=mesh.geometry.index,n=index?index.count:p.count
  centre.copy(at).applyMatrix4(back.copy(matrix).invert())
  const scale=matrix.getMaxScaleOnAxis(),reach=(radius/scale)**2,both=(mesh.material as T.Material).side===T.DoubleSide
  for(let i=0;i+2<n;i+=3){
   const u=index?index.getX(i):i
   if((p.getX(u)-centre.x)**2+(p.getY(u)-centre.y)**2+(p.getZ(u)-centre.z)**2>reach)continue
   const v=index?index.getX(i+1):i+1,w=index?index.getX(i+2):i+2
   a.fromBufferAttribute(p,u).applyMatrix4(matrix);b.fromBufferAttribute(p,v).applyMatrix4(matrix);c.fromBufferAttribute(p,w).applyMatrix4(matrix)
   out.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
   if(both)out.push(a.x,a.y,a.z,c.x,c.y,c.z,b.x,b.y,b.z)
  }
 }
 const ball=new T.Sphere()
 scene.traverseVisible(o=>{
  if(!(o instanceof T.Mesh)||(o.material as T.Material).transparent)return
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
  const near=(matrix:T.Matrix4)=>{ball.copy(o.geometry.boundingSphere!).applyMatrix4(matrix);return ball.center.distanceTo(at)<=ball.radius+radius}
  if(!(o instanceof T.InstancedMesh)){if(near(o.matrixWorld))take(o,o.matrixWorld);return}
  const each=new T.Matrix4()
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,placed);each.multiplyMatrices(o.matrixWorld,placed);if(near(each))take(o,each)}
 })
 return new Float32Array(out)
}
// Does a front-facing triangle cross the ray between two distances?
export function blocked(t:Float32Array,from:T.Vector3,way:T.Vector3,near:number,far:number){
 for(let i=0;i<t.length;i+=9){
  const ax=t[i]!,ay=t[i+1]!,az=t[i+2]!,ux=t[i+3]!-ax,uy=t[i+4]!-ay,uz=t[i+5]!-az,vx=t[i+6]!-ax,vy=t[i+7]!-ay,vz=t[i+8]!-az
  const px=way.y*vz-way.z*vy,py=way.z*vx-way.x*vz,pz=way.x*vy-way.y*vx,det=ux*px+uy*py+uz*pz
  if(det<1e-9)continue
  const sx=from.x-ax,sy=from.y-ay,sz=from.z-az,u=sx*px+sy*py+sz*pz
  if(u<0||u>det)continue
  const qx=sy*uz-sz*uy,qy=sz*ux-sx*uz,qz=sx*uy-sy*ux,v=way.x*qx+way.y*qy+way.z*qz
  if(v<0||u+v>det)continue
  const d=(vx*qx+vy*qy+vz*qz)/det
  if(d>=near&&d<=far)return true
 }
 return false
}
