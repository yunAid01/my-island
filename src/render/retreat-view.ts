import * as T from 'three'
import type {Region} from '../world/terrain.ts'
import {retreatStage,retreats,type Retreat} from '../world/retreat.ts'
import {dwelling} from './dwellings.ts'
import {resident} from './residents.ts'
import {carve} from './carvings.ts'
import {group,batch,box,oval,shape} from './toys.ts'
import {forms} from './forms.ts'

type Island=Exclude<Region,'home'>
// Shore, horizon, soil, local produce
const region:Record<Island,[number,number,number,number]>={
 lava:[0x994456,0xffb57f,0xab6c60,0xff3322],
 sky:[0xbbeaf7,0x95ccf6,0x80cf8c,0xfffdea],
 ice:[0x67bbdc,0xf8feff,0xe7f6ff,0xfe4561],
 amazon:[0x4dad99,0xffe9ae,0x84bc55,0xffad24],
 deep:[0x207b9c,0x5fcada,0x9edaca,0xb775ee],
 desert:[0x68cfd8,0xc6ebed,0xf9c476,0x90d65c],
 squirrel:[0x75c7c2,0xffefba,0xd7be68,0xff9329],
 moon:[0x262854,0x594583,0xb8acd9,0xff92b1]
}
const wood=0x87462e,oak=0xd08849,gold=0xffbc4d,cream=0xfff3c4
const sides=[-1,1]
const boulder=new T.DodecahedronGeometry(1)
const cone=new T.ConeGeometry(1,1,9)
const bank=new T.CylinderGeometry(1,1,1,30)

function landscape(scene:T.Scene,id:Island){
 const [water,sky,soil]=region[id]
 const {color,accent}=retreats[id]
 scene.background=new T.Color(sky)
 scene.fog=new T.Fog(sky,20,34)
 const key=new T.DirectionalLight(0xffedce,2.36)
 key.position.set(4,8,6)
 scene.add(new T.HemisphereLight(0xfffeef,0xb8c8ef,1.92),key)
 const island=group(scene)
 shape(island,bank,water,0,-1.18,0,34,.34,22)
 shape(island,bank,color,0,-.71,0,5.48,1.04,4.39)
 shape(island,bank,soil,0,-.19,0,5.58,.37,4.48)
 const spray=group(scene)
 for(let j=0;j<65;j++){
  const a=j*2.386
  box(spray,j%3?cream:accent,(6+j%9)*Math.cos(a),-.976,(5+j%7)*Math.sin(a),.12+.07*(j%5),.02,.064)
 }
 for(let j=0;j<28;j++){
  const a=j*Math.PI/14
  shape(island,boulder,j%3?color:oak,5.38*Math.cos(a),-.57,4.3*Math.sin(a),.66,.45,.53)
 }
 // Foothills and silhouettes disappear into a contrasting band of haze.
 for(let j=0;j<22;j++){
  const x=(j-11)*1.63,h=1.6+1.16*Math.sin(j*7.6)
  const m=shape(island,id==='ice'||id==='desert'?cone:boulder,j%2?color:soil,x,-.54,-8-j%3,2,h,1.88)
  m.rotation.y=j
  if(id==='sky'&&j%2)for(const k of [-1,0,1]){
   oval(island,0xf7ffff,x+k*.87,h*.45+(k?0:.4),-7+k*.11,1,k?.6:.92,.8)
  }
 }
 for(const s of sides){
  for(let i=0;i<4;i++){
   const x=s*(4.39-.55*i),z=.6-i*1.24,h=1.63+(i%3)*.63
   const tree=group(island,x,0,z)
   tree.rotation.z=-.1*s
   if(id==='moon'||id==='lava'){
    for(let k=-1;k<=1;k++){
     shape(tree,boulder,k?color:accent,k*.45,.29,-.22,.47,h*(k?.32:.68),.59).rotation.z=-k*.48
    }
   }else if(id==='deep'||id==='desert'){
    const tint=id==='deep'?accent:0x2c9e6c
    box(tree,tint,0,h*.43,0,.31,h*.88,.32)
    for(const a of sides){
     box(tree,tint,.25*a,h*.42,.14*a,.58,.185,.169).rotation.z=a*.32
     box(tree,tint,.49*a,h*.54,.14*a,.188,h*.28,.173)
     carve('spark',tree,cream,.49*a,h*.69,.14*a,.132)
    }
   }else{
    box(tree,wood,0,h*.38,0,.29,h*.83,.3)
    if(id==='ice'||id==='sky'){
     for(let k=0;k<3;k++){
      shape(tree,cone,k%2?0x267f73:0x388d7b,0,h*(.57+.19*k),0,.97-.17*k,h*.48,.99-.17*k)
      if(id==='ice')shape(tree,cone,0xf4ffff,0,h*(.63+.19*k),0,.91-.17*k,h*.42,.91-.17*k)
     }
    }else for(const a of [-1,0,1]){
     const leaf=id==='amazon'?(a?0x408748:0x70b746):(a?0xed7834:0xfab337)
     shape(tree,boulder,leaf,a*.42,h*(a?.72:1),a*.22,.85,.88,.87).rotation.y=i
    }
   }
  }
 }
 for(let j=-5;j<=5;j++){
  const x=j*.53
  box(island,j%2?oak:wood,x,.39,-2.54,.137,.86,.146)
  shape(island,cone,accent,x,.892,-2.54,.144,.195,.144)
 }
 for(const y of [.22,.594])box(island,oak,0,y,-2.56,5.44,.139,.136)
 for(let j=0;j<5;j++)shape(island,boulder,j%2?cream:0xffd690,-.841+.211*j,.012,.69+j*.714,.675,.052,.41)
 for(let i=0;i<30;i++){
  const x=(i%2?-1:1)*(1.7+1.51*Math.sin(i*7.1)**2)
  const z=2.72+.52*Math.cos(i*2)
  for(const a of sides)shape(island,forms.leaf,a>0?0x498c50:0x98bc4d,x,.01,z,.34,.261,.28).rotation.z=a*.85
  if(i%3===0)carve('spark',island,i%2?accent:cream,x,.32,z,.134)
 }
 batch(island);batch(spray)
 return (t:number)=>{spray.position.x=.36*Math.sin(t*.59)}
}

