import * as T from 'three'
import { rim,type Basin } from '../../world/land/basins.ts'
import type { Region } from '../../world/land/terrain.ts'

const lush=new Set<Region>(['home','amazon','squirrel'])
// Small groups of region-specific bank flora / mineral fins stay inside
// the existing basin edge. No extra playable land or collision is introduced.
const shoreline:Record<Region,readonly [number,number,number]>={
 home:[0x698445,0x94b965,0x845a37],amazon:[0x3d7653,0x75a34f,0xc89949],
 squirrel:[0x7d8740,0xc7ac52,0x8c6844],desert:[0x7c9553,0xbec982,0xa47d46],
 ice:[0x8cc9e2,0xe1f7ff,0xa9d7ed],sky:[0x9fddeb,0xe5f9f6,0x95c6e0],
 lava:[0x69505c,0xcd8770,0x9b6f6f],moon:[0x6e67a9,0xb4a4e9,0x9582c5],
 deep:[0x8773ae,0xdba3cf,0x9470b7]
}
function bankDetail(site:Basin){
 const [dark,bright,stem]=shoreline[site.id],organic=lush.has(site.id)||site.id==='desert'
 const points:number[]=[],colors:number[]=[],color=new T.Color()
 function tri(a:T.Vector3,b:T.Vector3,c:T.Vector3,tint:number){
  for(const p of [a,b,c]){points.push(p.x,p.y,p.z);color.setHex(tint).multiplyScalar(.84+Math.min(.22,p.y*.34));colors.push(color.r,color.g,color.b)}
 }
 // These surface ribbons sit at the inner edge of the existing rock ring.
 // Folded blades and crystal fins have thickness in silhouette, unlike billboards.
 const groups=site.shallow?5:4
 for(let i=0;i<groups;i++){
  const a=i*Math.PI*2/groups+.27+.13*Math.sin(site.x+i*2.7)
  for(let j=0;j<3;j++){
   const yaw=a+(j-1)*.045,d=rim(site,yaw)*(.865+.012*j)
   const x=site.stretch*d*Math.sin(yaw),z=d*Math.cos(yaw)
   const height=(organic?.3:.29)+.16*(1+Math.sin(i*2.4+j*1.9))*.5
   const w=organic?.045:.09
   const lean=organic?.13:.06
   const o=new T.Vector3(x,.008,z),m=o.clone().add(new T.Vector3(Math.sin(a)*lean*.25,height*.45,Math.cos(a)*lean*.25))
   const tip=o.clone().add(new T.Vector3(Math.sin(a)*lean,height,Math.cos(a)*lean))
   const side=new T.Vector3(Math.cos(a)*w,0,-Math.sin(a)*w)
   const front=m.clone().add(new T.Vector3(Math.sin(a)*w*.62,0,Math.cos(a)*w*.62))
   const left=m.clone().add(side),right=m.clone().sub(side)
   tri(o,left,front,dark);tri(o,front,right,stem)
   tri(left,tip,front,bright);tri(front,tip,right,dark)
   tri(o,right,left,dark);tri(left,right,tip,bright)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals()
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:organic?.84:.56,side:T.DoubleSide}))
 mesh.name='pond-bank-detail'
 mesh.receiveShadow=true
 return mesh
}

export {bankDetail,lush}
