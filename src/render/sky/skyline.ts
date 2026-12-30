import * as T from 'three'
import {skylineSite,type SkylineSite} from '../../world/sky/skyline.ts'
import {ground} from '../../world/travel/journey.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import type {Region} from '../../world/land/terrain.ts'

type XY=[number,number]
type Point=[number,number,number]
type Island=Exclude<Region,'home'>
const {sin,cos,PI,abs}=Math,tau=2*PI
const sides=[-1,1] as const
const ivory=0xfff0c3,gold=0xffb233,lemon=0xffeb78,reef=0x188f9c,blue=0x394778
const snow=0xe7fcff,cyan=0x71def2,sea=0x264762,ink=0x322747,amber=0xe48435
const oak=0x6c3328,ruby=0xe14336,jade=0x288b77,lime=0x96c751
const palettes:Record<Island,[number,number,number]>={
 lava:[0x402939,0x713843,0xff7328],sky:[0x7fbec4,ivory,gold],ice:[0x4b73a6,0x9fddff,snow],
 amazon:[0x224e48,0x447963,lime],deep:[0x415084,0x8270a9,0xffad97],
 desert:[0x9d5134,0xe49847,lemon],squirrel:[oak,0xb85e2f,0xf3ab4b],moon:[0x352b61,0x635590,0xb8a8f8]
}

// Bake by motion, rather than by colour. Atlas disposes the assembled meshes on exit.
function sculpture(){
 const positions:number[]=[],indices:number[]=[],colors:number[]=[],normals:number[]=[]
 const p=new T.Vector3(),n=new T.Vector3(),color=new T.Color()
 const transform=new T.Matrix4(),normal=new T.Matrix3()
 const rotation=new T.Quaternion(),angle=new T.Euler()
 function add(g:T.BufferGeometry,c:number,x:number,y:number,z:number,w=1,h=1,d=1,spin=0,lean=0,yaw=0){
  transform.compose(p.set(x,y,z),rotation.setFromEuler(angle.set(lean,yaw,spin,'YXZ')),n.set(w,h,d))
  normal.getNormalMatrix(transform)
  const count=positions.length/3,points=g.attributes.position!,dirs=g.attributes.normal!
  color.setHex(c)
  for(let i=0;i<points.count;i++){
   p.fromBufferAttribute(points,i).applyMatrix4(transform)
   n.fromBufferAttribute(dirs,i).applyNormalMatrix(normal)
   positions.push(p.x,p.y,p.z)
   normals.push(n.x,n.y,n.z)
   colors.push(color.r,color.g,color.b)
  }
  const idx=g.index
  for(let i=0;i<(idx?.count??points.count);i++)indices.push(count+(idx?idx.getX(i):i))
 }
 const rock=new T.DodecahedronGeometry(1,0)
 const block=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),sphere=new T.SphereGeometry(1,16,10)
 function stone(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0,lean=0,yaw=0){
  add(block,c,x,y,z,w,h,d,r,lean,yaw)
 }
 function jewel(c:number,x:number,y:number,z:number,r:number,h=r,d=r,s=0){
  add(gem,c,x,y,z,r,h,d,s)
 }
 function disc(c:number,x:number,y:number,z:number,r:number,d:number){
  add(new T.CylinderGeometry(r,r,d,24),c,x,y,z,1,1,1,0,PI/2)
 }
 function lathe(c:number,x:number,y:number,z:number,rows:XY[],sides=16,start=0,arc=tau){
  add(new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),sides,start,arc),c,x,y,z)
 }
 function tower(c:number,x:number,y:number,z:number,lo:number,hi:number,h:number,sides=8){
  add(new T.CylinderGeometry(hi,lo,h,sides),c,x,y,z)
 }
 function plate(c:number,x:number,y:number,z:number,d:number,path:XY[],spin=0,lean=0,yaw=0){
  const outline=new T.Shape(path.map(([a,b])=>new T.Vector2(a,b)))
  outline.closePath()
  const b=Math.min(.042,.18*d)
  const g=new T.ExtrudeGeometry(outline,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:4})
  add(g,c,x,y,z-d*.5,1,1,1,spin,lean,yaw)
 }
 function cord(c:number,r:number,points:Point[]){
  const line=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
  add(new T.TubeGeometry(line,points.length*2,r,5),c,0,0,0)
 }
 function star(c:number,x:number,y:number,z:number,r:number,arms=5,spin=0){
  plate(c,x,y,z,.095,Array.from({length:arms*2},(_,i)=>{
   const a=PI*i/arms,w=i%2?.44*r:r
   return [sin(a)*w,cos(a)*w]
  }),spin)
 }
 function arch(c:number,x:number,y:number,z:number,w:number,h:number,d=.09){
  plate(c,x,y,z,d,[[-w,0],[-w,h*.67],[-w*.79,h*.84],[0,h],[w*.79,h*.84],[w,h*.67],[w,0]])
 }
 function ring(c:number,x:number,y:number,z:number,r:number,lean=0,thickness=.057){
  add(new T.TorusGeometry(r,thickness,6,32),c,x,y,z,1,1,1,0,lean)
 }
 function finish(parent:T.Group,name:string,glow=0){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setIndex(indices)
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.66,emissive:glow}))
  mesh.name=name
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
 }
 return {stone,jewel,disc,lathe,tower,plate,star,arch,cord,ring,finish,
  cobble:(c:number,x:number,y:number,z:number,r:number,a:number)=>add(rock,c,x,y,z,r,r*.71,r*.89,a*.31,0,a),
  orb:(c:number,x:number,y:number,z:number,r:number)=>add(sphere,c,x,y,z,r,r,r)}
}
type Model=ReturnType<typeof sculpture>
type Update=(moving:T.Mesh,t:number)=>void

