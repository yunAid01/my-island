import * as T from 'three'
import {kit} from './city-kit.ts'
import {cityBounds,cityRoads} from '../../world/city/city-district.ts'
import {tunnelX} from '../../world/city/city-traffic.ts'
import {keyLight,lightsUp,type NightGrade} from '../sky/nightfall.ts'

// 미래도시 sky, sea and everything beyond the walkable streets.
// Sky: a gradient dome with the sun, its glow and slow cumulus.
// Sea: per-pixel swell, Fresnel reflection of the sky, sun glitter and
// foam where waves meet the seawall. Beyond: tunnel portals where the
// roads leave town, towers and ridgelines to the north, a suspension
// bridge across the bay, 꾸익섬 on the horizon and boats on the water.
// All of it fades into the same haze as the scene fog.
const {PI,sin,cos}=Math
export const cityHaze=0xcfe5ec
export const citySun=new T.Vector3(-15,30,18).normalize()

export const noise=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vnoise(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return v;}`

export function citySky(scene:T.Scene){
 const time={value:0}
 const m=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{time,sun:{value:citySun.clone()},moon:{value:new T.Vector3(0,.8,.6).normalize()},night:{value:0},haze:{value:new T.Color(cityHaze)},zenith:{value:new T.Color(0x4c95d6)},cloud:{value:new T.Color(0xfffdf8)},sunTint:{value:new T.Color(0xffead5)}},
  vertexShader:'varying vec3 vDir;void main(){vDir=normalize(position);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_Position.z=gl_Position.w*.99999;}',
  fragmentShader:`uniform float time,night;uniform vec3 sun,moon,haze,zenith,cloud,sunTint;varying vec3 vDir;${noise}
  void main(){
   vec3 d=normalize(vDir);float up=max(d.y,0.);
   vec3 c=mix(haze,zenith,pow(up,.42));
   c=mix(c,haze*.96,smoothstep(.02,-.08,d.y));
   float s=max(dot(d,sun),0.),up_=smoothstep(-.08,.06,sun.y);
   c+=sunTint*vec3(1.,.86,.62)*(pow(s,9.)*.22+pow(s,90.)*.35)*up_+vec3(1.,.97,.9)*smoothstep(.9993,.9996,s)*1.5*up_;
   // Night: stars above the haze, twinkling, and the moon with its halo.
   vec2 sp=d.xz/(d.y+.3)*70.;float hs=h21(floor(sp));
   float star=step(.993,hs)*smoothstep(.08,.35,d.y)*(.6+.4*sin(time*2.+hs*60.))*smoothstep(.35,.42,length(fract(sp)-.5)*-1.+.8);
   float mo=max(dot(d,moon),0.);
   c+=night*(vec3(.9,.93,1.)*star+vec3(.98,.97,.92)*smoothstep(.9996,.99975,mo)*1.4+vec3(.45,.55,.85)*pow(mo,40.)*.18);
   // Cumulus: a noise field over a flat cloud deck, shaded toward the sun.
   vec2 q=d.xz/(d.y+.12)*1.4+vec2(time*.004,time*.0015);
   float n=fbm(q),dens=smoothstep(.47,.72,n)*smoothstep(.02,.22,d.y);
   float lit=.82+.18*clamp((fbm(q+sun.xz*.06)-n)*-6.+.5,0.,1.);
   c=mix(c,cloud*lit,dens*mix(.85,.6,night));
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 })
 const dome=new T.Mesh(new T.SphereGeometry(240,32,16),m);dome.name='city-sky';dome.renderOrder=-10;dome.frustumCulled=false
 dome.onBeforeRender=(_r,_s,cam)=>{dome.position.copy(cam.position)}
 scene.add(dome);scene.background=null
 scene.fog=new T.Fog(cityHaze,85,200)
 const u=m.uniforms
 return {tick(t:number){time.value=t},set(g:NightGrade){
  u.zenith!.value.copy(g.zenith);u.haze!.value.copy(g.haze);u.cloud!.value.copy(g.cloud);u.sunTint!.value.copy(g.sun)
  u.sun!.value.copy(g.sunDir);u.moon!.value.copy(g.moonDir);u.night!.value=g.night
  ;(scene.fog as T.Fog).color.copy(g.haze)
 }}
}

