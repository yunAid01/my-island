import * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'
import {river,smooth} from '../../world/homes/home.ts'
import {surfaceLift,tideUniform,shoreFoam} from './surf.ts'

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
 const {width,height}=ground.parameters,edge=width/2-.001,brim=height/2-.001
 const horizon=id==='home'?330:105
 const depths=new Float32Array(pos.count)
 for(let i=0;i<pos.count;i++){
  depths[i]=-.7-pos.getY(i)
  // Stretch the last ocean ring only. The shore samples must stay aligned.
  if(Math.abs(pos.getX(i))>edge)pos.setX(i,Math.sign(pos.getX(i))*horizon)
  if(Math.abs(pos.getZ(i))>brim)pos.setZ(i,Math.sign(pos.getZ(i))*horizon)
  pos.setY(i,-.7)
 }
 geo.setAttribute('depthAt',new T.BufferAttribute(depths,1))
 if(stream)channels(geo,id)
 const time={value:0}
 const material=new T.ShaderMaterial({
  defines:stream?{CHANNEL:1}:{},
  uniforms:{time,tide:tideUniform(time),deep:{value:colors[4]},shallow:{value:colors[5]},skyTint:{value:sky.tint},skyGlow:{value:sky.glow}},
  vertexShader:`
  uniform float time;
  uniform vec4 tide;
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
  uniform vec4 tide;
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
    // Fade subpixel ripples in the map view; retain broad colour changes.
    float detail=1.-smoothstep(.026,.14,max(fwidth(p.x),fwidth(p.y)));
    float breaker=.5+.5*sin(q.x*.83+q.y*.62+time*.43+.9*chop);
    float fleck=.5+.5*sin(q.x*18.+2.*chop+q.y*4.+time*1.62);
    float sparkle=pow(max(0.,ripple*.57+facet*.43),12.)*pulse*fleck*detail;
    float shadow=smoothstep(0.,3.15,depth+.048*chop);
    // Seen from a hill, even swells all the way out read as a woven grid.
    float calm=${id==='home'?'0.':'smoothstep(13.5,22.,length(p))'};
    shadow=mix(shadow,.86,calm);
    vec3 c=mix(shallow,deep,shadow);
    float cell=sin(q.x*8.6+1.7*chop)+sin(q.y*10.1+1.2*ripple)+.53*facet;
    float caustic=(1.-smoothstep(.0,.24,abs(cell)))*(.25+.75*breaker)*detail;
    c+=vec3(.09,.16,.13)*caustic*(1.-shadow)*.28;
    c+=.012*chop*(1.-calm)+(.006*ripple+.24*sparkle)*detail;
    ${shoreFoam}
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
    vec3 color=mix(result,deep,${id==='home'?'smoothstep(54.,90.,length(p))':'smoothstep(26.,62.,length(p))'});
    color*=${id==='lava'?'mix(skyTint,vec3(1.),.6)':'skyTint'};
    color+=skyGlow*(.09+.47*sparkle+.18*gleam*gleam)*(.36+.64*shadow);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`
 })
 return new T.Mesh(geo,material)
}
