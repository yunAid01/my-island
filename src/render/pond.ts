import * as T from 'three'
import {group,shape,batch} from './toys.ts'
import {pond,poolLevel} from '../world/waters.ts'
import {span,rise} from '../world/harbor.ts'
import type {Region} from '../world/terrain.ts'

export function fishingPool(parent:T.Object3D,id:Region){
 const site=pond(id)
 if(!site)return
 const {x,z,r}=site
 const root=group(parent,x/span,poolLevel(id)/rise,z/span)
 root.scale.set(1/span,1/rise,1/span)
 const shore=group(root),stone=new T.DodecahedronGeometry(1,0)
 const count=Math.ceil(2*Math.PI*r/.65)
 const base=id==='moon'?0x9481d2:id==='sky'?0xc5e5ff:0xbfa377
 const depth=id==='home'?.31:1.23
 for(let i=0;i<count;i++){
  const a=2*Math.PI*i/count,d=r+.07*Math.sin(17*a)
  shape(shore,stone,i%3?base:0xf6edd5,d*Math.sin(a),-.42*depth,d*Math.cos(a),.48,.74*depth+.07,.56).rotation.y=a
 }
 batch(shore)
 const surface=new T.Mesh(new T.CircleGeometry(r,80),new T.ShaderMaterial({
  uniforms:{time:{value:0},tint:{value:new T.Color(id==='moon'?0x7552cf:id==='sky'?0x43c4e9:0x1b9994)}},
  vertexShader:'varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float time;uniform vec3 tint;
  void main(){
   float d=length(p),wave=sin(p.y*70.+sin(p.x*30.+time)+time*2.);
   float glints=smoothstep(.91,1.,wave)*smoothstep(.4,.9,sin(p.x*27.-time*.7));
   vec3 c=mix(tint*.43,tint,smoothstep(.0,.95,d));
   c+=.32*glints+.3*smoothstep(.92,.98,d+.012*wave);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }))
 surface.rotation.x=-Math.PI/2
 root.add(surface)
 return (t:number)=>{surface.material.uniforms.time!.value=t}
}
