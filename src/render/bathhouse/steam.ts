import * as T from 'three'

export type Pool={x:number,z:number,w:number,d:number,y:number,puffs:number}
// Each puff fades out towards its own edge, so no ball shape is ever seen.
function mist(opacity:number){
 const m=new T.MeshBasicMaterial({name:'bath-steam',color:0xffffff,transparent:true,opacity,depthWrite:false})
 m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vEdge;').replace('#include <project_vertex>','#include <project_vertex>\nvEdge=dot(normalize(normalMatrix*mat3(instanceMatrix)*normal),normalize(-mvPosition.xyz));')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vEdge;').replace('#include <opaque_fragment>','diffuseColor.a*=pow(max(vEdge,0.),2.4);\n#include <opaque_fragment>')
 }
 m.customProgramCacheKey=()=>'bath-steam';return m
}
/** Soft puffs rising off warm water, all in one draw, moved by the clock alone. */
export function steamOver(root:T.Object3D,pools:readonly Pool[],opacity=.42){
 const total=pools.reduce((n,p)=>n+p.puffs,0),m=new T.Matrix4(),q=new T.Quaternion(),at=new T.Vector3(),size=new T.Vector3()
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),mist(opacity),total)
 mesh.name='bath-steam';mesh.frustumCulled=false;mesh.renderOrder=3;root.add(mesh)
 return (t:number,near=true)=>{
  mesh.visible=near;if(!near)return
  let n=0
  for(const p of pools)for(let j=0;j<p.puffs;j++){
   const life=(t*.14+j/p.puffs)%1,a=j*2.4+p.x,r=.25+.6*((j*.618)%1),s=.5*Math.sin(Math.PI*life)*(.6+life)+.001
   mesh.setMatrixAt(n++,m.compose(at.set(p.x+p.w*r*Math.sin(a)+.25*Math.sin(t*.5+j),p.y+.1+life*2.1,p.z+p.d*r*Math.cos(a)),q,size.set(s*1.15,s*.8,s)))
  }
  mesh.instanceMatrix.needsUpdate=true
 }
}
