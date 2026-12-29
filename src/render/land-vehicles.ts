import {type LandVariant,landVariants} from '../world/local-transport.ts'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {shape,group} from './toys.ts'
import {cut,type Outline} from './transport.ts'
import {sweep} from './sweep.ts'

type Kind='bike'|'motorbike'|'car'|'tank'
type Point=[number,number,number]
type Update=(time:number,travel:number,turn:number)=>void
const tyre=0x292735,steel=0xa6bfcc,cream=0xfff6d9,brass=0xffb42e,leather=0x8b4534
const berry=0xd44251,sea=0x127e9c,mint=0x44bfa1,sage=0x769b64,forest=0x3c6157
const pi=Math.PI,up=new T.Vector3(0,1,0),axle=new T.CylinderGeometry(1,1,1,24)
const rim=new T.TorusGeometry(1,.052,6,32),rubber=new T.TorusGeometry(1,.12,8,32)
const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.61})
const parts=new Map<string,T.BufferGeometry>()
const corner=new RoundedBoxGeometry(1,1,1,1,.081),flat=new T.BoxGeometry()
const bead=new T.SphereGeometry(1,12,8)
function box(p:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(p,Math.min(w,h,d)<.06?flat:corner,c,x,y,z,w,h,d)
}
// A fender is a thin shell bent over the tyre, open underneath, instead of
// a squashed ball sitting on top of the wheel.
export const fenderForm=sweep(Array.from({length:9},(_,i)=>{
 const a=-1.15+1.55*i/8
 return new T.Vector3(0,.41*Math.cos(a),.41*Math.sin(a))
}),u=>.025*Math.min(1,u*9,(1-u)*9)+.002,24,12,3.4)
// Full at the front and narrowing behind, like a fuel tank or a saddle.
export const teardropForm=new T.LatheGeometry([
 [0,-1],[.4,-.93],[.62,-.75],[.8,-.4],[.95,0],[1,.25],[.93,.55],[.7,.82],[.36,.97],[0,1]
].map(([r,y])=>new T.Vector2(r!,y!)),18).rotateX(pi/2)
const saddleForm=teardropForm.clone().rotateY(pi)
function oval(p:T.Group,c:number,x:number,y:number,z:number,w:number,h=w,d=w){
 return shape(p,bead,c,x,y,z,w,h,d)
}