function foundation(m:Model,id:Island,depth:number){
 const [shade,main,trim]=palettes[id]
 m.stone(shade,0,-depth/2,0,10,depth,7)
 m.stone(main,0,.13,0,9.95,.26,6.96)
 m.stone(trim,0,.315,0,9.86,.11,6.85)
 m.stone(shade,0,.428,0,9.62,.116,6.59)
 for(const s of sides){
  for(let i=-4;i<=4;i++){
   m.stone(i%2?main:shade,i*1.072,.135,s*3.48,1.032,.208,.039)
   m.jewel(trim,i*1.072,.135,s*3.476,.052,.091,.024)
  }
  for(let i=-2;i<=2;i++)m.stone(trim,s*4.969,.143,i*1.26,.05,.047,1.084)
 }
 for(let i=-3;i<=3;i++)m.stone(main,i*1.35,.503,0,1.33,.054,6.49)
}

function terrace(m:Model,id:Island,site:SkylineSite,seed:number){
 const [shade,main,trim]=palettes[id]
 const level=(x:number,z:number)=>(ground(id,seed,site.x+x,site.z+z)??site.y)-site.y
 // Keep the aisle clear outside the footprint. Each tread has a buried riser
 // so the downhill side still meets the terrain on a sloping site.
 const foot=Math.min(.086,Math.max(-.39,level(0,4.09)+.059))
 const rise=(.53-foot)/4
 for(let i=0;i<4;i++){
  const top=.53-rise*(i+1),z=3.352+.21*i,w=2.34+.176*i
  const bottom=Math.min(-site.foundation,level(-w/2,z),level(w/2,z))
  m.stone(shade,0,(top+bottom)/2-.027,z,w-.059,top-bottom-.054,.211)
  m.stone(main,0,top-.034,z,w,.068,.243)
  m.stone(trim,0,top-.013,z+.116,w-.095,.026,.017)
 }
 const crystal=id==='ice'||id==='lava'||id==='moon'
 const light=id==='ice'||id==='moon'?cyan:id==='lava'?gold:lemon
 for(const s of sides){
  const x=s*1.809,z=3.713
  m.stone(shade,x,.176-site.foundation/2,z,.577,site.foundation+.352,.641)
  m.stone(main,x,.381,z,.615,.101,.664)
  m.tower(trim,x,.511,z,.237,.169,.174,6)
  m.tower(shade,x,.654,z,.166,.188,.164,6)
  m.tower(trim,x,.777,z,.194,.294,.091,6)
  m.tower(light,x,1.013,z,.205,.227,.395,6)
  for(const a of [-1,1])m.stone(shade,x+a*.191,1.022,z+.084,.038,.421,.041)
  m.tower(shade,x,1.281,z,.325,.086,.177,6)
  m.jewel(trim,x,1.428,z,.089,.133,.089)

  // Break up the straight edge with tucked stones and local flora or crystals.
  const pebbles=[[5.087,2.743,.32],[5.225,3.209,.207],[4.952,3.52,.421],
   [4.486,3.526,.253],[4.154,3.629,.179],[3.45,3.553,.129],[5.021,-3.128,.391],
   [4.629,-3.543,.249],[5.161,-2.654,.183]] as const
  pebbles.forEach(([u,v,r],i)=>{
   const x=u*s,z=v+.072*sin(i+s),y=level(x,z)
   m.cobble(i%3===0?main:shade,x,y+r*.156,z,r,i*2.137+s)
   if(i!==0&&i!==3&&i!==7)return
   for(let j=-1;j<=1;j++){
    const h=.286+.17*cos(i+j+s*.6)
    if(crystal)m.jewel(j?trim:light,x+.114*j,y+.168+h*.49,z+.127,.098,h,.102,-.39*j)
    else m.plate(j?jade:id==='deep'?0xff797a:lime,x,y+.047,z+.161,.042,
     [[0,0],[-.075,h*.52],[.046,h+.163],[.093,h*.413]],.517*j+s*.19,-.146)
   }
  })
 }
}

