import * as T from 'three'
import {extraFurniture} from '../../world/homes/appliances.ts'
import {batch,box,group,shape} from '../pets/toys.ts'
import {themeFurniture,themeStart} from '../../world/homes/theme-furniture.ts'
import {themeBuilds} from './theme-furniture.ts'
import {carve} from '../parts/carvings.ts'

type Motion=(amount:number,t:number,dt:number)=>void
type Build=(model:T.Group,base:T.Group,color:number)=>Motion
const motion=new WeakMap<T.Group,{pose:Motion,phase:number}>()
const dark=0x583a31,oak=0xb87745,cream=0xffebc3,honey=0xf9bf4d,pearl=0xfff6e5
const navy=0x304363,green=0x46876a,blue=0x89d7ed,cherry=0xdf5956,sides=[-1,1]
const disc=new T.CylinderGeometry(1,1,1,28)
const cone=new T.CylinderGeometry(.06,1,1,12)
const loop=new T.TorusGeometry(1,.115,6,24)
function joint(parent:T.Group,name:string,x=0,y=0,z=0){
 const g=group(parent,x,y,z);g.name=name
 return g
}
function feet(g:T.Group,x:number,z:number,h:number){
 for(const s of sides)for(const v of sides){
  box(g,dark,x*s,h*.5,z*v,.117,h,.117)
  box(g,honey,x*s,.064,z*v,.126,.057,.126)
 }
}
function lamp(g:T.Group,color:number,x:number,y:number,z:number,width:number){
 const m=box(g,color,x,y,z,width,.062,.059)
 m.material=m.material.clone()
 m.material.emissive.setHex(color)
 return m.material
}
const bed:Build=(model,g,c)=>{
 feet(g,1,1.64,.49)
 box(g,oak,0,.48,0,2.29,.27,3.67)
 box(g,cream,0,.707,0,2.21,.32,3.59)
 box(g,oak,0,.92,-1.82,2.39,1.42,.18)
 box(g,c,0,1.18,-1.71,2.16,.68,.13)
 for(let i=-2;i<=2;i++)carve('spark',g,cream,.36*i,1.33-.073*Math.abs(i),-1.63,.061,.08,.026)
 box(g,pearl,0,.943,-1.2,1.69,.174,.703)
 box(g,c,0,.878,.54,2.27,.15,2.52)
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
  box(g,(i+j)%2?0xf4b6ae:0xe99aa7,.432*i,.955,.584+j*.688,.422,.046,.676)
  carve('roseHeart',g,cream,.432*i,.988,.584+j*.688,.101,.106,.016).rotation.x=-Math.PI/2
 }
 box(g,pearl,0,.982,-.57,2.29,.105,.31)
 const light=lamp(model,honey,0,1.619,-1.708,1.97)
 return u=>{light.emissiveIntensity=.93*(1-u)}
}
const chair:Build=(model,g,c)=>{
 feet(g,.418,.36,.49)
 box(g,oak,0,.467,.01,1.068,.14,1.02)
 for(const side of sides)box(g,oak,side*.428,1.011,-.434,.116,1.194,.12)
 for(let i=-1;i<=1;i++)box(g,oak,.195*i,1.06,-.435,.065,1.11,.067)
 box(g,c,0,1.58,-.428,1.129,.261,.194)
 carve('leaf',g,cream,0,1.58,-.324,.103,.081,.024)
 const cushion=joint(model,'seat-pad',0,.571,.11)
 box(cushion,c,0,0,0,1.047,.138,.865)
 return u=>{cushion.scale.y=1-.078*u}
}
const dining:Build=(model,g,c)=>{
 feet(g,.956,.544,.87)
 box(g,dark,0,.849,0,2.18,.15,1.267)
 box(g,c,0,.968,0,2.319,.14,1.46)
 box(g,cream,0,1.042,0,.715,.018,1.456)
 for(const s of sides){
  const x=.701*s
  shape(g,disc,pearl,x,1.076,.049,.302,.064,.302)
  shape(g,disc,honey,x,1.114,.049,.273,.018,.273)
  box(g,navy,x+s*.351,1.055,.087,.032,.031,.431)
  box(g,pearl,.265*s,1.31,-.309,.16,.32,.16)
  shape(g,disc,green,.265*s,1.138,-.309,.145,.171,.145)
  carve('leaf',g,green,.261*s,1.489,-.309,.092,.119,.047)
 }
 const meal=joint(model,'brunch',0,1.128)
 for(const s of sides){
  for(let i=0;i<3;i++)shape(meal,disc,i===1?oak:honey,s*.701,i*.063,.049,.204,.062,.204)
  box(meal,cream,s*.701,.174,.049,.15,.048,.117).rotation.y=.41
  for(const v of sides)carve('roseHeart',meal,cherry,s*.701+v*.13,.193,.137,.049,.071,.038)
 }
 batch(meal)
 return u=>{meal.visible=u>.01;meal.scale.setScalar(.01+.99*u)}
}
function cabinet(g:T.Group,w:number,d:number,h:number,c:number){
 feet(g,w*.41,d*.37,.27)
 box(g,dark,0,.16+h*.5,-d*.46,w,h,.077)
 for(const y of [.198,h+.172])box(g,c,0,y,0,w,.104,d)
 for(const s of sides)box(g,c,(w/2-.059)*s,.166+h*.5,0,.114,h,d*.96)
}
const dresser:Build=(model,g,c)=>{
 cabinet(g,1.75,.825,1.21,c)
 const rows=[0,1,2].map(i=>{
  const row=joint(model,i===2?'top-drawer':'drawer-'+i,0,.443+i*.365,.322)
  box(row,i===2?0xffdfac:c,0,0,0,1.546,.342,.113)
  box(row,oak,0,-.131,-.296,1.47,.047,.579)
  for(const s of sides){
   box(row,oak,s*.699,0,-.292,.049,.26,.55)
   box(row,dark,s*.41,0,.104,.187,.074,.094)
   box(row,i%2?green:cherry,s*.285,-.01,-.32,.481,.155,.35)
   box(row,cream,s*.285,.074,-.32,.074,.017,.35)
  }
  batch(row);return row
 })
 return u=>{rows.forEach((row,i)=>row.position.z=.322+u*(.053+i*.191))}
}
const wardrobe:Build=(model,g,c)=>{
 cabinet(g,1.91,.962,2.39,c)
 box(g,honey,0,2.206,0,1.71,.058,.077)
 for(let j=-2;j<=2;j++){
  const item=group(g,j*.298,1.664,0)
  item.rotation.y=.976
  shape(item,loop,honey,0,.472,0,.074,.093,.081)
  for(const s of sides)box(item,oak,s*.171,.304,0,.425,.048,.061).rotation.z=-s*.404
  carve('coat',item,[cream,blue,cherry,honey,pearl][j+2]!,0,-.056,0,.327,.392,.058)
  carve('roseHeart',item,c,0,.043,.059,.087,.069,.021)
 }
 box(g,oak,0,.812,0,1.716,.096,.797)
 for(const s of sides)box(g,cream,s*.383,.512,0,.624,.347,.714)
 const doors=sides.map(s=>{
  const leaf=joint(model,s<0?'left-door':'right-door',s*.867,1.39,.382)
  box(leaf,c,-s*.431,0,0,.851,2.243,.119)
  box(leaf,green,-s*.431,0,.071,.711,2.067,.061)
  box(leaf,honey,-s*.741,0,.121,.051,.298,.065)
  carve('wing',leaf,cream,-s*.419,.619,.11,.219,.154,.027).rotation.z=s*.514
  for(const i of [-1,0,1])carve('spark',leaf,honey,-s*(.41+i*.084),-.633+.092*Math.cos(i*3),.112,.044,.066,.016)
  batch(leaf);return leaf
 })
 return u=>{doors.forEach((d,i)=>d.rotation.y=sides[i]!*u*1.36)}
}
const rug:Build=(model,g,c)=>{
 for(const side of sides)for(let j=-9;j<=9;j++)box(g,cream,1.307*side,.012,j*.09,.137,.018,.032)
 const faces=[c,navy].map((color,i)=>{
  const face=joint(model,'rug-'+i)
  box(face,color,0,.014,0,2.55,.027,1.807)
  for(const s of sides){
   box(face,cream,1.148*s,.028,0,.055,.003,1.68)
   box(face,cream,0,.028,.761*s,2.42,.003,.046)
  }
  for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++)
   carve(i?'spark':'leaf',face,(j+k)%2?cream:honey,j*.416,.032,k*.426,.143,.148,.004).rotation.x=-Math.PI/2
  batch(face);return face
 })
 return u=>{faces.forEach((f,i)=>{f.visible=(u>.5?1:0)===i;f.scale.x=Math.max(.008,Math.abs(1-2*u))})}
}
const curtains:Build=(model,g,c)=>{
 box(g,oak,0,1.16,-.131,2.387,2.32,.136)
 box(g,0xffb670,0,1.18,-.053,2.2,2.071,.043)
 shape(g,disc,honey,.498,1.61,-.022,.251,.046,.251).rotation.x=Math.PI/2
 for(let j=-2;j<=2;j++)carve('cap',g,j%2?0x7288ba:green,j*.362,.578,0,.361,.43+.111*Math.cos(j*3),.018)
 box(g,cream,0,1.178,.027,2.191,.077,.047)
 box(g,cream,0,1.178,.028,.077,2.098,.047)
 box(g,dark,0,2.397,.106,2.538,.087,.089)
 const folds=sides.map(s=>{
  const drape=joint(model,s<0?'left-drape':'right-drape',s*1.208,0,.089)
  for(let k=0;k<11;k++){
   const x=-s*(k+.5)*.109
   if(k%2===0)shape(drape,loop,honey,x,2.345,.011,.055,.095,.071)
   box(drape,k%2?0x645ba7:c,x,1.185,k%2?.029:.088,.129,2.181,.076)
   box(drape,cream,x,.238,k%2?.072:.129,.126,.068,.021)
  }
  batch(drape);return drape
 })
 return u=>{for(const fold of folds)fold.scale.x=1-.764*u}
}
const fridge:Build=(model,g,c)=>{
 cabinet(g,1.36,1.062,2.22,c)
 box(g,pearl,0,1.197,-.454,1.172,2.07,.06)
 for(const y of [.332,.884,1.464])box(g,cream,0,y,.052,1.174,.049,.821)
 for(let j=-1;j<=1;j++){
  const k=j*.321
  box(g,0x9ed7b1,k,.51,0,.251,.288,.303)
  shape(g,disc,j?cherry:honey,k,1.065,.128,.133,.31,.133)
  shape(g,disc,cream,k,1.249,.128,.126,.077,.126)
 }
 box(g,c,0,1.942,.43,1.21,.858,.177)
 box(g,pearl,.278,1.952,.538,.42,.396,.041).rotation.z=.134
 carve('roseHeart',g,cherry,.288,1.975,.567,.132,.114,.016)
 const hinge=joint(model,'cooler-door',-.617,.876,.422)
 box(hinge,c,.617,0,0,1.233,1.198,.178)
 for(const y of [-.22,.22])box(hinge,oak,1.039,y,.128,.089,.068,.13)
 box(hinge,honey,1.039,0,.172,.096,.555,.096)
 box(hinge,pearl,.62,-.326,-.115,1.08,.19,.164)
 batch(hinge)
 const light=lamp(model,cream,0,1.412,.238,.826)
 return u=>{hinge.rotation.y=-u*1.51;light.emissiveIntensity=u*3}
}
function kitchen(g:T.Group,w:number,c:number){
 cabinet(g,w,1.041,.733,c)
 for(const s of sides){
  box(g,c,s*(w-.226)/4,.557,.433,(w-.255)/2,.608,.077)
  box(g,honey,.12*s,.611,.481,.069,.224,.066)
 }
 box(g,cream,0,.962,0,w+.068,.147,1.122)
}
const counter:Build=(model,g,c)=>{
 kitchen(g,1.975,c)
 box(g,navy,-.477,1.049,0,.831,.076,.861)
 shape(g,disc,dark,-.477,1.102,0,.353,.054,.353)
 const heat=shape(model,loop,cherry,-.477,1.139,0,.316,.32,.146)
 heat.rotation.x=Math.PI/2
 heat.material=heat.material.clone()
 heat.material.emissive.setHex(0xff4702)
 shape(g,disc,navy,-.477,1.229,0,.294,.186,.294)
 shape(g,disc,honey,-.477,1.324,0,.274,.018,.274)
 box(g,dark,-.482,1.237,.331,.094,.068,.435)
 const board=group(g,.473,1.083,.044)
 box(board,oak,0,0,0,.746,.087,.752)
 for(let j=0;j<6;j++)shape(board,disc,j%2?green:cherry,.052*j-.201,.128,.176-.072*j,.094,.045,.093).rotation.x=1.38
 const knife=joint(model,'knife',.572,1.227,-.098)
 box(knife,0xa3cde1,0,.009,.118,.037,.167,.381)
 box(knife,dark,0,.072,.424,.064,.083,.251)
 batch(knife)
 const steam=joint(model,'steam',-.477,1.341)
 for(let j=-1;j<=1;j++)carve('flame',steam,pearl,j*.129,.161+.062*Math.cos(j*3),0,.059,.162,.012)
 return (u,t)=>{
  heat.material.emissiveIntensity=u*2.8
  knife.rotation.x=-(.46+.45*Math.sin(8*t))*u
  steam.visible=u>.01
  steam.scale.y=u*(.8+.27*Math.cos(5*t))
  steam.rotation.z=.17*Math.cos(4*t)
 }
}
const sink:Build=(model,g,c)=>{
 kitchen(g,1.81,c)
 box(g,0x547b91,-.189,1.044,.031,1.088,.064,.75)
 box(g,0x95cada,-.189,1.082,.031,.91,.026,.61)
 shape(g,disc,navy,-.189,1.105,.032,.084,.032,.084)
 for(let i=0;i<6;i++)box(g,0x97adbb,.42+.068*i,1.051,.035,.042,.065,.674)
 shape(g,disc,navy,-.179,1.268,-.415,.06,.489,.06)
 box(g,0x76a4bc,-.179,1.481,-.201,.113,.104,.505)
 shape(g,disc,navy,-.179,1.434,.019,.072,.139,.072)
 const knob=joint(model,'tap',.156,1.117,-.424)
 box(knob,c,0,0,0,.07,.172,.22)
 const water=joint(model,'water-stream',-.179,1.389,.019)
 shape(water,disc,blue,0,-.149,0,.041,.298,.041)
 const ripple=shape(model,loop,pearl,-.179,1.126,.019,.15,.153,.064)
 ripple.rotation.x=Math.PI/2
 return (u,t)=>{
  water.visible=ripple.visible=u>.01
  water.scale.y=u
  knob.rotation.y=-1.4*u
  ripple.scale.setScalar(.067+.195*((t*2.44)%1))
 }
}

