import * as T from 'three'

// Moving liquids and fire without blobs: GPU particles that follow real
// ballistic paths (launch speed, gravity, drag-free arcs), and ribbons whose
// surface scrolls along the flow. All motion is computed in the shader from
// one time uniform, so an effect costs a single draw call.
export type Spray={
 count:number,life:number,
 velocity:[number,number,number],   // mean launch velocity (units/s)
 spread:number,                      // random velocity added in each axis
 gravity:number,                     // downward acceleration; negative rises (buoyant smoke, flame)
 radius?:number,                     // emit from a disc (or ring) of this radius
 ring?:number,                       // extra outward (+) or inward (-) speed for ring emitters
 jets?:number,                       // snap the emission angle to this many nozzles
 size:[number,number],               // world size at birth and at death
 color:[number,number],
 opacity?:number,additive?:boolean,seed?:number
}
const buffer=new T.Vector2()
export const pointScale=(height:number,fov:number)=>height/(2*Math.tan(fov*Math.PI/360))
const rand=(i:number,k:number)=>{const s=Math.sin(i*91.7+k*47.3+.5)*43758.5453;return s-Math.floor(s)}
export function spray(o:Spray){
 const seeds=new Float32Array(o.count*4),pos=new Float32Array(o.count*3)
 for(let i=0;i<o.count;i++)for(let k=0;k<4;k++)seeds[i*4+k]=rand(i+(o.seed??0)*131,k)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('seed',new T.BufferAttribute(seeds,4))
 // Particles travel well away from the emitter; keep them from being culled.
 g.boundingSphere=new T.Sphere(new T.Vector3(),40)
 const time={value:0}
 const mat=new T.ShaderMaterial({
  fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),time,life:{value:o.life},vel:{value:new T.Vector3(...o.velocity)},spread:{value:o.spread},gravity:{value:o.gravity},
   radius:{value:o.radius??0},ring:{value:o.ring??0},jets:{value:o.jets??0},size:{value:new T.Vector2(...o.size)},scale:{value:900},
   c0:{value:new T.Color(o.color[0])},c1:{value:new T.Color(o.color[1])},opacity:{value:o.opacity??1}},
  vertexShader:`attribute vec4 seed;uniform float time,life,spread,gravity,radius,ring,jets,scale;uniform vec3 vel;uniform vec2 size;
   varying float age;
   #include <fog_pars_vertex>
   void main(){
    age=fract(time/life+seed.w);
    float t=age*life,a=(jets>0.?floor(seed.x*jets)/jets:seed.x)*6.2831853;
    vec3 out_=vec3(cos(a),0.,sin(a));
    vec3 start=out_*radius*(ring!=0.||jets>0.?1.:sqrt(seed.y));
    vec3 v=vel+spread*(vec3(fract(seed.x*jets+seed.z*7.),seed.y,seed.z)*2.-1.)+out_*ring;
    vec3 p=start+v*t+vec3(0.,-.5*gravity*t*t,0.);
    vec4 mvPosition=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*mvPosition;
    gl_PointSize=mix(size.x,size.y,age)*scale/max(.1,-mvPosition.z);
    #include <fog_vertex>
   }`,
  fragmentShader:`uniform vec3 c0,c1;uniform float opacity;varying float age;
   #include <fog_pars_fragment>
   void main(){
    vec2 d=gl_PointCoord-.5;float r=length(d);
    if(r>.5)discard;
    float soft=1.-smoothstep(.18,.5,r);
    float fade=smoothstep(0.,.08,age)*(1.-smoothstep(.65,1.,age));
    gl_FragColor=vec4(mix(c0,c1,age),soft*fade*opacity);
    #include <fog_fragment>
   }`,
  transparent:true,depthWrite:false,blending:o.additive?T.AdditiveBlending:T.NormalBlending
 })
 const points=new T.Points(g,mat)
 points.frustumCulled=false
 // gl_PointSize is in drawing-buffer pixels: scale by the real buffer height
 // and lens so a drop keeps its world size at any pixel ratio (low-spec mode
 // renders at .4) and on any screen.
 points.onBeforeRender=(renderer,_scene,camera)=>{
  const fov=(camera as T.PerspectiveCamera).isPerspectiveCamera?(camera as T.PerspectiveCamera).fov:50
  mat.uniforms.scale!.value=pointScale(renderer.getDrawingBufferSize(buffer).y,fov)
 }
 return {points,time}
}