function phoenix(m:Model,light:Model):Update{
 const {jewel,stone,plate,ring,tower,cord}=m
 for(let i=-4;i<=4;i++){
  const h=3.61-.45*abs(i)+.24*cos(i*4),x=i*.978
  tower(i%2?0x543045:ink,x,h/2+.486,0,.81,.633,h,6)
  tower(ruby,x,h+.47,0,.652,.662,.138,6)
  tower(0x48263a,x,h+.635,0,.764,.736,.204,6)
  jewel(gold,x,h+.632,0,.31,.641,.253)
  jewel(0xfc6033,x,h*.74+.31,.691,.113,h*.282,.148)
 }
 for(let i=-2;i<=2;i++)stone(0x6e3542,0,.616+(i+2)*.116,2.377-i*.33,3.7-abs(i)*.254,.24,.378)
 ring(gold,0,7.93,-.63,2.87,0,.132)
 ring(0xdb4932,0,7.93,-.612,2.57)
 for(const s of sides){
  cord(amber,.144,[[0,4.027,0],[1.46*s,5.323,-.124],[3.353*s,7.34,-.12],[4.063*s,9.68,-.19]])
  for(let j=0;j<6;j++){
   const x=s*(.29+.536*j),y=5.42+.394*j
   const h=2.61+.316*j
   const feather:XY[]=[[0,0],[s*.49,.352],[s*1.295,h*.587],[s*1.625,h],[s*.916,h*.806],[s*.44,h*.774],[0,h*.293]]
   plate(j%2?0xff7430:ruby,x,y,.16-j*.079,.385,feather)
   plate(j%2?gold:amber,x,y,.44-j*.079,.137,[[0,0],[s*.417,.394],[s*1.19,h*.709],[s*.27,h*.465]])
   jewel(lemon,x+s*1.38,y+h*.88,.16-j*.079,.069,.27,.112,-s*.44)
  }
  plate(ruby,0,3.06,.26,.55,[[0,0],[1.793*s,2.07],[1.19*s,2.574],[1.06*s,4.53],[0,3.66]])
  cord(gold,.066,[[0,4,.86],[s*.89,5.437,.871],[s*.49,6.36,.826]])
 }
 plate(gold,0,3.326,.843,.654,[[0,0],[-.98,2.93],[-.47,4.23],[-.73,5.697],[-.14,5.25],[.58,6.26],[.47,5.384],[.992,5.56],[.739,4.849],[1.398,4.189],[.337,4.332],[.656,2.888]])
 jewel(ink,.425,8.068,1.233,.118,.139,.074)
 jewel(ruby,0,5.98,1.339,.465,.953,.181)
 for(let i=0;i<15;i++)light.jewel(i%3?lemon:0xff8338,4.32*sin(i*4.821),5.93+4.572*cos(i*5.288),1.457+sin(i),.056,.292,.084,i*.22)
 return (mesh,t)=>{mesh.position.y=.426+.42*sin(t*1.82);mesh.position.x=.213*sin(t*1.923)}
}

