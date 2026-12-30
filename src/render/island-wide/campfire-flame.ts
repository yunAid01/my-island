import * as T from 'three'
import {duskLevel} from '../parts/window-glow.ts'

// Everything that burns shares one clock and one strength.
export const fireClock={value:0},firePower={value:.2}
const noise=`float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}`
const facing=`vec3 side=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])),lens=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);`
const quad=(low:number)=>new T.PlaneGeometry(1,1).translate(0,low,0)
function cards(count:number,low:number,values:(i:number)=>number[]){
 const flat=quad(low),g=new T.InstancedBufferGeometry();g.index=flat.index
 g.setAttribute('position',flat.getAttribute('position'));g.setAttribute('uv',flat.getAttribute('uv'))
 g.setAttribute('own',new T.InstancedBufferAttribute(new Float32Array(Array.from({length:count},(_,i)=>values(i)).flat()),4));g.instanceCount=count
 g.boundingSphere=new T.Sphere(new T.Vector3(0,1.6,0),3.2);return g
}
// Leaning cards turned to the camera: a wide body and small tongues in front
// and behind, each torn by rising noise into red, orange, yellow and a pale heart.
export function flames(){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:fireClock},
  vertexShader:`attribute vec4 own;varying vec2 p;varying float seed;void main(){${facing}
   p=vec2(uv.x*2.-1.,uv.y);seed=own.w;vec3 up=normalize(mix(vec3(0.,1.,0.),lens,.38));
   vec3 at=vec3(own.x,.2,own.y)+(side*position.x*.95+up*position.y*1.25)*own.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(at,1.);}`,
  fragmentShader:`uniform float time;varying vec2 p;varying float seed;${noise}
  void main(){
   float y=p.y,rise=time*(1.55+.2*fract(seed));
   float a=soft(vec2(p.x*1.7+seed*7.,y*2.4-rise)),b=soft(vec2(p.x*4.2-seed*3.,y*5.-rise*1.9));
   float x=p.x+(a-.5)*1.05*y+.12*sin(time*2.3+seed*9.+y*3.)*y;
   float wide=.66*pow(max(0.,1.-y*(.92+.35*(b-.5))),.72)*smoothstep(-.09,.2,y);
   float body=1.-abs(x)/max(wide,.001);
   float heat=body*1.15-y*.62+.42*(a-.5)+.3*(b-.5)+.12;
   vec3 c=mix(vec3(.86,.10,.02),vec3(1.,.32,.03),smoothstep(.02,.2,heat));
   c=mix(c,vec3(1.,.62,.08),smoothstep(.26,.42,heat));c=mix(c,vec3(1.,.9,.45),smoothstep(.58,.8,heat));
   float alpha=smoothstep(0.,.16,body)*smoothstep(0.,.07,y)*smoothstep(1.,.86,y);
   if(alpha<.01)discard;
   gl_FragColor=vec4(c*1.08,alpha*.96);
   #include <colorspace_fragment>
  }`})
 const list=[[-.2,-.2,.95,1.3],[.24,-.1,1.05,4.1],[0,0,1.55,2.6],[-.27,.2,.82,5.7],[.2,.3,.72,7.9]]
 const mesh=new T.Mesh(cards(list.length,.5,i=>list[i]!),m);mesh.name='campfire-flame';mesh.renderOrder=2;return mesh
}
// Sparks drift up and wink out; a few pale puffs thin away above them.
export function embers(){
 const puffs=5,count=27
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:fireClock},
  vertexShader:`attribute vec4 own;uniform float time;varying vec2 p;varying float life;varying float smoke;void main(){${facing}
   smoke=own.w;life=fract(time*own.z+own.x);float turn=own.y*6.283+life*(2.+3.*own.x);
   float out_=smoke>.5?.1+.45*life:.16+.55*life*own.y;float high=smoke>.5?1.35+1.7*life:.55+2.5*life*(.55+.45*own.y);
   float size=smoke>.5?.35+.75*life:(.035+.035*own.x)*(1.-.6*life);
   vec3 at=vec3(cos(turn)*out_+.35*life*life,high,sin(turn)*out_)+(side*position.x+lens*position.y)*size;
   p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(at,1.);}`,
  fragmentShader:`varying vec2 p;varying float life;varying float smoke;void main(){
   float r=1.-dot(p,p);if(r<=0.)discard;float fade=smoothstep(0.,.12,life)*(1.-life);
   gl_FragColor=smoke>.5?vec4(vec3(.62,.58,.56),r*r*fade*.17):vec4(mix(vec3(1.,.75,.25),vec3(1.,.25,.04),life),min(1.,r*2.)*smoothstep(0.,.35,fade));
   #include <colorspace_fragment>
  }`})
 const pick=(i:number,k:number)=>{const v=Math.sin(i*k)*43758.5;return v-Math.floor(v)}
 const mesh=new T.Mesh(cards(count,0,i=>[pick(i+1,12.9),pick(i+1,78.2),i<puffs?.16+.03*i:.28+.3*pick(i,37.7),i<puffs?1:0]),m);mesh.name='campfire-embers';mesh.renderOrder=3;return mesh
}
// Warm light on the paving: faint by day, wide after dusk.
export function glow(){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{power:firePower},
  vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float power;varying vec2 p;void main(){float r=max(0.,1.-length(p));gl_FragColor=vec4(vec3(1.,.42,.12)*power*r*r*.75,1.);}'})
 const mesh=new T.Mesh(new T.PlaneGeometry(11.6,11.6).rotateX(-Math.PI/2),m);mesh.position.y=.03;mesh.name='campfire-glow';mesh.renderOrder=1;return mesh
}
// The sides of stones and logs that look at the fire take its colour, and the
// charred wood in the middle breathes.
export function fireLit(m:T.MeshStandardMaterial,name:string){
 const before=m.onBeforeCompile.bind(m)
 m.name=name;m.customProgramCacheKey=()=>'fire-lit-'+name
 m.onBeforeCompile=(shader,renderer)=>{
  before(shader,renderer);shader.uniforms.firePower=firePower
  shader.vertexShader='varying vec3 fireAt;varying vec3 fireFace;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfireAt=position;fireFace=normal;')
  shader.fragmentShader='uniform float firePower;varying vec3 fireAt;varying vec3 fireFace;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {vec3 way=vec3(0.,.85,0.)-fireAt;float far=length(way);
   float seen=max(0.,dot(normalize(fireFace),way/far)*.8+.2);
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.46,.14)*firePower*seen*3.4/(1.+far*far*.28);
   float coal=smoothstep(.62,.12,length(fireAt.xz))*smoothstep(.75,.1,fireAt.y);
   totalEmissiveRadiance+=vec3(1.,.2,.03)*coal*(.35+firePower)*smoothstep(.2,.02,diffuseColor.r);}`)
 }
 return m
}
export function burn(t:number,active:boolean){
 fireClock.value=t%4096
 firePower.value=active?(.16+.84*duskLevel.value)*(1+.07*Math.sin(t*7.3)+.05*Math.sin(t*11.9+1)):0
}