// Bake each rigid assembly once, in its own local space. Paint and geometry
// are shared between drivers, but wheels, pedals and steering turn separately.
function solid(parent:T.Group,key:string,build:(p:T.Group)=>void){
 let geo=parts.get(key)
 if(!geo){
  const rig=new T.Group()
  build(rig);rig.updateMatrixWorld()
  const position:number[]=[],normal:number[]=[],color:number[]=[],indices:number[]=[]
  const v=new T.Vector3(),matrix=new T.Matrix3()
  rig.traverse(m=>{
   if(!(m instanceof T.Mesh))return
   const g=m.geometry,p=g.getAttribute('position'),n=g.getAttribute('normal')
   const c=(m.material as T.MeshStandardMaterial).color,base=position.length/3
   matrix.getNormalMatrix(m.matrixWorld)
   for(let j=0;j<p.count;j++){
    v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld).toArray(position,position.length)
    v.fromBufferAttribute(n,j).applyNormalMatrix(matrix).toArray(normal,normal.length)
    color.push(c.r,c.g,c.b)
   }
   for(let j=0;j<(g.index?.count??p.count);j++)indices.push(base+(g.index?g.index.getX(j):j))
  })
  geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.setIndex(indices)
  parts.set(key,geo)
 }
 const mesh=new T.Mesh(geo,finish)
 mesh.name=key;mesh.receiveShadow=mesh.castShadow=true
 parent.add(mesh)
 return mesh
}
function strut(p:T.Group,c:number,from:Point,to:Point,r:number){
 const a=new T.Vector3(...from),d=new T.Vector3(...to).sub(a)
 const mid=a.addScaledVector(d,.5)
 const rod=shape(p,axle,c,mid.x,mid.y,mid.z,r,d.length(),r)
 rod.quaternion.setFromUnitVectors(up,d.normalize())
}
function disk(p:T.Group,c:number,x:number,y:number,z:number,r:number,w:number){
 shape(p,axle,c,x,y,z,r,w,r).rotation.z=pi/2
}
function lamp(p:T.Group,x:number,y:number,z:number,r:number){
 for(const [h,c,k] of [[0,tyre,1],[.036,steel,.896],[.065,0xffe077,.761]] as const)
  shape(p,axle,c,x,y,z+h,r*k,.07,r*k).rotation.x=pi/2
 oval(p,cream,x,y,z+.097,r*.62,r*.62,r*.19)
}
function profile(p:T.Group,c:number,points:Outline,width:number,x=0){
 cut(p,c,points,width,.018,x).rotation.y=-pi/2
}
function rolling(root:T.Group,kind:Kind,x:number,r:number,z:number,front:boolean,updates:Update[],variant?:LandVariant){
 const fork=group(root,x,r,z),hub=group(fork)
 hub.name=front?'front-wheel':'back-wheel'
 solid(hub,(variant??kind)+'-wheel',p=>{
  if(kind==='bike'){
   for(const [g,c,k] of [[rubber,tyre,1/1.12],[rim,cream,.802]] as const)
    shape(p,g,c,0,0,0,r*k,r*k,r*k*(variant==='mountain-bike'?1.5:variant==='road-bike'?.72:1)).rotation.y=pi/2
   for(let j=0;j<12;j++){
    const a=j*pi/6
    strut(p,steel,[.036*(j%2?1:-1),0,0],[0,r*.81*Math.cos(a),r*.81*Math.sin(a)],.009)
   }
   disk(p,brass,0,0,0,.063,.159)
   box(p,brass,0,.254,0,.048,.09,.039)
  }else{
   const track=kind==='tank',w=track?.329:kind==='car'?.236:.192
   disk(p,tyre,0,0,0,r,w)
   disk(p,track?sage:steel,0,0,0,r*.72,w+.012)
   disk(p,track?forest:tyre,0,0,0,r*.54,w+.022)
   for(let j=0;j<5;j++){
    const a=j*pi*.4
    box(p,track?sage:cream,0,.36*r*Math.cos(a),.36*r*Math.sin(a),w+.032,r*.44,.049).rotation.x=a
   }
   disk(p,brass,0,0,0,r*.234,w+.049)
  }
 })
 updates.push((_,distance,turn)=>{
  hub.rotation.x+=distance*(kind==='tank'?1-Math.sign(x)*.23*turn:1)/r
  if(front&&kind!=='tank')fork.rotation.y=.26*turn
 })
 return fork
}
function twoWheels(root:T.Group,bike:boolean,seat:number,updates:Update[],variant?:LandVariant){
 const kind=bike?'bike':'motorbike',r=bike?.428:.37,key=variant??kind
 const c=variant==='road-bike'?0xebb85d:variant==='mountain-bike'?0x658c63:variant==='delivery-scooter'?0xeeac66:variant==='classic-moto'?0x9b6cb3:variant==='sport-moto'?0xd95f60:bike?mint:berry
 const rear=bike?-.638:-.762,front=bike?.894:.948
 rolling(root,kind,0,r,rear,false,updates,variant)
 const fork=rolling(root,kind,0,r,front,true,updates,variant)
 solid(fork,key+'-fork',p=>{
  for(const s of [-1,1]){
   const x=(bike?.094:.135)*s
   strut(p,steel,[x,0,0],[x,.607,-.206],.029)
   strut(p,c,[x,.045,-.015],[x,.315,-.107],bike?.038:.055)
  }
  if(!bike)shape(p,fenderForm,c,0,0,0)
 })
 solid(root,key+'-frame',p=>{
  const neck:Point=[0,seat+.163,.578],crank:Point=[0,seat-.354,.215]
  strut(p,steel,[0,r+.599,front-.21],neck,.061)
  strut(p,steel,neck,[0,seat+.326,.472],.042)
  for(const s of [-1,1]){
   const x=(bike?.093:.127)*s
   strut(p,c,[x,r,rear],[x,bike?crank[1]:seat-.503,.215],.041)
   strut(p,steel,[x,r,rear],[x,seat-.121,-.018],.034)
  }
  if(bike){
   strut(p,c,crank,[0,seat-.035,0],.049)
   strut(p,c,crank,neck,.053)
   strut(p,c,[0,.891,.049],[0,1.013,.673],.047)
   for(const v of [-1,1])strut(p,tyre,[.144,r+v*.05,rear],[.144,crank[1]+v*.107,.215],.011)
   disk(p,tyre,.144,r,rear,.055,.036)
   disk(p,steel,.144,crank[1],.215,.113,.045)
   disk(p,c,.144,crank[1],.215,.085,.049)
   // Road and trail variants retain exact native contact points. Different
   // wheel width, frame details and cargo are baked into their own geometry.
   if(variant==='road-bike'){strut(p,steel,[0,.85,.38],[0,1.12,.54],.021);box(p,c,0,1.01,-.22,.28,.08,.22)}
   else if(variant==='mountain-bike'){strut(p,tyre,[0,.78,.38],[0,1.12,.60],.071);box(p,c,0,.93,-.38,.26,.05,.28)}
   else{
   // Wicker basket with a raised rim and a support over the front wheel.
   strut(p,steel,[0,1.125,.623],[0,.932,.975],.024)
   for(let j=0;j<4;j++)box(p,j%2?0xd18a39:0xf4b85e,0,.96+j*.067,.98,.526+j*.025,.069,.334+j*.018)
   for(const x of [-.155,.055])oval(p,berry,x,1.212,.973,.111)
   oval(p,forest,-.063,1.324,.973,.099,.044,.038).rotation.z=.39
   }
  }else{
   profile(p,c,variant==='delivery-scooter'?[[-.86,.79],[-.42,.92],[-.17,.57],[.36,.53],[.49,1.12],[.68,1.02],[.48,.40],[-.30,.35]]:[[-.86,.79],[-.42,.95],[.29,.84],[.545,1.075],[.693,.979],[.429,.379],[-.21,.351],[-.301,.688]],.399)
   // Knee-hugging tank: full behind the headstock, tapering into the seat.
   if(variant!=='delivery-scooter')shape(p,teardropForm,c,0,.95,.35,.215,.17,.3)
   else {box(p,c,0,.81,.53,.47,.55,.19);box(p,tyre,0,.50,.18,.44,.07,.50)}
   for(const s of [-1,1]){
    disk(p,steel,s*.238,.595,.035,.168,.085)
    disk(p,tyre,s*.27,.595,.035,.124,.065)
    for(let j=0;j<4;j++)box(p,steel,s*.251,.64+j*.049,.234,.079,.024,.128)
    strut(p,steel,[.162*s,.394,-.741],[.162*s,.801,-.374],.072)
    strut(p,tyre,[.283*s,.35,-.963],[.283*s,.367,-.242],.089)
    strut(p,steel,[.283*s,.35,-.934],[.283*s,.362,-.828],.094)
    strut(p,steel,[.283*s,.366,-.257],[.265*s,.507,-.057],.052)
    box(p,steel,.42*s,seat-.274,.39,.322,.06,.417)
    box(p,tyre,.283*s,seat-.327,.327,.376,.076,.098)
   }
   lamp(p,0,1.089,.79,.176)
   shape(p,fenderForm,c,0,r,rear)
  }
  if(variant==='delivery-scooter'){
   // Cargo box behind the rider, supported by a rack within the stock bike footprint.
   for(const a of [-1,1])strut(p,steel,[a*.18,.49,-.72],[a*.18,.82,-.8],.033)
   box(p,leather,0,.82,-.79,.48,.06,.41);box(p,cream,0,1.01,-.79,.47,.35,.38);box(p,c,0,1.2,-.79,.49,.055,.4);box(p,brass,0,1.01,-.985,.09,.12,.024)
  }else if(variant==='sport-moto'){
   for(const a of [-1,1])shape(p,teardropForm,c,a*.26,.82,.47,.09,.17,.36)
   box(p,sea,0,1.17,.72,.32,.2,.045).rotation.x=-.32
  }
  // The saddle is wide where the rider sits and narrows towards the tank.
  shape(p,saddleForm,leather,0,seat-.132,bike?0:-.219,bike?.22:.235,.08,bike?.21:.47)
  oval(p,berry,0,bike?.781:.863,bike?-.482:-.933,.1,.068,.06)
  if(bike)strut(p,steel,[0,.78,-.482],[0,.916,0],.02)
 })
 const bars=group(root,0,seat+.326,.472)
 solid(bars,key+'-bars',p=>{
  strut(p,steel,[-.5,0,0],[.5,0,0],.036)
  for(const s of [-1,1]){
   disk(p,leather,.376*s,0,0,.056,.252)
   if(!bike){
    strut(p,steel,[.497*s,0,0],[.556*s,.202,.067],.017)
    oval(p,steel,.55*s,.238,.071,.095,.064,.041)
   }
  }
  if(bike)oval(p,brass,.215,.048,.04,.063)
 })
 updates.push((_,__,turn)=>bars.rotation.y=.26*turn)
}
function pedals(root:T.Group,seat:number,updates:Update[],phase:()=>number){
 const axis=group(root,0,seat-.354,.215)
 solid(axis,'cranks',p=>{
  disk(p,tyre,0,0,0,.031,.43)
  for(const s of [-1,1]){
   box(p,steel,s*.207,-s*.063,0,.036,.164,.042)
   disk(p,steel,s*.254,-s*.126,0,.027,.108)
  }
 })
 for(const s of [-1,1]){
  const pedal=group(axis,s*.32,-.126*s,0)
  pedal.name='pedal-'+s
  solid(pedal,'pedal-plate',p=>{
   box(p,tyre,0,-.028,0,.189,.056,.201)
   box(p,brass,0,-.03,0,.199,.028,.168)
  })
  updates.push(()=>{axis.rotation.x=phase();pedal.rotation.x=-phase()})
 }
}

