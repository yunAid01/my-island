import * as T from 'three'
import type {Region} from '../world/terrain.ts'
import {river,smooth} from '../world/home.ts'

// Shared by the open sea and the foam breaking at bridge piles.
export const surfaceLift=`    float swell=.053*sin(dot(point,vec2(.93,.48))-time*1.83)
               +.024*sin(dot(point,vec2(-1.25,1.5))-time*2.47);
    float surge=.085*sin(time*1.32+depthAt*3.2+.38*sin(point.x+.52*point.y));
    float lift=mix(surge,swell,smoothstep(.1,1.6,depthAt));
`

// Measure the winding route once per row. Both waves and foam then follow the
// same channel on the original shore grid without a second overlapping mesh.
function channels(geo:T.PlaneGeometry,id:'home'|'amazon'){
 const p=geo.attributes.position!
 const {widthSegments:w,heightSegments:h}=geo.parameters
 const flow=new T.BufferAttribute(new Float32Array(p.count*3),3)
 const home=id==='home'
 let length=0,x0=0,z0=0
 for(let i=0;i<=h;i++){
  const start=i*(w+1),z=p.getZ(start)
  const x=home?river(z):2.75*Math.sin(z*.58)
  if(i)length+=Math.hypot(x-x0,z-z0)
  x0=x
  z0=z
  const mouth=home?smooth(-13,-9,z)*smooth(17,11,z):smooth(13,8,Math.abs(z))
  for(let j=start;j<=start+w;j++){
   const across=p.getX(j)-x
   flow.setXYZ(j,across,length,mouth*smooth(2.28,.98,Math.abs(across)))
  }
 }
 geo.setAttribute('current',flow)
}
export function sea(id:Region,ground:T.PlaneGeometry,colors:T.Color[],sky:{tint:T.Color,glow:T.Color}){
 const geo=ground.clone(),pos=geo.attributes.position!
 const stream=id==='home'||id==='amazon'
 geo.deleteAttribute('color').deleteAttribute('normal').deleteAttribute('uv')
 const edge=ground.parameters.width/2-.001
 const horizon=id==='home'?330:105
 const depths=new Float32Array(pos.count)
 for(let i=0;i<pos.count;i++){
  depths[i]=-.7-pos.getY(i)
  // Stretch the last ocean ring only. The shore samples must stay aligned.
  if(Math.abs(pos.getX(i))>edge)pos.setX(i,Math.sign(pos.getX(i))*horizon)
  if(Math.abs(pos.getZ(i))>edge)pos.setZ(i,Math.sign(pos.getZ(i))*horizon)
  pos.setY(i,-.7)
 }
 geo.setAttribute('depthAt',new T.BufferAttribute(depths,1))
 if(stream)channels(geo,id)
 const material=new T.ShaderMaterial({
  defines:stream?{CHANNEL:1}:{},
  uniforms:{time:{value:0},deep:{value:colors[4]},shallow:{value:colors[5]},skyTint:{value:sky.tint},skyGlow:{value:sky.glow}},
  vertexShader:`
  uniform float time;
  attribute float depthAt;
  varying float depthV;
  varying vec2 point;
  #ifdef CHANNEL
   attribute vec3 current;
   varying vec3 flow;
  #endif
  void main(){
    point=position.xz;
    vec3 p=position;
    ${surfaceLift}
    #ifdef CHANNEL
     flow=current;
     float drift=current.y-time*.57;
     float wave=.028*sin(4.6*drift+sin(3.*current.x))+.012*cos(7.*drift-current.x);
     lift=mix(lift,wave,current.z);
    #endif
    depthV=depthAt+lift;
    p.y+=lift;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`
  uniform float time;
  uniform vec3 deep,shallow,skyTint,skyGlow;
  varying float depthV;
  varying vec2 point;
  #ifdef CHANNEL
   varying vec3 flow;
  #endif
  void main(){
    vec2 p=point;
    float depth=max(0.,depthV);
    vec2 q=mat2(.88,-.47,.47,.88)*p;
    float chop=sin(2.4*q.x+1.7*q.y-time*2.2)+.36*sin(4.2*q.y+time);
    float ripple=sin(q.y*8.+chop*1.1-time*2.6+sin(q.x*1.9));
    float facet=sin(q.y*14.+3.*chop-time*1.8+sin(4.*q.x));
    float pulse=.5+.5*cos(q.x*1.55+time*1.25+sin(q.y));
    // Broken, short glints instead of long white bands across open water.
    // Use existing waves to offset their interference and keep the deep sea quiet.
    float breaker=.5+.5*sin(q.x*.83+q.y*.62+time*.43+.9*chop);
    float sparkle=pow(max(0.,ripple*.62+facet*.38),10.)*pulse*smoothstep(.35,.84,breaker);
    float shadow=smoothstep(.0,3.15,depth+.075*chop);
    vec3 c=mix(shallow,deep,shadow);
    float caustic=pow(1.-abs(sin(q.x*3.1+chop)*.5+.5*facet),8.);
    c+=vec3(.14,.22,.18)*caustic*(1.-shadow)*.54;
    c+=.024*chop+.012*ripple+.39*sparkle;
    float edge=depth+.021*chop+.016*facet;
    float swash=1.-smoothstep(.015,.095,edge);
    float crest=depth*8.7+time*1.32+.45*chop+.22*facet;
    float lace=pow(max(0.,cos(crest)),5.)*smoothstep(-.45,.6,chop+.63*ripple);
    // A fainter second advancing crest and a little irregular broken lace.
    // Both are driven by the same depth and wave time as the existing swell.
    float retreat=1.-smoothstep(.026,.102,abs(depth-(.27+.064*sin(time*1.32+.85*chop))));
    float flecks=smoothstep(-.44,.56,facet+.35*chop);
    float foam=clamp(swash+.62*lace*(1.-smoothstep(.1,.94,depth))+.30*retreat*flecks*(1.-swash),0.,1.);
    vec3 result=mix(c,vec3(.90,1.,.96),foam);
    #ifdef CHANNEL
     if(flow.z>0.){
      float v=flow.y-time*.57;
      float u=flow.x+.052*sin(v*3.+flow.x*4.)+.04*cos(v*4.8-flow.x);
      float ripple=sin(9.*v+sin(u*12.));
      float curl=sin(u*18.+.7*sin(v*3.))+.54*cos(u*31.-v*2.);
      float thread=smoothstep(.82,1.51,curl)*smoothstep(.35,.99,sin(4.*v+7.*u+ripple));
      float rim=1.-smoothstep(.015,.17,depth+.029*curl+.016*ripple);
      float lace=thread*(1.-smoothstep(.17,.62,depth));
      vec3 fresh=mix(shallow,deep,.12+.51*smoothstep(.08,1.45,depth));
      fresh+=.016*curl+.011*ripple+.22*thread+.081*caustic;
      vec3 channel=mix(fresh,vec3(.86,1.,.95),clamp(.86*rim+.74*lace,0.,1.));
      result=mix(result,channel,flow.z);
     }
    #endif
    float gleam=.5+.5*cos(.53*p.x+.038*chop+.09*ripple);
    vec3 color=mix(result,deep,smoothstep(26.,62.,length(p)));
    color*=${id==='lava'?'mix(skyTint,vec3(1.),.6)':'skyTint'};
    color+=skyGlow*(.09+.47*sparkle+.18*gleam*gleam)*(.36+.64*shadow);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`
 })
 return new T.Mesh(geo,material)
}
