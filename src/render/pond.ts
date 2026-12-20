import * as T from 'three'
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
  uniforms:{time:{value:0},tint:{value:new T.Color(site.tint)}},
  vertexShader:'varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float time;uniform vec3 tint;
  void main(){
   float d=length(p),wave=sin(p.y*70.+sin(p.x*30.+time)+time*2.);
   float glints=smoothstep(.91,1.,wave)*smoothstep(.4,.9,sin(p.x*27.-time*.7));
   vec3 c=mix(tint*.43,tint,smoothstep(.0,.95,d));
   c+=.32*glints+.3*smoothstep(.92,.98,d+.012*wave);
   gl_FragColor=vec4(c,${site.shallow?'0.60':'1.'});
   #include <colorspace_fragment>
  }`
 }))
 surface.rotation.x=-Math.PI/2
 root.add(surface)
 const shoal=group(root)
 const fry=Array.from({length:site.shallow?6:3},(_,i)=>{
  const body=group(shoal)
  shape(body,stone,0x16454f,0,0,0,.11,.016,.29)
  shape(body,stone,0x16454f,0,0,-.27,.14,.012,.095)
  batch(body)
  return body
 })
 return (t:number)=>{
  surface.material.uniforms.time!.value=t
  fry.forEach((body,i)=>{
   const p=fryAt(site,i,t)
   body.position.set(p.x,.014,p.z)
   body.rotation.y=p.yaw
  })
 }
}
