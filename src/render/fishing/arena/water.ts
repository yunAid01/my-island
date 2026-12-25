import * as T from 'three'
import type {ArenaTheme} from './themes.ts'

const noise=`float wave(vec2 p,float t){return sin(p.x*1.1+.8*sin(p.y*.7+t*.6)+t*.9)+sin(p.y*1.6+.9*sin(p.x*.8-t*.5)-t*1.1)+sin((p.x-p.y)*.9+t*.7);}
 float caustic(vec2 p,float t){return pow(max(0.,1.-abs(wave(p*1.3,t))*.6),6.);}`
// Clear near the jetty, so the fish show below; deep colour further out.
export function arenaWater(theme:ArenaTheme,clock:{value:number}){
 const uniforms={time:clock,shallow:{value:new T.Color(theme.shallow)},deep:{value:new T.Color(theme.deep)},haze:{value:new T.Color(theme.haze)},dim:{value:new T.Color(1,1,1)}}
 const m=new T.Mesh(new T.PlaneGeometry(150,120).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,
  vertexShader:'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform float time;uniform vec3 dim,shallow,deep,haze;varying vec3 p;'+noise+`void main(){
   float away=length(p.xz),d=smoothstep(3.,20.,away),far=smoothstep(28.,58.,away);
   float w=wave(p.xz*vec2(.8,1.5),time),light=caustic(p.xz*.8,time)*(1.-far);
   float glint=smoothstep(2.35,2.8,w)*(1.-far);
   vec3 c=mix(shallow,deep,d)*(1.+.045*w);c=mix(c,vec3(1.),light*.22+glint*.5*d);c=mix(c,haze,far);
   gl_FragColor=vec4(c*dim,max(mix(.3,.95,d)+.05*far,light*.35+glint*.6*d));
   #include <colorspace_fragment>
  }`}))
 m.position.z=-46;m.renderOrder=1;m.name='arena-water'
 return {mesh:m,dim:uniforms.dim}
}
// A sandy floor that falls away from the jetty, with light dancing on it.
export function arenaBed(theme:ArenaTheme,clock:{value:number}){
 const g=new T.PlaneGeometry(46,44,46,44).rotateX(-Math.PI/2),p=g.getAttribute('position')
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-14;p.setY(i,-1.25-1.9*T.MathUtils.smoothstep(-z,2,18)+.13*Math.sin(x*.9+z*.4)+.09*Math.sin(z*1.3-x*.5)+.05*Math.pow(Math.max(0,Math.abs(x)-7),1.3))}
 g.translate(0,0,-14);g.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({color:theme.bed,roughness:.95})
 mat.onBeforeCompile=s=>{
  s.uniforms.time=clock
  s.vertexShader='varying vec3 at;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nat=position;')
  s.fragmentShader='uniform float time;varying vec3 at;\n'+noise+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=1.+.5*caustic(at.xz*1.1,time);')
 }
 mat.customProgramCacheKey=()=>'arena-bed'
 const m=new T.Mesh(g,mat);m.receiveShadow=true;m.name='arena-bed';return m
}
export function arenaSky(theme:ArenaTheme){
 const uniforms={top:{value:new T.Color(theme.sky)},low:{value:new T.Color(theme.haze)},dim:{value:new T.Color(1,1,1)}}
 const m=new T.Mesh(new T.SphereGeometry(90,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,
  vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,low,dim;varying float h;void main(){gl_FragColor=vec4(mix(low,top,smoothstep(-.02,.42,h))*dim,1.);\n#include <colorspace_fragment>\n}'}))
 m.renderOrder=-1;m.name='arena-sky'
 return {mesh:m,dim:uniforms.dim}
}
