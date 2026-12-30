import * as T from 'three'

// Water depth around 꾸버랜드, in metres below the tideline. The island is a
// rounded rectangle centred at z=-28; the wet sand ends near d=1.03.
export function parkShoreDepth(x:number,z:number){
 const d=((x/68)**8+((z+28)/47.5)**8)**.125
 return (d-1.03)*4.2
}
const lagoon=new T.Color(0x5fdcd2),reef=new T.Color(0x2fb3c9),ocean=new T.Color(0x1f86bf),abyss=new T.Color(0x176ea6)

// One shader plane: a gentle swell, depth colour from lagoon to open sea,
// caustics in the shallows, sun glints, and foam lines that roll onto the
// beach. It keeps the scene fog, so the horizon still melts into the sky.
export function parkSea(){
 const geo=new T.PlaneGeometry(325,325,130,130).rotateX(-Math.PI/2).translate(0,-.62,0)
 const p=geo.getAttribute('position')
 const depth=new Float32Array(p.count)
 for(let i=0;i<p.count;i++)depth[i]=parkShoreDepth(p.getX(i),p.getZ(i))
 geo.setAttribute('depthAt',new T.BufferAttribute(depth,1))
 geo.deleteAttribute('uv')
 const material=new T.ShaderMaterial({
  fog:true,
  uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{
   time:{value:0},lagoon:{value:lagoon},reef:{value:reef},ocean:{value:ocean},abyss:{value:abyss},foamTint:{value:new T.Color(0xedfff7)},glintTint:{value:new T.Color(0xfffae6)}
  }]),
  vertexShader:`
  #include <fog_pars_vertex>
  uniform float time;
  attribute float depthAt;
  varying float depthV;
  varying vec2 point;
  void main(){
   point=position.xz;
   vec3 p=position;
   float open=smoothstep(.3,4.,depthAt);
   float swell=.07*sin(dot(point,vec2(.21,.13))-time*1.1)+.035*sin(dot(point,vec2(-.31,.27))-time*1.7);
   float surge=.03*sin(depthAt*5.-time*1.6);
   p.y+=mix(surge,swell,open)*smoothstep(-.1,.4,depthAt);
   depthV=depthAt;
   vec4 mvPosition=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`,
  fragmentShader:`
  #include <common>
  #include <fog_pars_fragment>
  uniform float time;
  uniform vec3 lagoon,reef,ocean,abyss,foamTint,glintTint;
  varying float depthV;
  varying vec2 point;
  void main(){
   float depth=depthV;
   vec2 q=mat2(.86,-.51,.51,.86)*point;
   float chop=sin(.9*q.x+.6*q.y-time*1.5)+.45*sin(1.7*q.y-.8*q.x+time*1.1);
   float ripple=sin(q.y*3.2+chop*1.3-time*2.1+sin(q.x*.8));
   float facet=sin(q.x*5.1-q.y*2.3+2.*chop-time*1.4);
   vec3 c=mix(lagoon,reef,smoothstep(.0,.9,depth+.05*chop));
   c=mix(c,ocean,smoothstep(.8,3.2,depth));
   c=mix(c,abyss,smoothstep(3.5,12.,depth));
   // Caustic web over the sandy shelf, fading out as the water deepens.
   float web=pow(1.-abs(sin(q.x*1.7+chop)*.5+.5*sin(q.y*1.9-time*.9+facet)),6.);
   c+=vec3(.16,.24,.2)*web*(1.-smoothstep(.2,1.4,depth));
   c*=.96+.05*chop;
   // Sun glints: sharp, sparse and moving with the chop.
   float glint=pow(max(0.,.6*ripple+.4*facet),14.)*(.5+.5*sin(q.x*.4+time*.7));
   c+=glintTint*glint*.7*smoothstep(.2,1.,depth);
   // Swash at the sand and two or three foam lines rolling shoreward.
   float swash=1.-smoothstep(.0,.16,depth+.04*chop+.03*facet);
   float crest=pow(max(0.,cos(depth*5.5+time*1.4+.35*chop)),6.);
   float lace=crest*smoothstep(-.3,.7,chop+.6*ripple)*(1.-smoothstep(.3,1.15,depth));
   float foam=clamp(swash+.6*lace,0.,1.);
   c=mix(c,foamTint,foam*step(-.2,depth));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   #include <fog_fragment>
  }`
 })
 const sea=new T.Mesh(geo,material)
 sea.name='park-sea'
 return {sea,tick(t:number){material.uniforms.time!.value=t}}
}