function harp(m:Model,notes:Model):Update{
 const {stone,jewel,plate,cord,lathe}=m
 lathe(reef,0,.5,0,[[2.682,0],[2.674,.369],[2.351,.457],[1.757,1.043],[1.52,1.256],[1.827,1.637],[1.899,1.846],[0,1.846]])
 for(const y of [.782,1.212,2.184])m.ring(gold,0,y,0,y<1?2.692:y<2?2.13:1.884,PI/2,.087)
 for(let i=-3;i<=3;i++)jewel(ivory,i*.53,1.37,Math.sqrt(4.9-i*i*.27),.18,.371,.137,i*.11)
 for(const s of sides){
  const outline:XY[]=[[0,1.92],[1.986*s,2.24],[2.965*s,3.646],[3.486*s,6.32],[3.228*s,8.73],[3.436*s,10.547],[2.986*s,11.214],[2.46*s,10.651],[2.665*s,7.789],[2.712*s,5.343],[2.077*s,3.826],[0,3.082]]
  plate(ivory,0,0,0,1.33,outline)
  for(let j=0;j<5;j++){
   const h=3.36+j*1.036,x=s*(2.634+.087*j)
   plate(j%2?0xb3e8ec:snow,x,h,-.708,.39,[[0,0],[s*.887,.422],[s*1.794,1.766],[s*1.943,2.653],[s*1.082,1.764],[0,1.242]])
   cord(gold,.049,[[x,h+.33,-.459],[x+s*1.149,h+.985,-.459],[x+s*1.749,h+2.029,-.46]])
  }
  cord(gold,.124,outline.slice(0,7).map(([x,h])=>[x,h,.742]))
  jewel(reef,s*3.03,10.523,.762,.254,.514,.155)
  m.star(lemon,s*2.998,11.381,0,.484,4)
 }
 const bridge:Point[]=[]
 for(let i=-5;i<=5;i++){
  const x=i*.496,bottom=2.767+.039*i*i,h=9.368+.425*sin(i*.911)+.03*i*i
  bridge.push([x,h,0])
  stone(i%2?gold:lemon,x,(bottom+h)/2,0,.039,h-bottom,.054)
  for(const y of [bottom,h])m.disc(gold,x,y,.342,.131,.162)
  if(i%2){
   const y=6.517+1.211*cos(i*4.61)
   notes.disc(i%3?reef:gold,x-.082,y,.534,.166,.078)
   notes.stone(reef,x+.037,y+.281,.543,.063,.586,.078)
   notes.jewel(lemon,x+.137,y+.544,.556,.157,.119,.052)
  }
 }
 cord(amber,.281,bridge)
 cord(lemon,.067,bridge.map(([x,y])=>[x,y+.064,.302]))
 return (obj,t)=>{obj.position.y=.934*sin(1.6*t);obj.rotation.z=.046*sin(t*3.2)}
}

function frost(m:Model,flake:Model):Update{
 const {jewel,tower,stone,arch}=m
 for(let i=-2;i<=2;i++){
  const x=i*1.801,y=8.025-abs(i)*1.477,z=i%2?-.525:.034
  const w=i?.947:1.366
  tower(i%2?0x608acc:0x91c8eb,x,y/2+.241,z,w*1.173,w,y-.416)
  tower(snow,x,y-.065,z,w*1.191,w*1.216,.194)
  for(let j=0;j<3;j++){
   const level=y-1.314-1.57*j
   if(level<1)continue
   arch(blue,x,level,z+w+.077,.237,.896)
   jewel(cyan,x,level+.462,z+w+.213,.126,.34,.171)
   tower(0x9ae5ff,x,level-.219,z,w*1.143,w*1.141,.122)
  }
  for(let j=0;j<2;j++){
   const r=w*(1.265-j*.441)
   tower(j?0xa8f1ff:0x5886c5,x,y+.688+j*1.129,z,r,r*.23,1.421+j*.51,6)
  }
  jewel(snow,x,y+2.896,z,.158,.524,.207)
 }
 for(const s of sides){
  for(let i=0;i<4;i++){
   const x=(1.563+.844*i)*s
   stone(0x74a8d9,x,1.514,1.339,.842,1.997,.94)
   stone(snow,x,2.525,1.339,.889,.176,1.01)
   jewel(cyan,x,2.613,1.325,.312,.794,.324)
   jewel(snow,x,1.618,1.852,.148,.368,.059)
  }
 }
 arch(snow,0,.528,1.743,1.52,3.701,1.284)
 arch(0x4b7dae,0,.528,2.475,1.116,3.11,.146)
 arch(blue,0,.528,2.623,.878,2.971)
 for(const s of sides)stone(cyan,s*.467,1.608,2.726,.089,2.144,.128)
 m.star(snow,0,2.563,2.756,.439,6)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  flake.stone(snow,-sin(a)*.69,cos(a)*.69,0,.117,1.497,.108,a)
  flake.jewel(cyan,-sin(a)*1.341,cos(a)*1.341,0,.177,.392,.126,a)
  for(const s of sides)flake.stone(cyan,-sin(a)*.887+s*cos(a)*.189,cos(a)*.887+s*sin(a)*.189,0,.094,.558,.118,a-s*.76)
 }
 return (obj,t)=>{obj.position.set(0,12.389+.142*sin(t),0);obj.rotation.z=t*.248}
}

