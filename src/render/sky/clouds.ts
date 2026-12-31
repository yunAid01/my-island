import * as T from 'three'
import {finish,type Slow} from '../../world/slow-work.ts'
import {skyFor} from './daylight.ts'
import {tileGeometry} from '../draw/draw-savings.ts'
import {sceneryBatch} from '../draw/scenery-pass.ts'

// The low cloud sea moves more slowly than nearby cumulus banks.
export const clouds=(parent:T.Object3D,seed:number)=>finish(gathering(parent,seed))
/** The same clouds in small steps, for an island that is built between frames. */
export function* gathering(parent:T.Object3D,seed:number):Slow<(t:number)=>void>{
 const {tint}=skyFor(parent)
 const sheet=new T.PlaneGeometry(230,230,230,230)
 sheet.rotateX(-Math.PI/2)
 const p=sheet.attributes.position!
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i)
  const u=x*.27+Math.cos(z*.33)+seed,v=z*.38+Math.sin(x*.43)
  p.setY(i,1.35*Math.sin(u)+.95*Math.cos(v)+.45*Math.sin(u*2.7+v)+.22*Math.cos(2*z-x))
 }
 yield
 sheet.computeVertexNormals()
 yield
 // The sheet runs far past every edge of the screen, and so do the banks below.
 tileGeometry(sheet,12,.01)
 yield
 const mat=new T.ShaderMaterial({
  uniforms:{skyTint:{value:tint}},
  vertexShader:`
  varying vec3 tone;
  void main(){
   float light=dot(normal,normalize(vec3(-.65,.8,.28)));
   float h=smoothstep(-2.6,3.,position.y+.5*light);
   tone=mix(vec3(.085,.38,.82),vec3(.85,.95,1.),h);
   tone+=.12*light;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`
  varying vec3 tone;
  uniform vec3 skyTint;
  void main(){
   gl_FragColor=vec4(tone*skyTint,1.);
   #include <colorspace_fragment>
  }`
 })
 const sea=new T.Mesh(sheet,mat)
 sea.position.y=-10
 parent.add(sea)
 yield

 const puff=new T.SphereGeometry(1,16,12)
 const v=puff.attributes.position!
 const colors=new Float32Array(v.count*3)
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
  const w=1+.045*Math.cos(x*7+y*4)*Math.sin(6*z)+.026*Math.sin(y*11+x*3)
  v.setXYZ(i,x*w,y*w,z*w)
  const t=T.MathUtils.smoothstep(y-.32*x,-.86,.79)
  new T.Color(0x93afe6).lerp(new T.Color(0xfffdf4),t).toArray(colors,3*i)
 }
 puff.setAttribute('color',new T.BufferAttribute(colors,3))
 const cloud=new T.InstancedMesh(puff,new T.MeshBasicMaterial({vertexColors:true}),26*12)
 // Unlit puffs borrow the hour's tint, or they would blaze white at midnight.
 cloud.material.color=tint
 cloud.userData.owned=true
 const m=new T.Object3D()
 for(let i=0;i<26;i++){
  const a=i*2.4+seed*.37,r=10.8+(i%6)*2.7
  const y=i%4===0?-4.9:i%3===0?-1.8:-6
  for(let j=0;j<12;j++){
   const b=j*2.4,d=Math.sqrt(j)*1.1,s=2.35-.14*j+.37*Math.sin(i+j)
   m.position.set(r*Math.cos(a)+d*Math.cos(b),y+.42*Math.cos(b),r*Math.sin(a)+.7*d*Math.sin(b))
   m.scale.set(1.24*s,s*.85,s)
   m.updateMatrix()
   cloud.setMatrixAt(i*12+j,m.matrix)
  }
 }
 parent.add(cloud);sceneryBatch(cloud)
 return (t:number)=>{
  cloud.material.color.copy(tint)
  sea.position.x=4*Math.sin(.047*t)
  cloud.position.set(1.3*Math.sin(.145*t),.28*Math.sin(.41*t),.67*Math.cos(.17*t))
 }
}