export function citySea(root:T.Object3D){
 const time={value:0},wall=cityBounds.maxZ+1.2
 const m=new T.ShaderMaterial({
  fog:true,
  uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{time:{value:0},sun:{value:citySun.clone()},glint:{value:new T.Color(0xfff2d6)},sky:{value:new T.Color(0x9fcbe6)},haze:{value:new T.Color(cityHaze)},deep:{value:new T.Color(0x1d6a86)},shallow:{value:new T.Color(0x3ea6b4)},wall:{value:wall}}]),
  vertexShader:`varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main(){vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
  }`,
  fragmentShader:`uniform float time,wall;uniform vec3 sun,glint,sky,haze,deep,shallow;varying vec3 vWorld;${noise}
  #include <fog_pars_fragment>
  void main(){
   vec2 p=vWorld.xz;
   // Swell from four wave trains plus fine chop; the slope gives the normal.
   vec2 g=vec2(0.);
   vec4 dirs[4];dirs[0]=vec4(.2,1.,.55,1.1);dirs[1]=vec4(-.6,.8,.9,1.6);dirs[2]=vec4(.9,.45,1.7,2.3);dirs[3]=vec4(-.3,-1.,2.6,2.9);
   for(int i=0;i<4;i++){vec2 d=normalize(dirs[i].xy);float k=dirs[i].z,w=dirs[i].w;g+=d*k*cos(dot(d,p)*k-time*w)*(.05/k);}
   float e=.6;vec2 c=p*.9+time*vec2(.08,.05);
   g+=(vec2(vnoise(c+vec2(e,0.))-vnoise(c-vec2(e,0.)),vnoise(c+vec2(0.,e))-vnoise(c-vec2(0.,e))))*.12;
   vec3 n=normalize(vec3(-g.x,1.,-g.y));
   vec3 v=normalize(cameraPosition-vWorld);
   float fres=.03+.97*pow(1.-max(dot(n,v),0.),5.);
   float near=smoothstep(26.,0.,vWorld.z-wall);
   vec3 water=mix(deep,shallow,near*.7+.15);
   vec3 r=reflect(-v,n);vec3 refl=mix(haze,sky,smoothstep(0.,.5,r.y));
   vec3 col=mix(water,refl,fres*.85);
   float spec=pow(max(dot(r,sun),0.),220.)*2.6+pow(max(dot(r,sun),0.),30.)*.12;
   col+=glint*spec;
   // Foam where swell slaps the seawall, breathing with the waves.
   float d=vWorld.z-wall,surge=.5+.5*sin(time*1.3+p.x*.35);
   float foam=smoothstep(1.4+surge,0.,d)*smoothstep(.35,.7,fbm(p*1.7+vec2(time*.3,0.)));
   col=mix(col,mix(vec3(.96,.99,1.),haze,.35),foam*.85);
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   #include <fog_fragment>
  }`
 })
 m.uniforms.time=time
 const plane=new T.Mesh(new T.PlaneGeometry(520,240,1,1),m)
 plane.rotation.x=-PI/2;plane.position.set(0,-.55,wall+120);plane.name='city-sea';root.add(plane)
 const u=m.uniforms,dayDeep=new T.Color(0x1d6a86),dayShallow=new T.Color(0x3ea6b4),key=new T.Vector3()
 return {tick(t:number){time.value=t},set(g:NightGrade){
  u.sky!.value.copy(g.zenith).lerp(g.haze,.35).multiplyScalar(1-.35*g.night);u.haze!.value.copy(g.haze)
  u.deep!.value.copy(dayDeep).lerp(g.zenith,.25).multiplyScalar(1-.82*g.night)
  u.shallow!.value.copy(dayShallow).lerp(g.haze,.2).multiplyScalar(1-.85*g.night)
  u.sun!.value.copy(keyLight(g,key));u.glint!.value.copy(g.sun).multiplyScalar(g.sunDir.y>.05?1:.55)
 }}
}

// Background towers: vertex-coloured boxes whose window grid (3.3 m floors,
// 1.6 m bays) is drawn per pixel, so the whole skyline is one draw call.
function towerMaterial(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.1}),night={value:0}
 lightsUp(m,{uniform:night})
 m.onBeforeCompile=s=>{
  s.uniforms.night=night
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTw;varying vec3 vTn;').replace('#include <project_vertex>','#include <project_vertex>\nvTw=(modelMatrix*vec4(transformed,1.)).xyz;vTn=normalize(mat3(modelMatrix)*objectNormal);')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTw;varying vec3 vTn;float twH(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}uniform float night;float twLit=0.;')
   .replace('#include <color_fragment>',`#include <color_fragment>
   if(abs(vTn.y)<.5&&vTw.y>1.5){
    float u=abs(vTn.x)>.5?vTw.z:vTw.x;vec2 cell=vec2(u/1.6,vTw.y/3.3),f=fract(cell);
    float glass=step(.12,f.x)*step(f.x,.88)*step(.25,f.y)*step(f.y,.85);
    float lit=step(mix(.86,.55,night),twH(floor(cell)+floor(vTw.xz*.05)));
    vec3 win=mix(vec3(.36,.5,.6),vec3(1.,.9,.7),lit*.35)+vec3(.12)*(1.-f.y);
    float fade=clamp(1.-length(fwidth(cell))*2.,0.,1.);
    diffuseColor.rgb=mix(diffuseColor.rgb,win,glass*fade*.8);twLit=lit*glass*fade*night;
   }`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.82,.55)*twLit*.9;')
 }
 m.customProgramCacheKey=()=>'city-towers'
 return m
}