const screen=new T.PlaneGeometry(1.491,.89)
// A tiny continuously scrolling hillside railway. The power, clock and shader
// material are per set, so a shop preview cannot switch on a TV in the room.
const television:Build=(model,g,c)=>{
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
const globe:Build=(model,g,c)=>{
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
const carousel:Build=(model,g,c)=>{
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
const builds=[bed,chair,dining,dresser,wardrobe,rug,curtains,fridge,counter,sink,television,globe,carousel]
export function applianceModel(parent:T.Object3D,index:number){
 const node=group(parent),base=group(node)
 node.name='furniture-'+index
 const themed=index-themeStart
 const pose=themed>=0?themeBuilds[themed]!(node,themeFurniture[themed]!.color):builds[index-8]!(node,base,extraFurniture[index-8]!.color)
 if(themed<0)batch(base)
 motion.set(node,{pose,phase:0})
 pose(0,0,0)
 return node
}
export function animateAppliance(model:T.Group,index:number,active:boolean,t:number,dt:number){
 const state=motion.get(model)
 if(!state||index<8)return
 const step=Math.max(0,Math.min(dt,.1))
 state.phase=T.MathUtils.clamp(state.phase+(active?1:-1)*step*2.89,0,1)
 state.pose(T.MathUtils.smoothstep(state.phase,0,1),t,step)
}
