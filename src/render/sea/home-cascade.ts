import * as T from 'three'
import {ravine} from './home-ravine.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {homeHeight,smooth} from '../../world/homes/home.ts'

type Water={time:{value:number},skyTint:{value:T.Color},skyGlow:{value:T.Color}}
const turbulence=`
 uniform float time;
 uniform vec3 skyTint,skyGlow;
 float hash(vec2 p){
  vec3 v=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
 }
 float noiseAt(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
    mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 vec3 daylight(vec3 c,float spec){
  return c*skyTint+skyGlow*(.03+.46*spec);
 }
`
const lip=(x:number)=>-10.14+.32*x+.033*Math.sin(x*10)
const outlet=(x:number)=>lip(x)+.524

// Stream distance becomes travel time at the lip. Match the velocity and
// tangent of the round crest to a ballistic fall in the scaled island space.
function curtain(parent:T.Object3D,water:Water,east:boolean){
 const w=east?20:52,run=36,arc=12,drop=34,angle=.98,r=.19,ratio=rise/span
 const geo=new T.PlaneGeometry(2,1,w,run+arc+drop)
 const pos=geo.attributes.position!
 const current=new T.BufferAttribute(new Float32Array(pos.count*2),2)
 for(let i=0;i<pos.count;i++){
  const col=pos.getX(i),row=Math.floor(i/(w+1))
  const u=Math.min(1,row/run),a=Math.min(1,Math.max(0,(row-run)/arc))*angle
  const t=Math.max(0,(row-run-arc)/drop)
  const x0=east?.818+col*.205:-.29+col*.707
  const x=x0+.08*Math.sin(6*u)*(1-u)+col*.041*t*t
  const edge=lip(x0),approach=(u-1)*(13.66+edge)
  const reach=.524-r*Math.sin(angle)
  const z=edge+approach+r*Math.sin(a)+reach*t
  const top=2.581+.129*x0+.025*Math.cos(8*x0)
  const fall=(top-.072)*ratio-r*(1-Math.cos(angle))
  const speed=reach*Math.tan(angle)
  const y=top-(r*(1-Math.cos(a))+speed*t+(fall-speed)*t*t)/ratio
  pos.setXYZ(i,x,u<1?Math.max(homeHeight(x,z)+.106,y):y,z)
  current.setXY(i,col,approach+r*a+reach*t/Math.cos(angle))
 }
 geo.setAttribute('current',current)
 const mat=new T.ShaderMaterial({
  uniforms:{...water,scale:{value:east?.36:1}},side:T.DoubleSide,
  transparent:true,depthWrite:false,forceSinglePass:true,
  vertexShader:`
   uniform float time;
   attribute vec2 current;
   varying vec2 st;
   void main(){
    st=current;
    vec3 p=position;
    float down=smoothstep(0.,.27,st.y);
    float v=st.y-time*.72;
    float wave=.012*sin(19.*st.x-7.*v)+.007*cos(41.*st.x+5.*v)+.017*sin(9.*st.x);
    p.z+=down*wave;p.y+=(1.-down)*wave;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:turbulence+`
   varying vec2 st;
   uniform float scale;
   void main(){
    float down=smoothstep(-.01,.22,st.y);
    float v=st.y-time*.72;
    float u=st.x*scale+.042*noiseAt(vec2(6.*v,st.x*5.));
    float fold=noiseAt(vec2(u*12.,v*1.84));
    float glint=noiseAt(vec2(u*38.+fold,v*3.4));
    float lace=noiseAt(vec2(u*69.,v*29.));
    float rim=smoothstep(.81,1.,abs(st.x)+.091*(lace-.5));
    float crest=1.-smoothstep(.015,.134,abs(st.y-.057+.079*(glint-.5)));
    float plunge=smoothstep(.55,.91,st.y+.19*(lace-.45));
    float strand=smoothstep(.62,.91,.55*fold+.45*glint);
    float streak=smoothstep(.66,.95,glint)*smoothstep(.26,.77,fold+.2*lace);
    vec3 deep=mix(vec3(.016,.32,.34),vec3(.027,.36,.45),down);
    vec3 tint=mix(deep,vec3(.112,.68,.72),.78*fold+.21*glint);
    float foam=plunge+rim*(.35+.42*glint)+.61*strand+.47*streak
      +crest*(.42+.54*lace)+smoothstep(.77,.99,lace)*.49;
    vec3 c=mix(tint,vec3(.93,1.,1.),clamp(foam,0.,1.));
    float opacity=mix(.78,.96,clamp(foam+.25*fold,0.,1.));
    gl_FragColor=vec4(daylight(c,crest+strand),opacity*(1.-.29*rim*(1.-plunge)));
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.Mesh(geo,mat)
 mesh.name=east?'falls-east':'falls-main'
 parent.add(mesh)
}

// A value of 1 marks the foam at the shoreline.
export function poolRadius(x:number,z:number){
 const u=x*.734,v=(z+9.15)*(z< -9.15?.71:1.162)
 return Math.hypot(u,v)+.045*Math.sin(7*u+2*v)+.028*Math.sin(14*v-9*u)
}

function plungePool(parent:T.Object3D,water:Water){
 const geo=new T.PlaneGeometry(3.1,2.02,66,46).rotateX(-Math.PI/2).translate(0,.13,-9.15)
 // Ease water down to the actual grass height along the shallow outer bank.
 const pos=geo.attributes.position!
 const bank=new T.BufferAttribute(new Float32Array(pos.count),1)
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  const d=poolRadius(x,z)
  bank.setX(i,d)
  if(d>.78)pos.setY(i,.13+(Math.min(.13,homeHeight(x,z)+.006)-.13)*smooth(.78,1,d))
 }
 geo.setAttribute('bank',bank)
 const mat=new T.ShaderMaterial({
  uniforms:water,
  vertexShader:`
   varying vec2 p;
   varying float distanceToEdge;
   attribute float bank;
   uniform float time;
   void main(){
    p=position.xz+vec2(0.,9.15);
    distanceToEdge=bank;
    vec3 q=position;
    q.y+=smoothstep(.02,.13,q.y)*(.009*sin(19.*length(p)-5.*time)+.006*cos(23.*p.x+time));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
   }`,
  fragmentShader:turbulence+`
   varying vec2 p;
   varying float distanceToEdge;
   void main(){
    vec2 v=p*vec2(.734,p.y<0.?.71:1.162);
    if(distanceToEdge>1.)discard;
    float dz=p.y+.466-.32*p.x-.033*sin(10.*p.x);
    float r=length(vec2(p.x-clamp(p.x,-.91,1.),dz));
    float run=5.7*time-24.*r;
    float chop=noiseAt(7.*v+vec2(0.,-.78*time));
    float bubbles=noiseAt(26.*v+.93*chop-vec2(.3,.78)*time);
    float eddy=sin(run+2.73*chop+.59*sin(v.x*7.));
    float ring=smoothstep(.77,.98,eddy)*smoothstep(.37,.74,bubbles);
    float froth=1.-smoothstep(.068,.45,r+.136*chop-.133*bubbles);
    float shore=smoothstep(.88,1.,distanceToEdge+.05*chop);
    vec3 c=mix(vec3(.012,.268,.378),vec3(.054,.696,.587),smoothstep(.19,.94,distanceToEdge));
    c+=vec3(.036,.119,.107)*(chop+.23*eddy);
    float white=shore*(.41+.58*bubbles)+.56*ring+froth*(.97+.39*bubbles);
    c=mix(c,vec3(.88,1.,.98),clamp(white,0.,1.));
    gl_FragColor=vec4(daylight(c,.33*shore+ring),1.);
    #include <colorspace_fragment>
   }`
 })
 const pool=new T.Mesh(geo,mat)
 pool.name='falls-pool';parent.add(pool)
}

function spray(parent:T.Object3D,water:Water){
 const anchors:number[]=[],seeds:number[]=[]
 for(let i=0;i<244;i++){
  const x=-.966+1.98*((i*.618034)%1)
  anchors.push(x,.14,outlet(x)+.039)
  seeds.push((i*.7539)%1,(i*.4046)%1,(i*.2169)%1,i<74?1:0)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(anchors,3))
 geo.setAttribute('seed',new T.Float32BufferAttribute(seeds,4))
 const mat=new T.ShaderMaterial({
  uniforms:water,transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec4 seed;
   uniform float time;
   varying float mist,fade;
   void main(){
    mist=seed.w;
    float age=fract(seed.x+time*(.87+.46*seed.y)*(1.-.56*mist));
    vec3 p=position;
    p.x+=age*(seed.y-.5)*.461;
    p.z+=age*(.094+.261*seed.z);
    p.y+=age*(1.-age)*(.6+1.59*seed.y)+.21*age*mist;
    fade=smoothstep(0.,.13,age)*(1.-smoothstep(.54,1.,age));
    vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_Position=clip;
    gl_PointSize=clamp((16.+seed.z*55.+512.*mist)*projectionMatrix[1][1]/clip.w,1.,117.);
   }`,
  fragmentShader:turbulence+`
   varying float mist,fade;
   void main(){
    vec2 d=gl_PointCoord*2.-1.;
    float mask=1.-smoothstep(.43-.41*mist,1.,length(d));
    gl_FragColor=vec4(daylight(vec3(.91,1.,.99),.21),fade*mask*(.94-.812*mist));
    #include <colorspace_fragment>
   }`
 })
 const drops=new T.Points(geo,mat)
 drops.name='falls-spray';drops.renderOrder=1
 parent.add(drops)
}

export function homeCascade(parent:T.Object3D,time:{value:number},sky:{tint:T.Color,glow:T.Color}){
 const water={time,skyTint:{value:sky.tint},skyGlow:{value:sky.glow}}
 ravine(parent)
 curtain(parent,water,false)
 curtain(parent,water,true)
 plungePool(parent,water)
 spray(parent,water)
}
