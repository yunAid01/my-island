import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {kit,type Kit} from '../city-kit.ts'
import {lightsUp,poolMaterial} from '../../sky/nightfall.ts'
import {PI,sin,cos} from './paint.ts'

export class Lenses{
 parts:T.BufferGeometry[]=[]
 add(g:T.BufferGeometry,color:number,sig:number,slot:number,x:number,y:number,z:number,yaw:number){
  const p=g.clone().toNonIndexed();p.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,yaw,0)),new T.Vector3(1,1,1)))
  p.deleteAttribute('uv');p.deleteAttribute('normal')
  const n=p.getAttribute('position').count,c=new T.Color(color),rgb=new Float32Array(n*3),gs=new Float32Array(n).fill(sig),sl=new Float32Array(n).fill(slot)
  for(let i=0;i<n;i++)c.toArray(rgb,i*3)
  p.setAttribute('color',new T.BufferAttribute(rgb,3));p.setAttribute('sig',new T.BufferAttribute(gs,1));p.setAttribute('slot',new T.BufferAttribute(sl,1))
  this.parts.push(p)
 }
 mesh(state:{value:number[]}){
  const m=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
  m.onBeforeCompile=s=>{
   s.uniforms.sigState=state
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float sig;attribute float slot;uniform float sigState[8];varying float vLit;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nfloat st=0.;for(int i=0;i<8;i++)if(abs(float(i)-sig)<.5)st=sigState[i];\nvLit=abs(slot-st)<.5?1.:0.;')
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLit;')
    .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.14,1.35,vLit);')
  }
  m.customProgramCacheKey=()=>'city-signal-lens'
  const mesh=new T.Mesh(mergeGeometries(this.parts,false)!,m);mesh.name='city-signal-lenses'
  return mesh
 }
}
// A horizontal head facing `yaw` (towards the drivers it serves): from the
// driver's left, red, yellow, green, each under a visor, on a black backplate.
export function carHead(k:Kit,L:Lenses,x:number,y:number,z:number,yaw:number,sig:number){
 const fx=sin(yaw),fz=cos(yaw),lx=-cos(yaw),lz=sin(yaw)
 k.box(0x1f2429,x,y,z,1.32,.42,.26,yaw);k.box(0x14181c,x-fx*.14,y,z-fz*.14,1.5,.56,.03,yaw)
 const lens=new T.CircleGeometry(.12,14);
 [[0xff3b30,0],[0xffb21f,1],[0x2fd36b,2]].forEach(([c,slot],i)=>{
  const u=(1-i)*.42,cx=x+lx*u+fx*.135,cz=z+lz*u+fz*.135
  L.add(lens,c!,sig,slot!,cx,y,cz,yaw)
  k.box(0x1f2429,cx+fx*.09,y+.15,cz+fz*.09,.3,.025,.2,yaw)
 })
}
export function walkHead(k:Kit,L:Lenses,x:number,y:number,z:number,yaw:number,sig:number){
 const fx=sin(yaw),fz=cos(yaw)
 k.box(0x1f2429,x,y,z,.36,.72,.2,yaw)
 const lens=new T.PlaneGeometry(.26,.26)
 L.add(lens,0xff4a3a,sig,0,x+fx*.105,y+.17,z+fz*.105,yaw)
 L.add(lens,0x37e07a,sig,2,x+fx*.105,y-.17,z+fz*.105,yaw)
 // Little figures in the lenses: standing above, walking below.
 for(const [dy,dx,lean] of [[.17,0,0],[-.17,.02,.35]] as const){
  k.box(0x1f2429,x+fx*.112-cos(yaw)*dx,y+dy-.02,z+fz*.112+sin(yaw)*dx,.035,.12,.004,yaw,0,lean)
  k.box(0x1f2429,x+fx*.112,y+dy+.07,z+fz*.112,.05,.05,.004,yaw)
 }
}
// 8 m LED streetlight with a short rising arm over the carriageway.
const lampHeads:[number,number,number][]=[]
export function streetlight(k:Kit,x:number,z:number,yaw:number){
 const ax=sin(yaw),az=cos(yaw)
 lampHeads.push([x+ax*1.85,z+az*1.85,yaw])
 k.box(0xb9b3a7,x,.2,z,.42,.16,.42)
 k.cyl(0x8a949d,x,.6,z,.13,.8,10)
 k.cyl(0x8a949d,x,4.6,z,.11,7.4,10,.6)
 k.box(0x8a949d,x+ax*.9,8.18,z+az*.9,.08,.08,1.9,yaw,-.12)
 k.box(0x6d767e,x+ax*1.85,8.27,z+az*1.85,.32,.09,.72,yaw)
}
// Lamp lenses (one mesh that glows after dark) and the pools of light they
// throw on the road and pavement (one additive mesh, hidden by day).
export function lamps(root:T.Object3D){
 const faces=kit(),pools:T.BufferGeometry[]=[]
 for(const [x,z,yaw] of lampHeads){
  faces.box(0xfff5d8,x,8.215,z,.26,.02,.6,yaw)
  const g=new T.PlaneGeometry(11,11);g.rotateX(-PI/2);g.translate(x,.16,z);pools.push(g)
 }
 lampHeads.length=0
 root.add(faces.mesh('city-lamp-lenses',lightsUp(new T.MeshStandardMaterial({vertexColors:true,emissive:0xffe2a8,emissiveIntensity:.05}),{emissive:[.05,2.4]})))
 const pool=new T.Mesh(mergeGeometries(pools,false)!,poolMaterial(0xffc978,.55));pool.name='city-lamp-pools';pool.visible=false;pool.renderOrder=3;root.add(pool)
}
