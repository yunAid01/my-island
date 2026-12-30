import * as T from 'three'
import {height} from '../../world/land/terrain.ts'
import {sandStrength,weatherAge} from '../../world/sky/island-weather.ts'

// Tileable random samples. The shader advects several frequencies at different
// speeds so the fine ripples break away from the main rolling front.
function field(seed:number){
 const data=new Uint8Array(128*128)
 let state=(seed|0)^0x59ca7261
 for(let i=0;i<data.length;i++){
  state=(Math.imul(1664525,state)+1013904223)>>>0
  data[i]=state>>>24
 }
 const texture=new T.DataTexture(data,128,128,T.RedFormat)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.generateMipmaps=true
 texture.magFilter=T.LinearFilter
 texture.minFilter=T.LinearMipmapLinearFilter
 texture.needsUpdate=true
 return texture
}
export function sandDrift(parent:T.Object3D,seed:number,reduced:boolean){
 const grain=field(seed),clock={value:0},strength={value:0}
 const base=new T.PlaneGeometry(26,26,146,146).rotateX(-Math.PI/2)
 const p=base.getAttribute('position')
 for(let i=0;i<p.count;i++)p.setY(i,height('desert',p.getX(i),p.getZ(i),seed))
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{grain:{value:grain},clock,strength},
  vertexShader:`
   varying vec3 bed;
   varying float layer;
   uniform float clock,strength;
   void main(){
    layer=float(gl_InstanceID);
    bed=position;
    vec3 p=position;
    float roll=sin(3.1*p.z+1.65*p.x-clock*2.0)+.55*sin(6.3*p.z+p.x+clock);
    p.y+=.075+strength*(.11+.06*roll+layer*(.46+.2*roll));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec3 bed;
   varying float layer;
   uniform sampler2D grain;
   uniform float clock,strength;
   float n(vec2 p){return texture2D(grain,(p+.5)/128.).r;}
   void main(){
    float t=clock*(.94+layer*.38);
    vec2 p=bed.xz+vec2(-t,layer*21.);
    float curl=n(p*vec2(.8,1.95)+vec2(.32*t,0.))-.5;
    p.y+=.115*sin(p.x*2.3+bed.z*2.5+t*.7)+.19*curl;
    float billow=n(p*vec2(1.25,4.3))*.55+n(p*vec2(2.2,11.)-vec2(t,0.))*.3+.15*curl;
    float threads=n(p*vec2(3.,49.)+vec2(-2.*t,1.));
    float glint=n(p*vec2(51.,240.)-vec2(t*11.,0.));
    float veil=smoothstep(.32,.67,billow+.12*threads);
    float rim=smoothstep(.47,.75,billow+.28*threads);
    float alpha=veil*(.36+.18*rim)+smoothstep(.81,.96,glint)*.47;
    alpha*=strength*smoothstep(.01,.32,bed.y)*(1.-layer*.26);
    vec3 dust=mix(vec3(.84,.36,.115),vec3(1.,.91,.66),smoothstep(.15,.67,billow+.32*rim));
    gl_FragColor=vec4(dust,alpha);
    #include <colorspace_fragment>
   }`
 })
 mat.addEventListener('dispose',()=>grain.dispose())
 const wind=new T.InstancedMesh(base,mat,reduced?1:2)
 wind.name='dune-wind'
 wind.userData.owned=true
 wind.visible=false
 wind.frustumCulled=false
 parent.add(wind)
 return (seconds:number)=>{
  const age=weatherAge('desert',seconds)
  strength.value=sandStrength(age)*(reduced?.55:1)
  wind.visible=strength.value>0
  if(wind.visible)clock.value=age*(reduced?.2:1.25)
 }
}