function falls(m:Model,drops:Model):Update{
 const {stone,jewel,plate,cord}=m
 for(let i=0;i<6;i++){
  const y=.513+i*.93,w=9.061-i*.681,d=5.79-i*.311
  stone(i%2?0x356756:0x4b7b61,0,y+.431,-.159,w,.982,d)
  stone(i%2?lime:0x6aaf4d,0,y+.932,-.159,w+.252,.14,d+.231)
  for(const s of sides){
   jewel(jade,s*(w/2-.714),y+.447,d/2-.152,.218,.344,.135)
   for(let j=0;j<3;j++)stone(0x245a52,s*(w/2-.419-j*.486),y+.45,d/2-.116,.056,.808,.074)
  }
 }
 for(const s of sides){
  const x=s*1.926
  stone(0x24514c,x,7.544,-.077,1.337,3.088,3.073)
  stone(jade,x,7.467,1.437,1.079,2.332,.385)
  jewel(gold,x,7.608,1.678,.323,.747,.151)
  for(const a of [6.346,8.763])stone(0x588359,x,a,0,1.447,.446,3.384)
  for(let i=0;i<4;i++){
   const h=1.458+i*.583
   cord(0x246345,.064,[[x,9.375,1.972],[x+.524*s,9.224,2.081],[s*(2.39+.133*i),8.58,1.999],[s*(2.72+.141*i),9.205-h,1.925]])
   plate(i%2?lime:jade,s*(2.72+.141*i),9.205-h,1.923,.114,[[0,.139],[-.213,-.22],[0,-.68],[.237,-.236]],s*.28)
  }
  for(let i=0;i<6;i++)plate(i%2?0x4ca44a:0x268460,3.017*s,4.012,-.911,.133,
   [[0,0],[-.266,1.272],[-.218,1.956],[0,2.794],[.203,1.906],[.324,1.116]],s*(i*.265-.723),.126*i)
 }
 stone(0x285950,0,9.078,0,6.068,.498,3.789)
 stone(lime,0,9.448,0,5.773,.233,3.699)
 for(let i=-3;i<=3;i++)jewel(0xf7c659,i*.815,9.071,1.944,.145,.235,.072)
 jewel(gold,0,10.201,0,1.047,1.247,.715)
 jewel(jade,0,10.265,.443,.694,.863,.386)
 // Place the whitewater on the same sloping face as the stream.
 stone(0x298e9a,0,.643,2.558,4.211,.226,1.577)
 for(let j=-4;j<=4;j++){
  const x=j*.282
  stone(j%2?0x4ad3c8:0x30b9c5,x,3.691,2.438,.291,5.972,.238,0,-.166)
  stone(j%2?0x69e4de:0x3bb4b6,x,6.604,1.523,.284,.216,.882)
  m.orb(j%2?snow:cyan,x,.838+.081*sin(j*3),2.895,.245)
  for(let k=0;k<2;k++){
   const y=2.015+2.89*k+.413*sin(3.17*j+k)
   drops.stone(0xdffefa,x,y,3.197-y*.167,.058,.536+.21*sin(j+k),.047,0,-.166)
  }
 }
 return (mesh,t)=>{const u=.976-1.952*((t*.77)%1);mesh.position.set(0,u,-.167*u)}
}

