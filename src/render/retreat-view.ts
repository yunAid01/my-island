import * as T from 'three'
import type {Region} from '../world/terrain.ts'
import {retreatStage,retreats,type Retreat} from '../world/retreat.ts'
import {dwelling} from './dwellings.ts'
import {ground} from '../world/journey.ts'
import {retreatSites} from '../world/retreat-sites.ts'
import {carve,type Cut} from './carvings.ts'
import {group,batch,box,oval,shape} from './toys.ts'
import {forms} from './forms.ts'

type Island=Exclude<Region,'home'>
type Point={x:number,z:number}
const produceTint:Record<Island,number>={
 lava:0xff3322,sky:0xfffdea,ice:0xfe4561,amazon:0xffad24,
 deep:0xb775ee,desert:0x90d65c,squirrel:0xff9329,moon:0xff92b1
}
const crest:Record<Island,Cut>={
 lava:'flame',sky:'wing',ice:'spark',amazon:'leaf',
 deep:'shell',desert:'pin',squirrel:'cap',moon:'streak'
}
const wood=0x87462e,oak=0xd08849,gold=0xffbc4d,cream=0xfff3c4
const sides=[-1,1]
const boulder=new T.DodecahedronGeometry(1)
const cone=new T.ConeGeometry(1,1,9)
const bank=new T.CylinderGeometry(1,1,1,30)