function produce(parent:T.Group,id:Island){
 const color=region[id][3]
 const clusters=id==='deep'||id==='sky'
 const ribs=id==='squirrel'||id==='desert'
 const n=clusters?6:ribs?8:1
 for(let k=0;k<n;k++){
  const a=k*Math.PI*2/n
  if(ribs)oval(parent,k%2?color:id==='desert'?0x4daf58:0xf77a15,.134*Math.sin(a),0,.134*Math.cos(a),.113,.19,.114)
  else if(clusters)oval(parent,color,k===5?0:.105*Math.cos(a),k===5?-.19:.07*Math.sin(a),.086*Math.sin(2*a),.114,.135,.116)
  else if(id==='lava'||id==='ice'){
   shape(parent,cone,color,0,-.07,0,id==='lava'?.113:.186,.415,.157).rotation.z=Math.PI-.14
   oval(parent,color,-.024,.106,0,id==='lava'?.119:.187,.086,.156)
  }else{
   for(const s of sides)oval(parent,color,s*.061,-.01,0,.145,.21,.154).rotation.z=s*.21
  }
 }
 box(parent,0x68912f,0,.205,0,.052,.152,.045).rotation.z=.22
 carve('leaf',parent,0x68a333,.085,.218,.027,.12,.066,.044)
}
function garden(scene:T.Scene,id:Island){
 const bed=group(scene,2.27,0,.93)
 const timber=group(bed),shoots=group(bed,0,.19),fruit=group(shoots)
 const soil=box(timber,0x915336,0,.096,0,2.12,.191,1.76)
 for(const a of sides){
  box(timber,oak,a*1.106,.143,0,.111,.28,1.96)
  box(timber,wood,0,.143,a*.932,2.216,.28,.113)
  for(const b of sides){
   box(timber,oak,a*1.109,.184,b*.932,.18,.375,.18)
   box(timber,gold,a*1.109,.386,b*.932,.079,.038,.083)
  }
 }
 const leaves=group(shoots)
 for(let j=0;j<6;j++){
  const x=(j%3-1)*.658,z=j<3?-.422:.334
  box(leaves,0x487431,x,.256,z,.064,.53,.063)
  for(let k=0;k<5;k++){
   const branch=group(leaves,x,.121+k*.047,z)
   branch.rotation.y=k*2.37
   shape(branch,forms.leaf,k%2?0x408b42:0x9fc940,0,0,0,.58,.286,.421).rotation.z=-.38
  }
  produce(group(fruit,x,.567,z+.018),id)
 }
 const glint=carve('spark',bed,cream,.54,1.19,.12,.142,.211,.038)
 const basket=group(scene,-2.573,0,1.355)
 for(const s of sides){
  box(basket,wood,s*.568,.277,0,.083,.55,.77)
  for(const y of [.131,.406])box(basket,oak,0,y,s*.39,1.19,.223,.058)
 }
 for(let k=0;k<4;k++)produce(group(basket,(k%2-.5)*.548,k===3?.69:.477,k<2?.145:-.154),id)
 const damp=box(bed,0x563730,0,soil.position.y+.102,0,2.13,.018,1.76)
 batch(timber);batch(leaves);batch(fruit);batch(basket)
 return (s:Retreat,t:number,now:number)=>{
  const stage=retreatStage(s,id,now),ready=stage==='ripe'
  const growth=s.watered?Math.min(1,Math.max(0,(now-s.watered)/(retreats[id].seconds*1000))):0
  shoots.visible=stage!=='empty';damp.visible=!!s.watered
  shoots.scale.y=stage==='seed'?.266:.46+.54*growth
  shoots.rotation.z=.024*Math.sin(t*1.72)
  fruit.visible=ready;glint.visible=ready
  glint.rotation.z=t*1.59
  basket.visible=s.stock>0
 }
}