function pearl(m:Model,light:Model):Update{
 const {plate,jewel,cord,lathe}=m
 lathe(0x804773,0,.457,0,[[2.244,.026],[2.921,.321],[3.042,.626],[2.696,1.17],[2.504,1.317],[0,1.363]])
 // Fluted shell ribs fan from the hinge. Side ribs curl around the pearl.
 for(let i=-6;i<=6;i++){
  const a=i*.155,h=8.984-i*i*.095,z=-1.187+i*i*.043
  plate(i%2?0xe574a3:0xf5a48c,0,2.136,z,.764,
   [[-.158,0],[-.883,h*.692],[-.869,h-.465],[-.481,h-.101],[0,h],[.477,h-.109],[.835,h-.459],[.853,h*.709],[.155,0]],a,.076)
  const x=-sin(a)*h,y=2.136+h*cos(a)
  cord(i%2?0xffbfd0:0xffdfb5,.075,[[0,2.27,z+.455],[x*.634,2.14+h*cos(a)*.663,z+.886],[x*.917,y-.558,z+1.045]])
  jewel(ivory,x*.949,y-.37,z+1.114,.114,.278,.11,a)
 }
 for(let i=-5;i<=5;i++){
  const x=i*.749,y=1.577+.196*abs(i),z=2.324-.055*i*i
  plate(i%2?0xdb4f80:0xb95293,x,y,z,.787,
   [[0,-.912],[-.63,-.097],[-.531,.471],[0,.972],[.524,.472],[.659,-.105]],-i*.12,-.296)
  m.orb(ivory,x,y+.944,z-.238,.138)
 }
 for(const s of sides){
  const x=s*3.65
  for(let i=-1;i<=1;i++){
   const h=1.385+.41*sin(i*4.071)
   cord(i?0xff7c73:0xffae77,.11,[[x,.591,-.681],[x,.975,-.637],[x+i*.321,1.596,-.498],[x+i*.56,1.794+h,-.421]])
   jewel(ivory,x+i*.56,1.792+h,-.411,.135,.171,.133)
  }
  m.star(gold,2.551*s,.847,2.662,.431,5,s*.24)
 }
 light.orb(0xffe2cf,0,0,0,1.89)
 light.orb(0xffffff,-.731,.861,1.488,.273)
 light.orb(0xfff9ee,-1.121,.694,1.373,.119)
 for(let i=0;i<7;i++)light.jewel(i%2?ivory:cyan,2.356*sin(i*2.114),2.177+.762*cos(i*4),.427,.089,.206,.093)
 return (obj,t)=>{obj.position.set(0,4.344+.283*sin(1.652*t),.911)}
}

function sunGate(m:Model,sun:Model):Update{
 const {stone,plate,jewel}=m
 for(const s of sides){
  const x=3.427*s
  plate(0xe69946,x,.537,0,3.864,[[-1.455,0],[-.938,7.96],[.938,7.96],[1.455,0]])
  for(let j=0;j<4;j++){
   const y=.671+2.04*j
   stone(j%2?amber:0xaf5731,x,y,0,2.91-.233*j,.269,3.994)
   stone(reef,x,y+.232,0,2.816-.23*j,.132,4.021)
   for(let i=-1;i<=1;i++)jewel(lemon,x+i*.544,y+.242,2.039,.114,.139,.064)
  }
  plate(gold,x,8.377,0,2.016,[[-1.011,0],[0,1.342],[1.011,0]])
  for(let i=0;i<3;i++){
   const y=1.74+i*2.012
   m.disc(0xac4a2c,x,y,1.978,.432,.078)
   m.disc(lemon,x,y,2.035,.324,.062)
   jewel(reef,x,y,2.082,.118,.257,.095)
   stone(blue,x,y-.509,1.997,.769,.124,.106)
  }
  // Twin sandstone guardians with inlaid brows and turquoise collars.
  const u=1.84*s
  stone(0x86422a,u,.781,2.455,1.378,.478,1.676)
  plate(0x2d5562,u,1.016,2.48,.736,[[-.536,0],[-.266,1.311],[-.586,1.849],[-.516,2.716],[-.261,2.27],[.27,2.27],[.516,2.716],[.586,1.849],[.287,1.273],[.532,0]])
  stone(gold,u,2.411,2.892,.74,.126,.106)
  for(const j of sides)jewel(lemon,u+.24*j,2.955,2.903,.137,.077,.063,j*.21)
  jewel(ink,u,2.743,2.893,.118,.087,.063)
 }
 stone(0xa95131,0,7.609,0,7.233,1.426,3.629)
 stone(reef,0,8.169,0,8.414,.437,3.923)
 stone(lemon,0,8.493,0,8.622,.199,4.087)
 for(let i=-5;i<=5;i++)jewel(i%2?lemon:reef,.456*i,7.429,1.949,.156,.342,.134)
 sun.disc(amber,0,0,0,1.737,.496)
 sun.disc(gold,0,0,.212,1.544,.464)
 sun.ring(lemon,0,0,.498,1.389,0,.096)
 for(let i=0;i<16;i++){
  const a=i*PI/8
  sun.jewel(i%2?gold:amber,-sin(a)*1.983,cos(a)*1.983,0,.292,i%2?.613:1.01,.219,a)
  sun.jewel(lemon,-sin(a)*1.087,cos(a)*1.087,.475,.078,.142,.086,a)
 }
 sun.star(lemon,0,0,.453,.967,8)
 return (mesh,t)=>{mesh.position.set(0,10.611,0);mesh.rotation.z=t*.223}
}