// A strip that follows a path, lying on the surface whose outward normal is
// given at each point. u runs along the flow, v across it.
export function ribbon(path:T.Vector3[],width:(u:number)=>number,normal:(p:T.Vector3)=>T.Vector3,segments=48,lift=.04){
 const curve=new T.CatmullRomCurve3(path)
 const pos:number[]=[],uv:number[]=[],ix:number[]=[]
 for(let i=0;i<=segments;i++){
  const u=i/segments,c=curve.getPointAt(u),t=curve.getTangentAt(u),n=normal(c).normalize()
  const side=new T.Vector3().crossVectors(t,n).normalize(),w=width(u)
  for(let j=0;j<=4;j++){
   const v=j/4,bulge=Math.sin(Math.PI*v)*w*.18
   const p=c.clone().addScaledVector(side,(v-.5)*w).addScaledVector(n,lift+bulge)
   pos.push(p.x,p.y,p.z);uv.push(u,v)
   if(i&&j){const a=(i-1)*5+j-1,b=i*5+j-1;ix.push(a,b,a+1,a+1,b,b+1)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals()
 return g
}

const surfaceVertex=`varying vec2 vUv;
 #include <fog_pars_vertex>
 void main(){vUv=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`
const noise=`float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}`
// Molten rock: a glowing core with dark crust plates drifting down the channel,
// brighter where the crust cracks and at the centre line.
export function lavaFlow(speed=.35){
 const time={value:0}
 const material=new T.ShaderMaterial({fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),time,speed:{value:speed}},side:T.DoubleSide,
  vertexShader:surfaceVertex,
  fragmentShader:`uniform float time,speed;varying vec2 vUv;
   #include <fog_pars_fragment>
   ${noise}
   void main(){
    vec2 p=vec2(vUv.y*3.,vUv.x*14.-time*speed*14.);
    float crust=smoothstep(.45,.7,n(p*1.3)+.35*n(p*3.1));
    float core=1.-abs(vUv.y-.5)*2.;
    vec3 hot=mix(vec3(1.,.36,.05),vec3(1.,.86,.35),core*core);
    vec3 cool=vec3(.22,.08,.08)+vec3(.35,.08,0.)*n(p*6.);
    vec3 c=mix(hot,cool,crust*(.55+.45*(1.-core)));
    c*=1.+.25*sin(time*3.+vUv.x*20.);
    gl_FragColor=vec4(c,1.);
    #include <fog_fragment>
   }`})
 return {material,time}
}
// Falling water: translucent sheet with white streaks racing downward and
// foam thickening toward the bottom.
export function waterSheet(speed=1.6,opacity=1){
 const time={value:0}
 const material=new T.ShaderMaterial({fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),time,speed:{value:speed},opacity:{value:opacity}},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:surfaceVertex,
  fragmentShader:`uniform float time,speed,opacity;varying vec2 vUv;
   #include <fog_pars_fragment>
   ${noise}
   void main(){
    vec2 p=vec2(vUv.y*9.,vUv.x*6.-time*speed*3.);
    float streak=smoothstep(.55,.9,n(vec2(p.x,p.y*.35))+.3*n(p*2.));
    float foam=smoothstep(.7,1.,vUv.x)*(.6+.4*n(p*3.));
    float edge=smoothstep(0.,.18,vUv.y)*smoothstep(1.,.82,vUv.y);
    vec3 c=mix(vec3(.36,.75,.84),vec3(.95,.99,1.),max(streak*.8,foam));
    gl_FragColor=vec4(c,(.55+.4*max(streak,foam))*edge*opacity);
    #include <fog_fragment>
   }`})
 return {material,time}
}
