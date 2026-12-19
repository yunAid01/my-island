import * as T from 'three'
import type {Region} from '../world/terrain.ts'
export function sea(id:Region,ground:T.PlaneGeometry,colors:T.Color[]){
 const geo=ground.clone(),pos=geo.attributes.position!
 const edge=ground.parameters.width/2-.001
 const depths=new Float32Array(pos.count)
 for(let i=0;i<pos.count;i++){
  depths[i]=-.7-pos.getY(i)
  // Stretch the last ocean ring only. The shore samples must stay aligned.
  if(Math.abs(pos.getX(i))>edge)pos.setX(i,Math.sign(pos.getX(i))*105)
  if(Math.abs(pos.getZ(i))>edge)pos.setZ(i,Math.sign(pos.getZ(i))*105)
  pos.setY(i,-.7)
 }
 geo.setAttribute('depthAt',new T.BufferAttribute(depths,1))
 const material=new T.ShaderMaterial({
  uniforms:{time:{value:0},deep:{value:colors[4]},shallow:{value:colors[5]}},
  vertexShader:`
  uniform float time;
  attribute float depthAt;
  varying float depthV;
  varying vec2 point;
  void main(){
    point=position.xz;
    vec3 p=position;
    float swell=.053*sin(dot(point,vec2(.93,.48))-time*1.83)
               +.024*sin(dot(point,vec2(-1.25,1.5))-time*2.47);
    float surge=.085*sin(time*1.32+depthAt*3.2+.38*sin(point.x+.52*point.y));
    float lift=mix(surge,swell,smoothstep(.1,1.6,depthAt));
    depthV=depthAt+lift;
    p.y+=lift;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`
  uniform float time;
  uniform vec3 deep,shallow;
  varying float depthV;
  varying vec2 point;
  void main(){
    vec2 p=point;
    float depth=max(0.,depthV);
    vec2 q=mat2(.88,-.47,.47,.88)*p;
    float chop=sin(2.4*q.x+1.7*q.y-time*2.2)+.36*sin(4.2*q.y+time);
    float ripple=sin(q.y*8.+chop*1.1-time*2.6+sin(q.x*1.9));
    float facet=sin(q.y*14.+3.*chop-time*1.8+sin(4.*q.x));
    float pulse=.5+.5*cos(q.x*1.55+time*1.25+sin(q.y));
    float sparkle=pow(max(0.,ripple*.62+facet*.38),9.)*pulse;
    float shadow=smoothstep(.0,3.15,depth+.075*chop);
    vec3 c=mix(shallow,deep,shadow);
    float caustic=pow(1.-abs(sin(q.x*3.1+chop)*.5+.5*facet),8.);
    c+=vec3(.14,.22,.18)*caustic*(1.-shadow)*.74;
    c+=.029*chop+.016*ripple+.77*sparkle;
    float edge=depth+.021*chop+.016*facet;
    float swash=1.-smoothstep(.015,.095,edge);
    float crest=depth*8.7+time*1.32+.45*chop+.22*facet;
    float lace=pow(max(0.,cos(crest)),5.)*smoothstep(-.45,.6,chop+.63*ripple);
    float foam=clamp(swash+.79*lace*(1.-smoothstep(.1,.94,depth)),0.,1.);
    vec3 result=mix(c,vec3(.90,1.,.96),foam);
    gl_FragColor=vec4(mix(result,deep,smoothstep(26.,62.,length(p))),1.);
    #include <colorspace_fragment>
  }`
 })
 return new T.Mesh(geo,material)
}