function clockTree(m:Model,minute:Model):Update{
 const {stone,tower,plate,disc,ring,lathe}=m
 lathe(0x9e5027,0,.52,0,[[2.732,0],[2.536,.374],[1.741,.957],[1.645,4.047],[2.021,4.878],[1.773,5.241],[0,5.331]])
 for(let i=0;i<16;i++){
  const a=i*PI/8
  stone(i%2?oak:0xc77938,sin(a)*1.688,2.967,cos(a)*1.688,.194,3.589,.151,0,0,a)
 }
 for(const s of sides){
  const x=2.927*s
  m.cord(oak,.384,[[1.941*s,.543,.269],[x,1.455,.436],[x,2.436,.161],[1.403*s,3.677,.117]])
  tower(amber,x,3.541,.1,1,.917,2.071)
  tower(oak,x,4.762,.1,1.322,1.034,.618)
  tower(0xa15e37,x,5.241,.1,1.123,.217,.382)
  stone(oak,x,5.625,.1,.275,.673,.246,-s*.195)
  archFrame(x,3.004,1.132,.469)
  plate(lime,x,5.57,.069,.163,[[0,0],[s*.663,.611],[s*1.564,.73],[s*1.086,.065],[s*.513,-.143]])
 }
 function archFrame(x:number,y:number,z:number,w:number){
  m.arch(oak,x,y,z,w,w*2.559)
  m.arch(lemon,x,y+.077,z+.117,w*.748,w*2.144)
  stone(oak,x,y+w,z+.199,.072,w*1.796,.109)
  stone(oak,x,y+w,z+.199,w*1.455,.094,.109)
 }
 archFrame(0,.534,1.976,.874)
 for(const y of [1.043,3.757,4.487])ring(gold,0,y,0,y<2?2.347:1.74,PI/2,.095)
 tower(oak,0,4.216,0,2.324,2.517,.239,20)
 for(let i=0;i<22;i++){
  const a=tau*i/22
  stone(amber,sin(a)*2.403,4.61,cos(a)*2.403,.11,.746,.12,0,0,a)
 }
 ring(0xf7c363,0,4.895,0,2.453,PI/2,.083)
 lathe(amber,0,4.221,0,[[.792,0],[1.661,.73],[2.097,1.719],[2.317,3.027],[2.327,4.289],[1.678,5.551],[0,5.875]],22)
 lathe(oak,0,8.39,0,[[1.88,0],[2.73,.073],[2.669,.604],[2.128,1.246],[1.293,1.692],[0,1.85]],22)
 for(let j=0;j<3;j++){
  const r=2.61-j*.477
  for(let i=0;i<17;i++){
   const a=(i+j*.524)*tau/17
   m.jewel(j%2?0x98512b:0xad6439,sin(a)*r,8.826+j*.442,cos(a)*r,.323,.391,.312)
  }
 }
 m.cord(oak,.275,[[0,9.816,0],[.129,10.628,0],[.581,11.161,0],[.565,11.581,.094]])
 plate(lime,.292,10.709,0,.223,[[0,0],[.983,.94],[2.429,1.036],[2.011,.361],[1.189,-.071]])
 m.cord(0x457e38,.047,[[.471,10.876,.156],[1.427,11.083,.143],[2.384,11.483,.142]])
 disc(oak,0,6.719,1.963,2.075,.8)
 disc(ivory,0,6.719,2.389,1.781,.151)
 ring(gold,0,6.719,2.489,1.834,0,.116)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  stone(i%3?oak:ruby,-sin(a)*1.493,6.719+cos(a)*1.493,2.498,.109,i%3?.242:.451,.107,a)
 }
 minute.stone(blue,0,.571,0,.117,1.52,.105)
 minute.jewel(reef,0,1.186,0,.15,.231,.076)
 minute.disc(gold,0,0,.118,.177,.119)
 return (mesh,t)=>{mesh.position.set(0,6.719,2.729);mesh.rotation.z=-t*.291}
}