function roadster(root:T.Group,seat:number,updates:Update[],variant?:LandVariant){
 const sport=variant==='sport-car',paint=sport?0xd97687:sea
 for(const s of [-1,1]){
  rolling(root,'car',s*.765,.319,-.753,false,updates)
  rolling(root,'car',s*.765,.319,1.017,true,updates)
 }
 solid(root,sport?'sport-roadster':'roadster',p=>{
  profile(p,paint,sport?[[-1.147,.72],[-1.161,.31],[-.882,.24],[1.286,.24],[1.543,.32],[1.463,.48],[.825,.74],[.677,.55],[-.419,.55],[-.514,.77]]:[[-1.147,.707],[-1.161,.438],[-.882,.262],[1.286,.262],[1.543,.441],[1.463,.71],[.825,.832],[.677,.55],[-.419,.55],[-.514,.796]],1.31)
  box(p,leather,0,.551,.198,1.26,.048,.922)
  box(p,leather,0,seat-.122,-.014,.939,.107,.61)
  box(p,leather,0,seat+.046,-.338,1,.493,.13).rotation.x=-.129
  for(let j=-3;j<=3;j++)box(p,0xbf6043,j*.126,.877,-.29,.109,.406,.068).rotation.x=-.129
  if(sport){
   // Open wedge cockpit: low angular nose, integrated blade lights and side intakes.
   // Stock seat, hand/steering contact, tire and arch centres stay untouched.
   box(p,paint,0,.595,1.084,1.23,.13,.82).rotation.x=.27
   box(p,tyre,0,.33,1.53,.92,.11,.09);box(p,tyre,0,.27,1.50,1.38,.045,.13)
   box(p,steel,0,.415,1.35,.085,.015,.11).rotation.x=.27
  }else{
   box(p,paint,0,.716,1.089,1.24,.193,.792).rotation.x=.128
   box(p,cream,0,.816,1.089,.356,.021,.795).rotation.x=.128
   box(p,paint,0,.829,1.089,.041,.013,.794).rotation.x=.128
   box(p,tyre,0,.529,1.508,.79,.194,.119)
   for(const y of [.479,.543,.607])box(p,steel,0,y,1.572,.755,.018,.028)
  }
  box(p,steel,0,.361,1.524,1.438,.087,.13)
  box(p,steel,0,.391,-1.178,1.433,.097,.102)
  if(sport){
   for(const s of [-1,1])box(p,tyre,s*.35,.83,-.92,.08,.19,.15)
   box(p,paint,0,.95,-.93,1.26,.075,.22)
   box(p,tyre,0,.43,-1.15,1.02,.15,.095)
  }else{
   // Tail rack, strapped picnic trunk and handle.
   box(p,steel,0,.834,-.805,1.193,.079,.46)
   box(p,0xd08038,0,.985,-.805,.941,.287,.414)
   box(p,leather,0,1.139,-.805,.272,.054,.119)
  }
  for(const s of [-1,1]){
   if(sport){
    const blade=box(p,cream,s*.49,.51,1.38,.35,.04,.20);blade.rotation.y=-s*.30;blade.rotation.x=.23
    box(p,0xe1595b,s*.47,.60,-1.17,.36,.055,.055)
    const vent=box(p,tyre,s*.78,.52,-.29,.035,.16,.37);vent.rotation.x=-.24
    box(p,tyre,s*.72,.34,.12,.16,.055,1.06)
   }else{
    box(p,leather,s*.303,.987,-.805,.063,.304,.43)
    box(p,brass,s*.303,.998,-1.031,.099,.08,.022)
    lamp(p,s*.54,.65,1.458,.135)
    oval(p,berry,s*.54,.649,-1.161,.099,.074,.047)
    box(p,cream,s*.71,.742,.125,.18,.064,1.061)
   }
   box(p,paint,s*.69,.55,.128,.18,.351,1.087)
   box(p,steel,s*.794,.653,-.114,.04,.048,.227)
   for(const [z,size] of [[-.762,.386],[1.042,.444]] as const){
    const arc=group(p,s*.746,.324,z)
    for(let j=-4;j<=4;j++){
     const a=j*.329
     box(arc,paint,0,size*Math.cos(a),size*Math.sin(a),.359,.108,.184).rotation.x=a
    }
   }
   strut(p,cream,[s*.602,.774,.763],[s*.596,1.202,.662],.037)
   strut(p,steel,[s*.664,.79,.703],[s*.873,1.018,.64],.024)
   oval(p,cream,s*.864,1.026,.64,.099,.08,.051)
  }
  box(p,cream,0,1.193,.658,1.245,.064,.066)
  strut(p,steel,[0,seat+.326,.472],[0,.778,.799],.055)
 })
 const glass=new T.Mesh(new T.BoxGeometry(1.17,.392,.032),
  new T.MeshStandardMaterial({color:0x9dedff,transparent:true,opacity:.29,depthWrite:false}))
 glass.position.set(0,.997,.711);glass.rotation.x=-.229
 root.add(glass)
 const steering=group(root,0,seat+.326,.472)
 solid(steering,'roadster-wheel',p=>{
  shape(p,rubber,leather,0,0,0,.37,.37,.37)
  for(const a of [pi,-pi/2,pi/2])
   strut(p,steel,[0,0,0],[.37*Math.sin(a),.37*Math.cos(a),0],.028)
  oval(p,brass,0,0,0,.091,.091,.06)
 })
 updates.push((_,__,turn)=>steering.rotation.z=-.36*turn)
}

