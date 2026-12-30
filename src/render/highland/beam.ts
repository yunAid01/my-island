import * as T from 'three'
import {poolMap} from '../sky/nightfall.ts'
import {duskLevel} from '../parts/window-glow.ts'

// The lamp of the lighthouse. Its light is thickest at the glass, melts away
// over the water and has no edge, so it reads as mist catching the light.
const long=30
function shaft(near:number,far:number,strength:number,night:{readonly value:number}){
 const form=new T.CylinderGeometry(near,far,long,40,1,true).translate(0,-long/2,0).rotateX(-Math.PI/2)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  uniforms:{night,strength:{value:strength},tint:{value:new T.Color(0xffdf9a)},core:{value:new T.Color(0xfff6dc)}},
  vertexShader:`varying float along;varying vec3 facing,eye;
   void main(){along=abs(position.z)/${long}.;vec4 p=modelViewMatrix*vec4(position,1.);eye=-p.xyz;facing=normalMatrix*normal;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`uniform float night,strength;uniform vec3 tint,core;varying float along;varying vec3 facing,eye;
   void main(){
    float soft=pow(abs(dot(normalize(facing),normalize(eye))),2.2);
    float fade=pow(1.-along,2.1)*smoothstep(0.,.03,along);
    gl_FragColor=vec4(mix(core,tint,smoothstep(0.,.35,along)),soft*fade*strength*(.10+.90*night));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 return new T.Mesh(form,m)
}
function halo(size:number,color:number,day:number,night:number){
 const s=new T.Sprite(new T.SpriteMaterial({map:poolMap(),color,transparent:true,opacity:day,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
 s.scale.setScalar(size);s.onBeforeRender=()=>{s.material.opacity=day+(night-day)*duskLevel.value};return s
}
export function seaBeam(){
 const g=new T.Group(),night=duskLevel,turning=new T.Group()
 for(const back of [0,Math.PI])for(const [near,far,strength] of [[.3,2.9,.5],[.16,1.2,.6]] as const){
  const ray=shaft(near,far,strength,night);ray.rotation.y=back;turning.add(ray)
 }
 g.add(turning,halo(7.5,0xffc873,.06,.5),halo(2.6,0xfff3cf,.3,.95))
 return {root:g,turn(t:number){turning.rotation.y=t*.35}}
}