function observatory(m:Model,moon:Model):Update{
 const {stone,ring,plate,disc,lathe}=m
 lathe(blue,0,.53,0,[[2.781,0],[2.717,.337],[2.461,.485],[2.444,2.325],[2.736,2.5],[2.736,2.87],[0,2.912]],24)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  stone(0x655eae,2.464*sin(a),1.913,2.464*cos(a),.91,1.628,.097,0,0,a)
  stone(0x9acfff,2.541*sin(a),1.966,2.541*cos(a),.675,1.326,.111,0,0,a)
  for(const k of [-1,0,1])stone(blue,2.618*sin(a),1.964+k*.398,2.618*cos(a),.721,.058,.071,0,0,a)
 }
 for(const y of [1.007,2.847,3.271])ring(ivory,0,y,0,y>3?2.781:2.543,PI/2,.087)
 for(let i=0;i<12;i++)lathe(i%2?0x7563ad:0xa4a4e6,0,3.341,0,
  [[2.544,0],[2.422,.739],[1.987,1.298],[1.216,1.769],[.354,1.947],[0,1.99]],3,i*PI/6,PI/6)
 for(const s of sides){
  stone(blue,s*3.631,1.497,0,.163,1.948,.169)
  stone(ivory,s*3.631,2.593,0,2.298,1.916,.164)
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)stone(0x4e51ae,s*3.631+i*.44,2.594+j*.364,0,.398,.322,.228)
  m.star(lemon,3.259*s,4.747,0,.452,4)
 }
 ring(0xba98fe,0,8.437,0,3.93,0,.163)
 ring(0x977ad3,0,8.437,0,3.626)
 const crescent:XY[]=[]
 for(let j=0;j<=32;j++){
  const a=.929+j*(tau-1.858)/32
  crescent.push([3.251*cos(a),3.251*sin(a)])
 }
 for(let j=0;j<=26;j++){
  const a=-PI/2-PI*j/26
  crescent.push([1.959+2.591*cos(a),2.591*sin(a)])
 }
 plate(lemon,0,8.437,.113,.673,crescent,.288)
 for(let i=0;i<13;i++){
  const a=i*tau/13
  disc(i%2?snow:gold,-sin(a)*3.924,8.437+cos(a)*3.924,.179,.086,.088)
 }
 moon.orb(0xeb955f,3.924,0,0,.593)
 moon.ring(lemon,3.924,0,0,.857,1.161,.067)
 moon.star(snow,-1.71,0,.862,.63,4)
 moon.star(cyan,1.522,.259,.798,.342,4)
 return (mesh,t)=>{mesh.position.set(0,8.437,.657);mesh.rotation.z=t*.312}
}

const builders:Record<Island,(solid:Model,moving:Model)=>Update>={
 lava:phoenix,sky:harp,ice:frost,amazon:falls,deep:pearl,desert:sunGate,squirrel:clockTree,moon:observatory
}
export function skyline(parent:T.Group,id:Region,seed=0){
 if(id==='home')return (_t:number)=>{}
 const site=skylineSite(id,seed)
 const base=new T.Group()
 base.name=site.name
 base.position.set(site.x/span,site.y/rise,site.z/span)
 base.scale.set(1/span,1/rise,1/span)
 parent.add(base)
 const still=sculpture(),motion=sculpture()
 foundation(still,id,site.foundation)
 terrace(still,id,site,seed)
 const pose=builders[id](still,motion)
 still.finish(base,'architecture')
 const moving=motion.finish(base,'ornament',id==='lava'?0x994012:0x161524)
 let hour:T.Mesh|undefined
 if(id==='squirrel'){
  const hand=sculpture()
  hand.stone(oak,0,.413,0,.163,1.084,.123)
  hour=hand.finish(base,'hour-hand')
  hour.position.set(0,6.719,2.597)
 }
 function frame(t:number){
  pose(moving,t)
  if(hour)hour.rotation.z=-1.145-t*.291/12
 }
 frame(0)
 return frame
}