const link=new T.BoxGeometry(.403,.064,.143)
const linkPaint=new T.MeshStandardMaterial({color:0x47464d,roughness:.79})
function tracks(root:T.Group,updates:Update[]){
 const r=.321,length=1.936,arc=pi*r,circuit=2*(length+arc),count=36
 const tracks=new T.InstancedMesh(link,linkPaint,count*2)
 tracks.name='treads'
 tracks.castShadow=tracks.receiveShadow=true
 tracks.instanceMatrix.setUsage(T.DynamicDrawUsage)
 root.add(tracks)
 const pose=new T.Matrix4()
 for(const side of [-1,1]){
  for(let j=-2;j<=2;j++){
   const hub=rolling(root,'tank',side*.783,.255,j*.484,j===2,updates)
   hub.position.y=.343
  }
  // Equal spacing on a stadium curve keeps both runs inextensible at any speed.
  let travel=0
  updates.push((_,distance,turn)=>{
   travel=(travel+distance*(1-side*.23*turn))%circuit
   for(let j=0;j<count;j++){
    const u=(circuit+travel+j*circuit/count)%circuit
    const sign=u<length+arc?1:-1,v=sign===1?u:u-length-arc
    const angle=Math.max(0,v-length)/r
    const y=.354+sign*r*Math.cos(angle)
    const z=sign*(Math.min(v,length)-length*.5+r*Math.sin(angle))
    pose.makeRotationX(angle).setPosition(side*.783,y,z)
    tracks.setMatrixAt((side===1?0:count)+j,pose)
   }
  })
 }
 updates.push(()=>tracks.instanceMatrix.needsUpdate=true)
}