export function retreatView(id:Island,role:number){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,5,-5,.1,60)
 const water=landscape(scene,id),grow=garden(scene,id)
 const host=group(scene,.425,0,.825),motion=resident(host,id,0)
 host.rotation.y=-.11
 const home=group(scene,-1.64,0,-.759)
 home.rotation.y=.26
 const site=group(home)
 const theme=role?0xfd82ad:0x59bbb0
 for(const a of sides){
  box(site,wood,a*1.43,.851,0,.119,1.71,.117)
  for(let j=-3;j<=3;j++){
   const panel=box(site,j%2?theme:cream,a*.742,1.119,j*.395,2.31,.091,.394)
   panel.rotation.z=-a*.838
  }
  box(site,wood,a*.742,1.119,1.399,2.39,.133,.131).rotation.z=-a*.838
 }
 box(site,wood,0,1.98,0,.129,.126,3.072)
 box(site,0x553745,0,.071,0,3.046,.135,2.668)
 box(site,wood,0,2.32,.799,.061,.863,.057)
 carve('roseHeart',site,theme,.197,2.589,.799,.215,.173,.045)
 // Enamel camp lamp, quilts, and a rolled pillow inside the striped shelter.
 box(site,theme,-.247,.19,-.165,1.27,.124,1.676)
 box(site,cream,-.247,.297,-.863,.889,.175,.41)
 for(const z of [.23,.38,.53])box(site,cream,-.247,.259,z,1.24,.024,.05)
 box(site,wood,.767,.24,.83,.57,.23,.591)
 for(const y of [.409,.841])box(site,wood,.767,y,.83,.326,.078,.316)
 box(site,gold,.767,.619,.83,.236,.355,.236)
 batch(site)
 const styles=[0,1,2].map(i=>{
  const g=group(home)
  dwelling(g,id,i)
  if(id==='deep'){
   const tower=group(g,-1.19,0,-.62)
   for(let j=0;j<6;j++)shape(tower,bank,j%2?cream:0xee7067,0,.271+j*.53,0,.61-j*.033,.542,.61-j*.033)
   shape(tower,bank,wood,0,3.22,0,.625,.145,.625)
   shape(tower,bank,gold,0,3.56,0,.42,.58,.42)
   for(const side of sides)box(tower,wood,side*.325,3.59,.311,.068,.628,.064)
   shape(tower,cone,0xee7067,0,4.02,0,.664,.477,.664)
  }
  if(id==='lava'){
   const spring=group(g,-1.158,0,1.48)
   for(let j=0;j<11;j++){
    const a=j*2*Math.PI/11
    shape(spring,boulder,j%2?0x584045:0x775751,.579*Math.cos(a),.141,.396*Math.sin(a),.244,.193,.185)
   }
   shape(spring,bank,0x6bd1e3,0,.159,0,.574,.167,.383)
  }
  const rotor=id==='sky'?g.children.find(v=>v instanceof T.Group&&v.position.y>3):undefined
  if(rotor)g.remove(rotor)
  for(const side of sides){
   const tone=[retreats[id].accent,0x50dcbe,0xf7589a][i]!
   box(g,wood,side*1.56,.625,1.39,.082,1.25,.082)
   box(g,tone,side*1.56,1.39,1.39,.345,.416,.34)
   shape(g,cone,wood,side*1.56,1.694,1.39,.352,.241,.351)
   carve(i===2?'roseHeart':i?'leaf':'spark',g,cream,side*1.56,1.394,1.582,.128,.13,.021)
  }
  batch(g)
  if(rotor instanceof T.Group){batch(rotor);g.add(rotor)}
  return {g,rotor}
 })
 const shade=group(scene)
 oval(shade,0x645538,-1.638,.008,-.78,2.08,.027,1.69)
 oval(shade,0x645538,.43,.015,.804,.521,.022,.32)
 batch(shade)
 function draw(renderer:T.WebGLRenderer,t:number,s:Retreat,now:number){
  const canvas=renderer.domElement,aspect=canvas.width/Math.max(1,canvas.height)
  const h=Math.max(4.42,4.06/aspect)
  camera.left=-h*aspect;camera.right=h*aspect
  camera.top=h;camera.bottom=-h
  camera.position.set(2.6+.34*Math.sin(t*.22),7.29,15)
  camera.lookAt(0,1.64,0);camera.updateProjectionMatrix()
  site.visible=!s.built
  styles.forEach(({g,rotor},i)=>{
   g.visible=s.built&&s.style===i
   if(rotor)rotor.rotation.z=t*.58
  })
  motion(t,.425,.825,host.rotation.y,0,true)
  water(t);grow(s,t,now)
  renderer.render(scene,camera)
 }
 function dispose(){
  // The island shares its immutable geometry and materials with the overworld.
  scene.traverse(node=>{if(node instanceof T.InstancedMesh)node.dispose()})
  scene.clear()
 }
 return {draw,dispose}
}