export function cityBackdrop(root:T.Object3D){
 const r=(i:number)=>((sin(i*12.9898+4.1)*43758.5453)%1+1)%1
 const k=kit()
 // Tunnel portals where the avenue and the south street leave the city:
 // a stepped retaining wall with dark mouths, a park deck on top.
 const face=tunnelX-5.5
 for(const s of [-1,1]){
  const x=s*face
  for(const [z0,z1] of [[-46,cityRoads.avenue-4.2],[cityRoads.avenue+4.2,cityRoads.street-3.2],[cityRoads.street+3.2,52]]){
   k.box(0xc8c1b3,x+s*3,3.5,(z0!+z1!)/2,6,7,z1!-z0!)
   for(let z=z0!+2;z<z1!-1;z+=4)k.box(0xb8b0a1,x-s*.02,3.5,z,.08,6.6,.1)
  }
  for(const [z,hw] of [[cityRoads.avenue,4.2],[cityRoads.street,3.2]] as const){
   k.box(0xc8c1b3,x+s*3,5.6,z,6,2.8,hw*2)
   k.box(0x15191c,x+s*3.2,2.1,z,5.6,4.2,hw*2-.4)
   // Portal ring, lit name band and the jet fans inside.
   k.box(0xe1dbcf,x-s*.05,4.4,z,.3,.45,hw*2+.4)
   for(const q of [-1,1])k.box(0xe1dbcf,x-s*.05,2.1,z+q*(hw+.05),.3,4.2,.4)
   k.box(0xffe6a8,x+s*.6,3.95,z,.05,.06,hw*2-.8)
   for(const q of [-1,1])k.cyl(0x6b737a,x+s*2,3.8,z+q*1.2,.35,1.2,10,1,0,0,PI/2)
  }
  k.box(0x8fbf7e,x+s*3,7.15,3,6,.3,98)
  for(let z=-43;z<50;z+=6)k.ball(0x5f9e62,x+s*(2+r(z)*2),7.9+r(z+1)*.6,z,1.4+r(z+2),1.2,1.4+r(z+2),7)
  k.box(0xe6e1d6,x-s*.3,7.6,3,.12,.9,98)
 }
 // Towers east, west and north, in three rows that step up into the haze.
 const towers=kit()
 const tones=[0xa8bccb,0xc0cbd5,0xb3c6c9,0xcfd5dc,0x9fb2c2,0xd8d2c6]
 const tower=(x:number,z:number,w:number,d:number,h:number,i:number)=>{
  const c=tones[i%tones.length]!
  towers.box(c,x,h/2,z,w,h,d)
  if(r(i+5)<.5){towers.box(c,x,h+2.5,z,w*.7,5,d*.7);h+=5}
  towers.box(0x8d9aa6,x,h+.5,z,w*.5,1,d*.4)
  if(r(i+9)<.3)towers.cyl(0xd9dde0,x,h+3,z,.12,5,6)
 }
 let i=0
 for(const s of [-1,1])for(let row=0;row<3;row++)for(let z=-38;z<50;z+=11+row*2){
  const x=s*(90+row*16+r(i)*6),h=14+row*9+r(i+1)*22,w=8+r(i+2)*6
  tower(x,z+r(i+3)*4,w,w*(.7+r(i+4)*.5),h,i++)
 }
 for(let row=0;row<3;row++)for(let x=-150;x<=150;x+=13+row*3){
  const z=-72-row*18-r(i)*8,h=18+row*12+r(i+1)*30,w=9+r(i+2)*7
  tower(x+r(i+3)*5,z,w,w*.8,h,i++)
 }
 const skyline=towers.mesh('city-skyline',towerMaterial());skyline.castShadow=false;root.add(skyline)
 // Ridgelines behind the city: two layers of mountains, the far one paler.
 for(const [z,c,hgt,step] of [[-175,0x93b59a,46,26],[-215,0xadc6bd,70,34]] as const)
  for(let x=-260;x<=260;x+=step){const h=hgt*(.55+r(x+z)*.6);k.cyl(c,x,h/2-2,z+r(x)*12,step*.9,h,7,.08)}
 // Across the bay: a long suspension bridge, a far shore and 꾸익섬.
 const bz=150,by=9,x0=20,x1=230,t0=70,t1=180,top=58
 k.box(0xd9dcdc,(x0+x1)/2,by,bz,x1-x0,1.2,5)
 k.box(0x8d9499,(x0+x1)/2,by-1,bz,x1-x0,.8,3.6)
 for(let x=x0+12;x<x1;x+=24)k.box(0xb8bcbd,x,by/2-1,bz,2.2,by+2,3)
 for(const tx of [t0,t1])for(const q of [-1,1]){k.box(0xeef0f0,tx,top/2,bz+q*2.2,1.6,top,1.4);k.box(0xeef0f0,tx,top*.62,bz,1.4,1.2,5.8);k.box(0xeef0f0,tx,top-1,bz,1.4,1.2,5.8)}
 const cable=(a:number,b:number,ha:number,hb:number,sag:number)=>{
  const n=14
  for(let j=0;j<n;j++){
   const u0=j/n,u1=(j+1)/n,y0=ha+(hb-ha)*u0-sag*4*u0*(1-u0),y1=ha+(hb-ha)*u1-sag*4*u1*(1-u1)
   const xa=a+(b-a)*u0,xb=a+(b-a)*u1,len=Math.hypot(xb-xa,y1-y0)
   for(const q of [-1,1]){k.box(0xf2f2ee,(xa+xb)/2,(y0+y1)/2,bz+q*2.2,len,.35,.35,0,0,Math.atan2(y1-y0,xb-xa))
    if(j%2===0)k.box(0xe0e0dc,xa,(y0+by)/2,bz+q*2.2,.12,y0-by,.12)}
  }
 }
 cable(t0,t1,top,top,top-by-3);cable(x0,t0,by+1,top,8);cable(t1,x1,top,by+1,8)
 for(let x=-120;x<=260;x+=30){const h=10+r(x)*14;k.cyl(0x88ad8e,x,h/2-2,226+r(x+3)*14,26,h,7,.15)}
 k.ball(0x7fb07a,-26,-.6,150,26,6,14,14);k.ball(0x9ccd8c,-34,2,148,10,6,8,10)
 k.cyl(0xfaf7ef,-14,3.5,146,.6,4,8);k.ball(0xffe7a6,-14,5.8,146,.6)
 k.ball(0x8fb79a,60,-.6,170,18,4,10,12)
 const back=k.mesh('city-backdrop');back.castShadow=false;root.add(back)
 // Boats: a ferry crossing the bay and two yachts riding the swell.
 const boats:{mesh:T.Mesh,x:number,z:number,speed:number,phase:number}[]=[]
 const boat=(kind:'ferry'|'yacht',x:number,z:number,speed:number,phase:number)=>{
  const b=kit()
  if(kind==='ferry'){
   b.box(0xf4f4f0,0,.6,0,3.6,1.2,14);b.box(0x2a5c8a,0,.25,0,3.65,.5,14.05)
   b.box(0xf4f4f0,0,1.9,-1,3,1.4,8);b.box(0x2f4a5c,0,1.95,-1,3.05,.5,8.05);b.box(0xf4f4f0,0,3,-2,2.4,.9,4)
   b.cyl(0xd8463a,0,3.9,-2.5,.35,1.2,8)
   b.box(0xf4f4f0,0,.6,7.2,2.6,1.2,1.2,PI/4)
  }else{
   b.box(0xfbfbf8,0,.35,0,1.6,.6,6);b.box(0xfbfbf8,0,.35,3.2,1.1,.6,1.2,PI/4)
   b.box(0xc9a77c,0,.7,-.6,1.2,.25,2.2)
   b.cyl(0xdcdcdc,0,4.6,.4,.06,8,6)
   const sail=new T.BufferGeometry().setFromPoints([new T.Vector3(0,1,.45),new T.Vector3(0,8.4,.45),new T.Vector3(0,1.1,-2.4)])
   sail.computeVertexNormals();b.geo(sail,0xfffcf4,0,0,0);b.geo(sail,0xfffcf4,0,0,0,-1,1,1)
  }
  const mesh=b.mesh('city-boat-'+kind);mesh.castShadow=false;mesh.position.set(x,-.5,z);root.add(mesh)
  boats.push({mesh,x,z,speed,phase})
 }
 boat('ferry',-120,118,2.2,0);boat('yacht',18,92,.6,1.7);boat('yacht',-48,104,.45,4.1)
 return {tick(t:number){
  for(const b of boats){
   const x=((b.x+t*b.speed+180)%360+360)%360-180
   // Ride the swell: heave and gentle pitch/roll from the same wave train.
   const w=b.phase+t*1.1+x*.2
   b.mesh.position.set(x,-.48+sin(w)*.12,b.z)
   b.mesh.rotation.set(sin(w+1.2)*.03,b.speed>0?PI/2:-PI/2,cos(w)*.05)
  }
 }}
}