function crawler(root:T.Group,seat:number,updates:Update[]){
 tracks(root,updates)
 solid(root,'crawler-hull',p=>{
  profile(p,forest,[[-1.193,.721],[-.991,.26],[1.018,.26],[1.27,.721]],1.37)
  profile(p,sage,[[-1.256,.721],[-1.152,.975],[.894,.975],[1.338,.735]],1.635)
  for(const s of [-1,1]){
  box(p,tyre,.782*s,.354,0,.31,.48,2.052)
   box(p,forest,.817*s,.763,0,.412,.088,2.574)
   for(let j=-3;j<=3;j++){
    box(p,mint,.839*s,.842,j*.312,.12,.124,.284)
    oval(p,cream,.903*s,.85,j*.312,.021)
   }
   lamp(p,.661*s,.859,1.134,.108)
   box(p,berry,.707*s,.849,-1.225,.18,.104,.068)
   strut(p,forest,[.444*s,seat-.04,.451],[.37*s,seat+.325,.472],.048)
   disk(p,tyre,.37*s,seat+.326,.472,.049,.179)
   box(p,brass,s*.513,1.271,.536,.126,.081,.13)
  }
  for(let j=-3;j<=3;j++)box(p,forest,.16*j,1.004,-.93,.098,.043,.227)
  shape(p,axle,forest,0,1.049,0,.731,.163,.736)
  profile(p,sage,[[-.641,1.14],[-.517,1.43],[.431,1.43],[.646,1.21],[.634,1.11]],1.18)
  shape(p,axle,forest,0,1.43,.012,.488,.054,.483)
  shape(p,axle,tyre,0,1.463,.012,.411,.034,.412)
  // Blunt, capped toy cannon with a sunflower painted on its muzzle.
  box(p,forest,0,1.243,.62,.5,.33,.36)
  for(const [a,b,c,r] of [[.65,1.172,sage,.149],[1.15,1.84,forest,.107],[1.8,1.987,brass,.144]] as const)
   strut(p,c,[0,1.227+.078*a,a],[0,1.227+.078*b,b],r)
  for(let j=0;j<5;j++)oval(p,cream,.075*Math.sin(j*1.257),1.385+.075*Math.cos(j*1.257),1.996,.028,.05,.01).rotation.z=-j*1.257
  oval(p,0xc56a31,0,1.385,2.002,.045,.045,.014)
 })
 const flag=group(root,-.604,.936,-.88)
 solid(flag,'crawler-pennant',p=>{
  strut(p,forest,[0,0,0],[0,1.204,0],.026)
  cut(p,brass,[[-.011,.878],[-.382,1.036],[-.011,1.18]],.04)
  oval(p,cream,0,1.217,0,.053)
 })
 updates.push((t,travel,turn)=>{
  flag.rotation.x=-.066+.049*Math.sin(6*t)*Math.min(1,Math.abs(travel)*8)
  flag.rotation.z=.07*turn
 })
}

export function landVehicle(kind:Kind,variant?:LandVariant){
 if(variant&&landVariants[variant]!==kind)variant=undefined
 const root=new T.Group(),updates:Update[]=[]
 root.name='land-'+(variant??kind)
 const seat={bike:1.06,motorbike:.98,car:.82,tank:1.34}[kind]
 let crank=0
 const phase=()=>crank
 if(kind==='tank')crawler(root,seat,updates)
 else if(kind==='car')roadster(root,seat,updates,variant)
 else{
  twoWheels(root,kind==='bike',seat,updates,variant)
  if(kind==='bike')pedals(root,seat,updates,phase)
 }
 function move(seconds:number,distanceThisFrame:number,steering:number){
  const turn=T.MathUtils.clamp(steering,-1,1)
  if(kind==='bike')crank=(crank+distanceThisFrame/(.428*1.8))%(2*pi)
  for(const step of updates)step(seconds,distanceThisFrame,turn)
 }
 move(0,0,0)
 return {root,seat,phase,move}
}
