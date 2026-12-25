import * as T from 'three'
import {archShape} from './masonry.ts'

// Water, glass and moving light for the rooms inside the aquarium.
export const waterClock={value:0}
const caustic=`float ripple(vec2 p,float t){
 float a=sin(p.x*1.7+.8*sin(p.y*1.1+t*.7)+t),b=sin(p.y*2.1+.9*sin(p.x*1.3-t*.6)-t*.8),c=sin((p.x+p.y)*1.4+.7*sin(p.x*.9+t*.5));
 return pow(max(0.,1.-abs(a+b+c)*.55),5.);}`
function shimmer(color:number,base:number,strength:number,options:T.ShaderMaterialParameters={}){
 return new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,...options,
  uniforms:{time:waterClock,tint:{value:new T.Color(color)},base:{value:base},strength:{value:strength}},
  vertexShader:'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform float time;uniform vec3 tint;uniform float base;uniform float strength;varying vec3 p;'+caustic+'void main(){float r=ripple(p.xz*.9+vec2(p.y*.35),time);gl_FragColor=vec4(mix(tint,vec3(.86,1.,1.),r*.75),base+strength*r);\n#include <colorspace_fragment>\n}'})
}
// Dancing light on floors and sand. Purely added on top, so it never darkens.
export function lightOn(parent:T.Object3D,x:number,y:number,z:number,w:number,d:number,strength=.2){
 const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),shimmer(0x8fe6ff,0,strength,{blending:T.AdditiveBlending}))
 m.position.set(x,y,z);m.renderOrder=1;parent.add(m)
}
export function surface(parent:T.Object3D,x:number,y:number,z:number,w:number,d:number){
 const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),shimmer(0x2ba6cf,.1,.17))
 m.position.set(x,y,z);m.renderOrder=6;parent.add(m);return m
}
const pane=new T.MeshPhysicalMaterial({color:0x7fdcf5,transparent:true,opacity:.13,roughness:.06,metalness:0,depthWrite:false,side:T.DoubleSide})
export function glassWall(parent:T.Object3D,x:number,z:number,w:number,h:number,hole?:readonly [number,number]){
 const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath()
 if(hole)s.holes.push(new T.Path(archShape(hole[0],hole[1]).getPoints(20)))
 const m=new T.Mesh(new T.ShapeGeometry(s),pane);m.position.set(x,0,z);m.renderOrder=7;parent.add(m)
}
// The clear vault you walk through.
export function glassVault(parent:T.Object3D,wide:number,high:number,from:number,to:number){
 const outline=archShape(wide,high).getPoints(24),n=outline.length,points:number[]=[],faces:number[]=[]
 for(const z of [from,to])for(const p of outline)points.push(p.x,p.y,z)
 for(let i=1;i<n;i++)if(outline[i]!.y>0||outline[i-1]!.y>0)faces.push(i-1,i,n+i-1,n+i-1,i,n+i)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(faces);g.computeVertexNormals()
 const m=new T.Mesh(g,pane.clone());m.material.opacity=.17;m.material.color.setHex(0xbdf3ff);m.renderOrder=8;m.name='tunnel-glass';parent.add(m)
}
// Bubbles rise in a few steady columns.
export function bubbles(parent:T.Object3D,columns:readonly (readonly [x:number,z:number,top:number])[]){
 const each=9,mesh=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({color:0xd8f8ff,emissive:0x2d7f9c,transparent:true,opacity:.7,roughness:.15}),columns.length*each),q=new T.Object3D()
 mesh.frustumCulled=false;mesh.name='tank-bubbles';parent.add(mesh)
 return (t:number)=>{
  columns.forEach(([x,z,top],c)=>{for(let i=0;i<each;i++){
   const u=(i/each+t*.13+c*.37)%1
   q.position.set(x+.09*Math.sin(u*14+i),.4+(top-.5)*u,z+.08*Math.cos(u*11+i*2));q.scale.setScalar((.025+.035*((i*7)%5)/5)*(.6+.6*u));q.updateMatrix();mesh.setMatrixAt(c*each+i,q.matrix)
  }})
  mesh.instanceMatrix.needsUpdate=true
 }
}
