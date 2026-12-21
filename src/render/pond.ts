import * as T from 'three'
import {skyFor} from './daylight.ts'
import {group,shape,batch} from './toys.ts'
import {basins,fryAt,rim,type Basin} from '../world/basins.ts'
import {suspension} from './ropeway.ts'
import {span,rise} from '../world/harbor.ts'
import type {Region} from '../world/terrain.ts'

export function fishingPool(parent:T.Object3D,id:Region,seed=0){
 const water=basins.filter(b=>b.id===id).map(b=>lake(parent,b))
 const bridge=suspension(parent,id,seed)
 return (t:number)=>{bridge?.(t);for(const update of water)update(t)}
}
function lake(parent:T.Object3D,site:Basin){
 const {x,z,r}=site
 const root=group(parent,x/span,site.y/rise,z/span)
 root.scale.set(1/span,1/rise,1/span)
 const shore=group(root),stone=new T.DodecahedronGeometry(1,0)
 const count=Math.ceil(2*Math.PI*r/.65)
 const base=site.stone
 const depth=site.shallow?.12:site.id==='sky'?1.16:.29
 for(let i=0;i<count;i++){
  const a=2*Math.PI*i/count,d=rim(site,a)+.07*Math.sin(17*a)
  if(site.shallow&&i%5!==0)continue
  shape(shore,stone,i%3?base:0xf6edd5,site.stretch*d*Math.sin(a),-.42*depth,d*Math.cos(a),.48,.74*depth+.07,.56).rotation.y=a
 }
 batch(shore)
 const disk=new T.CircleGeometry(r,104)
 const pos=disk.getAttribute('position')
 for(let i=1;i<pos.count;i++){
  const a=Math.atan2(pos.getX(i),-pos.getY(i)),d=rim(site,a)
  pos.setXY(i,d*Math.sin(a)*site.stretch,-d*Math.cos(a))
 }
 const surface=new T.Mesh(disk,new T.ShaderMaterial({
  transparent:site.shallow,depthWrite:!site.shallow,
  uniforms:{time:{value:0},tint:{value:new T.Color(site.tint)},skyTint:{value:skyFor(parent).tint}},
  vertexShader:'varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float time;uniform vec3 tint,skyTint;
  void main(){
   float d=length(p),wave=sin(p.y*70.+sin(p.x*30.+time)+time*2.);
   float glints=smoothstep(.91,1.,wave)*smoothstep(.4,.9,sin(p.x*27.-time*.7));
   vec3 c=mix(tint*.43,tint,smoothstep(.0,.95,d));
   c+=.32*glints+.3*smoothstep(.92,.98,d+.012*wave);
   gl_FragColor=vec4(c*skyTint,${site.shallow?'0.60':'1.'});
   #include <colorspace_fragment>
  }`
 }))
 surface.rotation.x=-Math.PI/2
 root.add(surface)
 // Keep one draw per pond. The body anchor must be the same point the net tests.
 const n=site.shallow?6:3
 const shoal=new T.InstancedMesh(fryShape,shadow,n*5)
 shoal.name=site.shallow?'pond-fry-shallows':'pond-fry-deep'
 shoal.instanceMatrix.setUsage(T.DynamicDrawUsage)
 shoal.boundingSphere=new T.Sphere(new T.Vector3(),Math.max(1,site.stretch)*r+1)
 root.add(shoal)
 const joint=new T.Object3D(),part=new T.Object3D()
 function piece(index:number,x:number,z:number,w:number,h:number,angle:number){
  part.position.set(x,0,z);part.rotation.y=angle
  part.scale.set(w,.009,h)
  part.updateMatrix()
  shoal.setMatrixAt(index,part.matrix.premultiply(joint.matrix))
 }
 return (t:number)=>{
  surface.material.uniforms.time!.value=t
  for(let i=0;i<n;i++){
   const p=fryAt(site,i,t),j=i*5
   const beat=t*(8+i*.65)+i*2.4
   const flick=.46*Math.sin(beat-.65),fan=.16*Math.cos(beat)
   joint.position.set(p.x,.015,p.z)
   joint.rotation.y=Math.atan2(site.stretch*Math.sin(p.yaw),Math.cos(p.yaw))
   joint.scale.setScalar(.88+.071*(i%3))
   joint.updateMatrix()
   piece(j,0,0,.098,.246,0)
   for(let side=-1;side<=1;side+=2){
    const k=side<0?j+1:j+3
    piece(k,.082*side,-.022,.034,.084,side*(-.73+fan))
    const yaw=flick-side*.51
    piece(k+1,-.078*Math.sin(yaw),-.203-.078*Math.cos(yaw),.036,.11,yaw)
   }
  }
  shoal.instanceMatrix.needsUpdate=true
 }
}
const fryShape=new T.SphereGeometry(1,8,5)
const shadow=new T.MeshBasicMaterial({color:0x16454f})
