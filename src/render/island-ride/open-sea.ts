import * as T from 'three'
import {noise} from '../city/city-sky.ts'
import {keyLight,type NightGrade} from '../sky/nightfall.ts'

// Open water under the sea line. The surface follows the train while its waves
// stay put in the world, so the crossing can last as long as it has to.
export function openSea(root:T.Object3D,level:number,coast:number,pierStep:number){
 const m=new T.ShaderMaterial({fog:true,
  uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{time:{value:0},sun:{value:new T.Vector3(0,1,0)},glint:{value:new T.Color()},sky:{value:new T.Color()},haze:{value:new T.Color()},deep:{value:new T.Color()},shallow:{value:new T.Color()},white:{value:new T.Color()},coast:{value:coast},pier:{value:pierStep}}]),
  vertexShader:`varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main(){vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader:`uniform float time,coast,pier;uniform vec3 sun,glint,sky,haze,deep,shallow,white;varying vec3 vWorld;${noise}
  #include <fog_pars_fragment>
  void main(){
   vec2 p=vWorld.xz,g=vec2(0.);float far=length(cameraPosition-vWorld),calm=1./(1.+far*.012);
   vec4 dirs[4];dirs[0]=vec4(.5,1.,.42,1.);dirs[1]=vec4(-.7,.8,.8,1.5);dirs[2]=vec4(.9,.35,1.5,2.2);dirs[3]=vec4(-.3,-1.,2.4,2.8);
   for(int i=0;i<4;i++){vec2 d=normalize(dirs[i].xy);float k=dirs[i].z;g+=d*k*cos(dot(d,p)*k-time*dirs[i].w)*(.075/k);}
   vec2 c=p*.8+time*vec2(.09,.05);float e=.5;
   g+=vec2(vnoise(c+vec2(e,0.))-vnoise(c-vec2(e,0.)),vnoise(c+vec2(0.,e))-vnoise(c-vec2(0.,e)))*.2;
   vec3 n=normalize(vec3(-g.x*calm,1.,-g.y*calm)),v=normalize(cameraPosition-vWorld),r=reflect(-v,n);
   float fres=.03+.97*pow(1.-max(dot(n,v),0.),5.),beach=smoothstep(26.,0.,vWorld.x-coast);
   vec3 col=mix(mix(deep,shallow,beach*.75+.12+.1*vnoise(p*.05)),mix(haze,sky,smoothstep(0.,.5,r.y)),fres*.85);
   float s=max(dot(r,sun),0.);col+=glint*(pow(s,200.)*2.4+pow(s,28.)*.1);
   // White water round every leg of the viaduct, along the beach and on a few crests.
   vec2 leg=vec2(mod(vWorld.x-coast-6.+pier*.5,pier)-pier*.5,vWorld.z);
   float ring=smoothstep(2.9,1.1,length(leg*vec2(1.,.55)))*step(coast,vWorld.x),surge=.5+.5*sin(time*1.3+p.y*.35);
   float foam=max(ring*(.55+.45*sin(time*2.+vWorld.x)),smoothstep(2.4+surge*2.,0.,vWorld.x-coast));
   foam=max(foam*smoothstep(.25,.6,fbm(p*1.6+time*.25)),smoothstep(.74,.84,fbm(p*vec2(.16,.3)+time*.05))*.5*calm);
   col=mix(col,white,clamp(foam,0.,1.)*.85);
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   #include <fog_fragment>
  }`})
 const plane=new T.Mesh(new T.PlaneGeometry(900,900).rotateX(-Math.PI/2),m)
 plane.position.y=level;plane.name='ride-sea';root.add(plane)
 const u=m.uniforms,day=[new T.Color(0x1d6a86),new T.Color(0x4db7bd)] as const,key=new T.Vector3()
 return {
  tick(t:number,x:number){u.time!.value=t;plane.position.x=x},
  set(g:NightGrade){
   u.sky!.value.copy(g.zenith).lerp(g.haze,.35).multiplyScalar(1-.35*g.night);u.haze!.value.copy(g.haze)
   u.white!.value.setRGB(.92,.96,.97).lerp(g.haze,.3+.5*g.night)
   u.deep!.value.copy(day[0]).lerp(g.zenith,.25).multiplyScalar(1-.8*g.night)
   u.shallow!.value.copy(day[1]).lerp(g.haze,.15).multiplyScalar(1-.82*g.night)
   u.sun!.value.copy(keyLight(g,key));u.glint!.value.copy(g.sun).multiplyScalar(g.sunDir.y>.05?1:.55)
  }
 }
}
