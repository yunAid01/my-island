import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {made,type Made} from './city-finish.ts'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Merge many small static parts into one vertex-coloured mesh. Plain boxes
// and low cylinders keep a city block to a few draw calls on phones.
// A unit block with its edges rolled over, for things people sit at and touch.
export const soft=new RoundedBoxGeometry(1,1,1,1,.13)
const unitBox=new T.BoxGeometry(1,1,1)
const cylinders=new Map<string,T.CylinderGeometry>()
const balls=new Map<number,T.SphereGeometry>()
const cyl=(seg:number,top:number)=>{
 const k=seg+':'+top
 if(!cylinders.has(k))cylinders.set(k,new T.CylinderGeometry(top,1,1,seg))
 return cylinders.get(k)!
}
const ballGeo=(seg:number)=>{
 if(!balls.has(seg))balls.set(seg,new T.SphereGeometry(1,seg,Math.max(4,seg*2/3|0)))
 return balls.get(seg)!
}
const dummy=new T.Object3D(),tint=new T.Color()

export type Kit=ReturnType<typeof kit>
export function kit(){
 const parts:T.BufferGeometry[]=[]
 let next:Made=made.paint
 function put(g:T.BufferGeometry,c:number,x:number,y:number,z:number,sx:number,sy:number,sz:number,ry=0,rx=0,rz=0){
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.scale.set(sx,sy,sz);dummy.updateMatrix()
  const part=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(dummy.matrix)
  part.deleteAttribute('uv')
  tint.setHex(c)
  const n=part.getAttribute('position').count,rgb=new Float32Array(n*3)
  for(let i=0;i<n;i++){rgb[i*3]=tint.r;rgb[i*3+1]=tint.g;rgb[i*3+2]=tint.b}
  part.setAttribute('color',new T.BufferAttribute(rgb,3))
  part.setAttribute('made',new T.BufferAttribute(new Float32Array(n).fill(next),1));next=made.paint
  parts.push(part)
 }
 const api={
  // What the very next part is made of (city-finish.ts); paint if unsaid.
  as(m:Made){next=m;return api},
  box:(c:number,x:number,y:number,z:number,w:number,h:number,d:number,ry=0,rx=0,rz=0)=>put(unitBox,c,x,y,z,w,h,d,ry,rx,rz),
  // Cylinder of radius r (bottom) tapering to r*top, standing on its centre.
  cyl:(c:number,x:number,y:number,z:number,r:number,h:number,seg=10,top=1,ry=0,rx=0,rz=0)=>put(cyl(seg,top),c,x,y,z,r,h,r,ry,rx,rz),
  ball:(c:number,x:number,y:number,z:number,sx:number,sy=sx,sz=sx,seg=10)=>put(ballGeo(seg),c,x,y,z,sx,sy,sz),
  geo:(g:T.BufferGeometry,c:number,x:number,y:number,z:number,sx=1,sy=1,sz=1,ry=0,rx=0,rz=0)=>put(g,c,x,y,z,sx,sy,sz,ry,rx,rz),
  count:()=>parts.length,
  mesh(name:string,material?:T.Material){
   const geo=mergeGeometries(parts,false)!
   parts.length=0
   const mat=material??new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
   const m=new T.Mesh(geo,mat);m.name=name;m.castShadow=m.receiveShadow=true
   return m
  }
 }
 return api
}

// Painted signs share one material per text; text is drawn at real size.
export function signTexture(text:string,bg:string,ink:string,wide=4){
 const c=document.createElement('canvas');c.width=128*wide;c.height=128
 const g=c.getContext('2d')!
 g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)
 g.strokeStyle=ink;g.globalAlpha=.35;g.lineWidth=8;g.strokeRect(8,8,c.width-16,c.height-16);g.globalAlpha=1
 g.fillStyle=ink;g.font='bold 64px Jua,sans-serif';g.textAlign='center';g.textBaseline='middle'
 g.fillText(text,c.width/2,68,c.width-40)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
export function signBoard(parent:T.Object3D,text:string,x:number,y:number,z:number,w:number,ry=0,bg='#fff4d7',ink='#334b55'){
 const h=w/4,m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:signTexture(text,bg,ink),toneMapped:false}))
 m.position.set(x,y,z);m.rotation.y=ry;m.name='city-sign';parent.add(m)
 return m
}

// See-through circle: building fragments between the camera and the player
// are dithered away, so the narrow lanes stay readable from the follow camera.
export const cutawayView={player:{value:new T.Vector3(0,-999,0)},eye:{value:new T.Vector3()},radius:{value:2.6}}
export function cutaway<M extends T.Material>(m:M){
 m.onBeforeCompile=shader=>{
  shader.uniforms.cutPlayer=cutawayView.player;shader.uniforms.cutEye=cutawayView.eye;shader.uniforms.cutRadius=cutawayView.radius
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCutWorld;')
   .replace('#include <project_vertex>','#include <project_vertex>\nvec4 cutAt=vec4(transformed,1.);\n#ifdef USE_INSTANCING\ncutAt=instanceMatrix*cutAt;\n#endif\nvCutWorld=(modelMatrix*cutAt).xyz;')
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCutWorld;uniform vec3 cutPlayer;uniform vec3 cutEye;uniform float cutRadius;')
   .replace('void main() {','void main() {\n{vec3 a=cutEye,b=cutPlayer+vec3(0.,1.,0.),ab=b-a;float t=clamp(dot(vCutWorld-a,ab)/dot(ab,ab),0.,1.);\nfloat d=length(vCutWorld-(a+ab*t));float keep=smoothstep(cutRadius*.94,cutRadius,d);\nvec2 px=mod(floor(gl_FragCoord.xy),2.);float n=(2.*px.x+3.*px.y-4.*px.x*px.y+.5)/4.;\nif(t<.93&&vCutWorld.y>.35&&n>keep)discard;}')
 }
 m.customProgramCacheKey=()=>'city-cutaway-edge'
 return m
}
