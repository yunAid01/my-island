import * as T from 'three'
import {batch,box,group,shape} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'
import {type Build,dark,oak,cream,honey,pearl,navy,green,blue,cherry,sides,disc,joint,feet,lamp} from './parts.ts'

const cone=new T.CylinderGeometry(.06,1,1,12)
const screen=new T.PlaneGeometry(1.491,.89)
// A tiny continuously scrolling hillside railway. The power, clock and shader
// material are per set, so a shop preview cannot switch on a TV in the room.
export const television:Build=(model,g,c)=>{
 feet(g,.764,.223,.302)
 box(g,oak,0,.348,0,2.033,.174,.767)
 box(g,c,0,1.047,0,1.957,1.271,.525)
 box(g,navy,-.115,1.073,.271,1.557,.983,.073)
 const power={value:0},seconds={value:0}
 const glass=new T.Mesh(screen,new T.ShaderMaterial({
  uniforms:{power,seconds},
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`varying vec2 st;uniform float power,seconds;
   bool slab(vec2 p,vec2 r){return all(lessThan(abs(p),r));}
   void main(){
    float t=seconds,x=st.x+t*.15,y=st.y;
    vec3 color=mix(vec3(1.,.78,.29),vec3(.19,.76,1.),y);
    if(length((st-vec2(.75,.76))*vec2(1.68,1.))<.116)color=vec3(1.,.91,.48);
    if(y<.52+.19*sin(8.*x)+.07*cos(11.*x))color=vec3(.13,.61,.43);
    if(y<.33+.1*sin(14.*x+3.*t))color=vec3(.51,.84,.24);
    if(y<.17)color=vec3(.31,.14,.07);
    vec2 p=vec2(fract((st.x-.12*sin(t))/.31)-.5,y-.32-.009*sin(19.*t));
    if(slab(p,vec2(.465,.132)))color=vec3(.94,.16,.11);
    if(slab(p-vec2(0.,.147),vec2(.48,.024)))color=vec3(.95,.86,.59);
    p.x=abs(p.x)-.246;
    if(slab(p-vec2(0.,.039),vec2(.146,.061)))color=vec3(.71,.94,1.);
    if(length((p+vec2(0.,.131))*vec2(.52,1.))<.055)color=vec3(.04,.074,.14);
    gl_FragColor=vec4(mix(vec3(.014,.021,.037),color,power),1.);
    #include <colorspace_fragment>
   }`
 }))
 model.add(glass);glass.position.set(-.115,1.073,.312);glass.name='tv-screen'
 for(const h of [1.184,1.379])shape(g,disc,cream,.812,h,.292,.079,.074,.079).rotation.x=Math.PI/2
 for(let i=0;i<5;i++)box(g,dark,.818,.744+.066*i,.269,.139,.029,.066)
 const lampMat=lamp(model,honey,.811,.591,.279,.098)
 return (u,t)=>{seconds.value=t;power.value=u;lampMat.emissiveIntensity=u*2}
}
const globeGlass=new T.SphereGeometry(.578,32,18,0,Math.PI*2,0,2.36)
const globeMat=new T.MeshPhongMaterial({color:0xb0e8ff,transparent:true,opacity:.183,depthWrite:false,shininess:96})
const snowflake=new T.IcosahedronGeometry(.016,0)
const snowInk=new T.MeshStandardMaterial({color:pearl})
export const globe:Build=(model,g,c)=>{
 shape(g,disc,navy,0,.11,0,.541,.213,.541)
 shape(g,disc,honey,0,.211,0,.508,.066,.508)
 shape(g,disc,pearl,0,.265,0,.439,.069,.439)
 const shell=new T.Mesh(globeGlass,globeMat)
 model.add(shell);shell.position.y=.691
 for(const s of sides){
  const tree=group(g,.26*s,.296,-.116)
  tree.scale.setScalar(s<0?.846:1)
  box(tree,oak,0,.159,0,.066,.318,.066)
  for(let j=0;j<3;j++){
   const r=.178-.022*j
   shape(tree,cone,green,0,.224+.141*j,0,r,.339,r)
   shape(tree,cone,pearl,0,.283+.14*j,0,r*.88,.247,r*.88)
  }
  carve('spark',tree,honey,0,.684,0,.057,.088,.034)
 }
 box(g,cherry,0,.434,.095,.295,.269,.241)
 for(const s of sides)box(g,cream,s*.099,.589,.095,.274,.065,.363).rotation.z=-s*.615
 const glow=lamp(model,honey,0,.457,.226,.126)
 const flakes=new T.InstancedMesh(snowflake,snowInk,39),point=new T.Object3D()
 flakes.frustumCulled=false;flakes.name='snowfall';model.add(flakes)
 let clock=0
 return (u,t,dt)=>{
  clock+=dt*u
  glow.emissiveIntensity=u*(2.34+.49*Math.sin(t*4))
  for(let i=0;i<flakes.count;i++){
   const a=clock*(1.14+i%4*.191)+i*2.4,v=1-((clock*.53+i*.17)%1),y=.318+.821*v
   const r=Math.sqrt(.523**2-(y-.69)**2)*(.63+.31*Math.cos(i*14))
   point.position.set(Math.sin(a)*r,y,Math.cos(a)*r)
   point.scale.setScalar(.73+.24*Math.sin(i+.97*t)*u)
   point.updateMatrix();flakes.setMatrixAt(i,point.matrix)
  }
  flakes.instanceMatrix.needsUpdate=true
 }
}
const roof=new T.CylinderGeometry(.113,.708,.384,12)
export const carousel:Build=(model,g,c)=>{
 shape(g,disc,oak,0,.114,0,.714,.226,.714)
 shape(g,disc,honey,0,.234,0,.744,.082,.744)
 carve('roseHeart',g,cream,0,.114,.714,.114,.081,.02)
 const rotor=joint(model,'carousel',0,.291),stage=group(rotor)
 shape(stage,disc,c,0,.052,0,.692,.094,.692)
 shape(stage,disc,honey,0,.548,0,.087,1.08,.087)
 shape(stage,roof,c,0,1.161,0)
 shape(stage,disc,cream,0,.964,0,.724,.087,.724)
 carve('spark',stage,honey,0,1.448,0,.133,.16,.086)
 for(let i=0;i<12;i++){
  const edge=group(stage);edge.rotation.y=i*Math.PI/6
  box(edge,i%2?honey:cherry,0,.917,.699,.137,.084,.055)
  if(i%2===0)box(edge,cream,0,1.165,.407,.069,.05,.669).rotation.x=.56
 }
 const horses=Array.from({length:4},(_,i)=>{
  const axis=group(rotor);axis.rotation.y=i*Math.PI/2
  shape(axis,disc,honey,0,.526,.454,.025,.886,.025)
  const horse=group(axis,0,.521,.454),paint=i%2?cream:blue
  box(horse,paint,0,0,0,.329,.128,.137)
  box(horse,paint,.118,.094,0,.097,.222,.117).rotation.z=-.38
  box(horse,paint,.183,.158,0,.176,.082,.129).rotation.z=-.34
  carve('ear',horse,paint,.126,.223,0,.034,.055,.044)
  carve('tail',horse,oak,-.187,-.036,0,.072,.094,.051).rotation.z=-.61
  box(horse,c,-.014,.066,0,.136,.058,.153)
  for(const side of sides){
   box(horse,dark,.158,.174,.062*side,.019,.028,.018)
   for(const s of sides)box(horse,paint,.122*s,-.097,.049*side,.052,.154,.037).rotation.z=.44*s
  }
  batch(horse)
  return horse
 })
 batch(stage)
 return (u,_t,dt)=>{
  rotor.rotation.y+=u*dt*1.64
  horses.forEach((h,i)=>h.position.y=.507+u*.108*Math.sin(rotor.rotation.y*3+i*Math.PI/2))
 }
}