function produce(parent:T.Group,id:Island){
 const color=produceTint[id]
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
function garden(bed:T.Group,id:Island){
 const timber=group(bed),shoots=group(bed,0,.19),fruit=group(shoots)
 shoots.name='retreat-shoots'
 fruit.name='retreat-fruit'
 box(timber,wood,0,-.085,0,2.21,.23,1.83)
 const soil=box(timber,0x915336,0,.096,0,2.12,.191,1.76)
 for(const a of sides){
  box(timber,oak,a*1.106,.143,0,.111,.28,1.96)
  box(timber,wood,0,.143,a*.904,2.216,.28,.113)
  for(const b of sides){
   box(timber,oak,a*1.109,.184,b*.904,.18,.375,.18)
   box(timber,gold,a*1.109,.386,b*.904,.079,.038,.083)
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
 const basket=group(bed,-.52,.196,.488)
 basket.scale.setScalar(.68)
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
  basket.visible=stage==='empty'&&s.stock>0
 }
}

function villa(home:T.Group,id:Island){
 const base=group(home)
 box(base,0x645351,0,-.10,0,3.71,.36,2.76)
 for(let i=-4;i<=4;i++)box(base,i%2?oak:0xc37d43,.409*i,.1,0,.403,.085,2.82)
 for(const s of sides)for(const r of sides){
  box(base,wood,s*1.74,-.086,r*1.31,.313,.52,.307)
  box(base,oak,s*1.74,.18,r*1.31,.337,.063,.344)
 }
 batch(base)
 const site=group(home,0,.148)
 site.name='retreat-frame'
 // Part-raised rafters, cross-braces, a ladder and timber waiting to be nailed in.
 for(const side of sides){
  for(const z of [-1.06,0,1.06]){
   box(site,wood,side*1.45,.94,z,.146,1.92,.153)
   box(site,oak,side*.77,2.31,z,2.01,.145,.137).rotation.z=-side*.588
   box(site,wood,0,1.867,z,3.27,.169,.17)
   box(site,gold,side*1.45,1.867,z+.093,.073,.072,.028)
  }
  box(site,oak,side*1.452,1.82,0,.163,.18,2.42)
  box(site,oak,side*1.468,.92,0,.109,.127,2.74).rotation.x=side*.911
  box(site,wood,-.72+side*.321,1.042,1.204,.082,2.23,.076).rotation.x=-.137
  for(let k=0;k<4;k++)
   box(site,k%2?oak:0xce9755,side*1.368,.12+k*.228,0,.087,.219,2.12)
 }
 for(let k=0;k<7;k++)box(site,oak,-.72,.224+.29*k,1.325-k*.04,.708,.064,.082)
 for(let k=0;k<5;k++)box(site,k%2?oak:wood,.69,.066+k*.119,.2,.357,.118,1.699).rotation.y=.065*k
 box(site,wood,0,2.877,0,.18,.16,2.564)
 for(let k=0;k<4;k++)box(site,k%2?retreats[id].color:cream,-.77,2.412,-1.021+k*.332,2.072,.07,.33).rotation.z=.588
 carve(crest[id],site,gold,0,2.237,1.129,.21,.22,.075)
 batch(site)
 const styles=[0,1,2].map(i=>{
  const g=group(home,0,.148)
  g.name='retreat-villa-'+i
  g.scale.set(1,1,.81)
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
   const spring=group(g,-1.138,0,1.181)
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
 return (s:Retreat,t:number)=>{
  site.visible=!s.built
  styles.forEach(({g,rotor},i)=>{
   g.visible=s.built&&s.style===i
   if(rotor&&g.visible)rotor.rotation.z=t*.58
  })
 }
}

const crystal=new T.OctahedronGeometry(1)
const entrance=new T.PlaneGeometry(1.94,2.55)

function gateway(gate:T.Group,id:Island){
 const {accent,color}=retreats[id]
 const stone=group(gate)
 for(const s of sides){
  for(let k=0;k<4;k++)
   box(stone,k%2?0x534d63:0x72677c,s*1.116,.16+.317*k,0,.432,.309,.59)
  for(const y of [.106,1.284]){
   box(stone,color,s*1.116,y,0,.589,.19,.689)
   box(stone,accent,s*1.116,y+.079,0,.608,.046,.702)
  }
 }
 for(let k=-5;k<=5;k++){
  const a=k*Math.PI/11
  const x=1.122*Math.sin(a),y=1.337+1.122*Math.cos(a)
  box(stone,k===0?color:k%2?0x72677c:0x534d63,x,y,0,k?.337:.437,k?.448:.58,k?.626:.713).rotation.z=-a
  if(k!==0)box(stone,accent,x,y,.32,.078,.157,.027).rotation.z=-a
 }
 carve(crest[id],stone,cream,0,2.46,.389,.17,.194,.047)
 for(const s of sides)box(stone,0x776574,0,.041,s*.231,1.94,.161,.466)
 batch(stone)
 // One arched surface. Fade out beyond the masonry, animate the inner rings in place.
 const glow=new T.ShaderMaterial({
  uniforms:{hue:{value:new T.Color(color)},rim:{value:new T.Color(accent)},time:{value:0}},
  side:T.DoubleSide,
  vertexShader:`varying vec2 vUv;
   void main(){
    vUv=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 vUv;
   uniform vec3 rim,hue;
   uniform float time;
   void main(){
    vec2 p=vec2(2.*vUv.x-1.,2.65*vUv.y-1.38);
    float edge=length(vec2(p.x,max(p.y,0.)));
    if(edge>1.)discard;
    float r=length(p*vec2(1.,.78));
    float wave=.5+.5*cos(21.*r-time*4.+1.4*sin(atan(p.y,p.x+.0001)*3.+time));
    vec3 light=mix(.13*hue,rim,.2+.72*pow(wave,3.));
    light+=rim*(1.5*smoothstep(.69,.97,edge))+.7*(1.-smoothstep(.0,.24,r));
    gl_FragColor=vec4(light,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const portal=new T.Mesh(entrance,glow)
 portal.name='retreat-portal'
 portal.position.y=1.275
 gate.add(portal)
 return glow
}

function enclosure(fence:T.Group,id:Island,height:(x:number,z:number)=>number){
 const {color,accent}=retreats[id]
 // Follow terrain along each rail. Only the far corners carry tall crystal beacons.
 function post(x:number,z:number){
  const h=z>1?.38:.78
  const y=height(x,z)
  box(fence,wood,x,y+h*.5-.08,z,.167,h+.18,.168)
  box(fence,color,x,y+h,z,.225,.116,.223)
  box(fence,accent,x,y+h-.088,z,.184,.05,.184)
  if(z<0&&Math.abs(x)>2){
   box(fence,0x514554,x,y+h+.155,z,.401,.201,.361)
   for(let k=-1;k<=1;k++){
    const gem=shape(fence,crystal,k?color:accent,x+.147*k,y+h+(k?.466:.633),z,.125,k?.275:.479,.134)
    gem.rotation.z=-k*.42
   }
   carve(crest[id],fence,cream,x,y+h+.611,z+.134,.084,.124,.039)
  }
  return new T.Vector3(x,y+h,z)
 }
 function rail(a:T.Vector3,b:T.Vector3,parent=fence){
  const mid=a.clone().lerp(b,.5),dir=b.clone().sub(a)
  const beam=box(parent,oak,mid.x,mid.y-.178,mid.z,dir.length(),.118,.102)
  beam.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),dir.normalize())
 }
 const path:T.Vector3[]=[]
 for(let i=-1;i>=-3;i--)path.push(post(i*1.2,1.6))
 path.push(post(-3.6,0))
 for(let i=-3;i<=3;i++)path.push(post(i*1.2,-1.6))
 path.push(post(3.6,0))
 for(let i=3;i>=1;i--)path.push(post(i*1.2,1.6))
 for(let i=1;i<path.length;i++){
  rail(path[i-1]!,path[i]!)
 }
 batch(fence)
 const barrier=group(fence)
 barrier.name='retreat-barrier'
 rail(path[0]!,path.at(-1)!,barrier)
 return barrier
}

export function retreatScenery(scene:T.Scene,id:Island,seed:number){
 const root=group(scene)
 root.name='retreat-sites'
 const {house,plot,arena}=retreatSites(id,seed)
 function place(name:string,{x,z}:Point){
  const node=group(root,x,ground(id,seed,x,z)??0,z)
  node.name='retreat-'+name
  return node
 }
 // Anchor at the true ground. Raise only the floor where a hillside cuts across it.
 function footing(parent:T.Group,w:number,d:number){
  const {x,y,z}=parent.position
  let low=0,high=0
  for(const dx of [-w,0,w])for(const dz of [-d,0,d]){
   const offset=(ground(id,seed,x+dx,z+dz)??y)-y
   low=Math.min(low,offset)
   high=Math.max(high,offset)
  }
  const top=Math.max(0,high-.04)
  const bottom=low-.12
  if(top-bottom>.2){
   const masonry=group(parent)
   const courses=Math.ceil((top-bottom)/.24)
   const h=(top-bottom)/courses
   for(let j=0;j<courses;j++)
    box(masonry,j%2?0x796963:0x685963,0,bottom+h*(j+.5),0,2*w,h,2*d)
   batch(masonry)
  }
  return group(parent,0,top)
 }
 const build=villa(footing(place('house',house),1.85,1.38),id)
 const grow=garden(footing(place('plot',plot),1.1,.95),id)
 const gate=place('gate',{x:arena.x,z:arena.z+1.6})
 const glow=gateway(footing(gate,1.32,.274),id)
 const fence=place('fence',arena)
 const barrier=enclosure(fence,id,(x,z)=>(ground(id,seed,x+arena.x,z+arena.z)??fence.position.y)-fence.position.y)
 function tick(t:number,s:Retreat,now:number,fighting:boolean){
  build(s,t)
  grow(s,t,now)
  gate.visible=!fighting
  barrier.visible=fighting
  glow.uniforms.time!.value=t
 }
 function dispose(){
  root.removeFromParent()
  root.traverse(node=>{if(node instanceof T.InstancedMesh)node.dispose()})
  glow.dispose()
 }
 return {tick,dispose}
}
