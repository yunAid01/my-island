import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {rise,span} from '../world/harbor.ts'
import {grillStatus,type Grill,type GrillPhase,type Skewer} from '../world/barbecue.ts'
import {grillFishModel} from './fish-grill.ts'
import {group,shape} from './toys.ts'
import {carve} from './carvings.ts'

type Point=[number,number,number]
const oak=0x8b4b32,cider=0xc57339,honey=0xe9a656,gold=0xffbd3f,brass=0xd6a05a,cream=0xfff0cf
const red=0xda373c,berry=0x9c2437,ink=0x27343b,iron=0x4a555e,steel=0xbac7ca,teal=0x128373
const soft=new RoundedBoxGeometry(1,1,1,1,.09),flat=new T.BoxGeometry()
const bulb=new T.DodecahedronGeometry(1),bolt=new T.CylinderGeometry(1,1,1,10)
const pi=Math.PI
function block(p:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(p,Math.min(w,h,d)<.065?flat:soft,c,x,y,z,w,h,d)
}
function curve(p:T.Group,c:number,r:number,points:Point[]){
 const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 shape(p,new T.TubeGeometry(path,points.length*3,r,6),c,0,0,0)
}

// Pack each rigid assembly once. The animated parts use independent paints.
function bake(p:T.Group,name:string,glow=false){
 p.updateMatrixWorld()
 const parts:T.BufferGeometry[]=[]
 p.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  const geo:T.BufferGeometry=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  geo.applyMatrix4(m.matrixWorld)
  const paint=new T.Color(m.material.color)
  const colors=new Float32Array(geo.getAttribute('position').count*3)
  for(let i=0;i<colors.length;i+=3)paint.toArray(colors,i)
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  geo.deleteAttribute('uv')
  parts.push(geo)
 })
 const material=glow?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):
  new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
 const mesh=new T.Mesh(mergeGeometries(parts),material)
 mesh.name='barbecue-'+name
 mesh.castShadow=mesh.receiveShadow=!glow
 return mesh
}

function lanterns(frame:T.Group,light:T.Group){
 for(let i=-4;i<=4;i++)
  block(frame,[0xbd713e,0xcf814b,0xd48a4c][(i+4)%3]!,0,0,.29*i,4.14-.07*Math.abs(i%2),.12,.282)
 for(const s of [-1,1]){
  const x=s*1.84,z=-1.085
  block(frame,oak,x,1.39,z,.165,2.69,.165)
  block(frame,cider,x,1.42,z+.074,.132,2.55,.035)
  block(frame,iron,x,.2,z,.26,.34,.26)
  for(const y of [.34,2.48,2.66])block(frame,honey,x,y,z,.24,.077,.24)
  block(frame,0xf7faff,x,2.748,z,.27,.126,.263)
  for(const y of [.23,2.57])shape(frame,bolt,gold,x,y,z+.135,.035,.028,.035).rotation.x=pi/2
  for(const k of [-1,1]){
   carve('leaf',frame,teal,x+.076*k,2.33,z+.14,.085,.159,.028).rotation.z=-k*.6
   block(frame,red,x+.064*k,2.13,z+.151,.069,.246,.027).rotation.z=k*.28
  }
  shape(frame,bulb,red,x,2.27,z+.209,.091,.091,.091)
 }
 const wire=(u:number):Point=>[u*1.84,2.18+.408*u*u,-1.037]
 curve(frame,ink,.018,[-1,-.5,0,.5,1].map(wire))
 for(let i=-4;i<=4;i++){
  const [x,y,z]=wire(i*.215)
  block(frame,ink,x,y-.055,z,.082,.118,.083)
  if(i===0){
   carve('spark',light,0xffdd72,x,y-.236,z,.145,.222,.05)
  }else{
   const color=[0xff9a72,0xffe092,0x8ff7d5][(i+4)%3]!
   shape(light,bulb,color,x,y-.184,z,.105,.129,.105)
   block(frame,gold,x,y-.305,z,.07,.046,.07)
  }
 }
}

function picnic(frame:T.Group){
 const p=group(frame,.908,0,.05)
 for(const s of [-1,1]){
  const x=.59*s
  block(p,oak,x,.345,0,.108,.11,1.9)
  for(const k of [-1,1]){
   block(p,cider,x,.461,k*.424,.139,.938,.123).rotation.x=-k*.59
   block(p,honey,x,.274,k*.804,.124,.443,.132)
   shape(p,bolt,iron,x+s*.078,.34,k*.517,.028,.025,.028).rotation.z=pi/2
   block(p,k>0?honey:cider,0,.519,s*(.793+k*.097),1.9,.113,.182)
  }
 }
 block(p,cider,0,.838,0,1.92,.126,1.019)
 // Gingham cloth wraps down both ends. Adjacent checks share a fold line.
 const hem=[[-1.035,.651],[-1.015,.777],[-.985,.891],[-.923,.922],
  ...Array.from({length:11},(_,i)=>[(i-5)*.154,.922]),[.923,.922],[.985,.891],[1.015,.777],[1.035,.651]] as [number,number][]
 for(let i=1;i<hem.length;i++){
  const [a,h]=hem[i-1]!,[b,k]=hem[i]!
  for(let j=-3;j<=3;j++){
   const tone=i%2?j%2?red:0xffaca1:j%2?0xffaca1:cream
   block(p,tone,(a+b)/2,(h+k)/2,j*.15,Math.hypot(b-a,k-h),.018,.15).rotation.z=Math.atan2(k-h,b-a)
  }
 }
 const enamel=new T.LatheGeometry([[0,0],[.134,0],[.178,.026],[.168,.039],[.123,.02],[0,.02]].map(([x,y])=>new T.Vector2(x,y)),16)
 for(const s of [-1,1]){
  const z=.258*s,x=.326*s
  shape(p,enamel,cream,x,.933,z)
  for(const k of [0,1])block(p,oak,x+.212+k*.042,.948,z,.021,.022,.287).rotation.y=.091*k
  const mug=group(p,x-.362*s,.93,z)
  shape(mug,bolt,s>0?teal:berry,0,.098,0,.09,.19,.09)
  shape(mug,bolt,cream,0,.189,0,.096,.024,.096)
  shape(mug,bolt,oak,0,.202,0,.077,.009,.077)
  curve(mug,cream,.019,[[-.075,.152,0],[-.147,.145,0],[-.147,.062,0],[-.073,.062,0]])
 }
 for(const k of [-1,1]){
  const x=k*.131
  block(p,k>0?gold:red,x,1.043,0,.133,.225,.133)
  shape(p,bolt,cream,x,1.172,0,.047,.064,.047)
 }
}

const pitX=-1.073,pitZ=.112
function hearth(frame:T.Group,coals:T.Group){
 const p=group(frame,pitX,0,pitZ)
 const heat=group(coals,pitX,0,pitZ)
 // Staggered masonry around a recessed firewood locker.
 block(p,iron,0,.118,0,1.832,.132,1.272)
 block(p,ink,0,.448,-.279,1.25,.577,.198)
 for(const s of [-1,1]){
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const stagger=i%2?.055:-.055
   block(p,[0xb34f39,0xdc764c,0xc16242][(i+j)%3]!,s*.653,.25+.153*i,(j-1)*.336+stagger,.307,.146,.329)
  }
  for(let i=0;i<4;i++){
   const log=group(p,s*(.139+.251*(i%2)),.298+Math.floor(i/2)*.221,.1)
   log.rotation.x=pi/2
   shape(log,bolt,oak,0,0,0,.124,.691,.124)
   shape(log,bolt,honey,0,.342,0,.093,.02,.093)
   shape(log,bolt,cider,0,.356,0,.05,.014,.05)
  }
 }
 block(p,iron,0,.812,0,1.718,.136,1.21)
 block(p,ink,0,.895,0,1.571,.127,1.059)
 for(const s of [-1,1]){
  block(p,berry,s*.75,1,0,.118,.235,1.085).rotation.z=-s*.19
  block(p,red,0,1,s*.506,1.547,.233,.08).rotation.x=s*.191
  block(p,steel,0,1.112,s*.495,1.648,.044,.075)
  for(const k of [-1,1])shape(p,bolt,steel,s*.667,.994,k*.555,.038,.025,.038).rotation.x=pi/2
 }
 carve('flame',p,gold,0,.996,.566,.095,.094,.021)
 for(const s of [-1,1])for(let i=0;i<3;i++)
  block(p,ink,s*(.232+i*.124),1,.563,.062,.124,.021).rotation.z=.3
 const hood=group(p,0,1.12,-.517)
 hood.rotation.x=-.282
 block(hood,berry,0,.246,-.066,1.59,.552,.163)
 block(hood,ink,0,.237,.016,1.44,.414,.039)
 block(hood,red,0,.498,-.033,1.611,.076,.188)
 curve(hood,ink,.034,[[-.354,.505,0],[-.3,.64,0],[.3,.64,0],[.354,.505,0]])
 block(hood,honey,0,.659,0,.541,.075,.074)
 for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
  const c=(i+j)%2?0xff7d2b:0xffcf62
  const x=i*.192,z=j*.177
  shape(p,bulb,iron,x,.964,z,.124,.091,.105)
  shape(heat,bulb,c,x,.977,z,.129,.094,.116)
 }
 for(let i=-7;i<=7;i++)block(p,steel,i*.097,1.108,0,.034,.044,1.011)
 // The front ledge mounts to the hearth rather than floating over the grating.
 const ledge=group(p,.03,0,.895)
 for(const side of [-1,1]){
  block(ledge,iron,side*.29,.862,-.137,.069,.132,.38)
  block(ledge,steel,side*.29,.937,-.02,.053,.09,.25)
 }
 block(ledge,oak,0,.988,0,.77,.065,.292)
 block(ledge,cream,0,1.021,0,.729,.028,.248)
 for(const side of [-1,1])block(ledge,brass,side*.362,1.047,0,.035,.052,.265)
 // Small sauce brush remains on the near edge, in reach of the cook.
 block(ledge,honey,.18,1.056,.075,.24,.035,.045)
 block(ledge,iron,.054,1.056,.075,.052,.033,.06)
 for(let i=-2;i<=2;i++)block(ledge,0xcd9c55,-.002,1.056,.075+i*.011,.089,.022,.009)
}

// Build each recipe around the bamboo axis. Three servings share one draw.
const curl=new T.TorusGeometry(.077,.043,7,12,1.48*pi)
const cap=new T.LatheGeometry([[0,0],[.096,0],[.107,.022],[.097,.055],[.068,.085],[.036,.099],[0,.103]]
 .map(([x,y])=>new T.Vector2(x,y)),12)
function servings(id:Skewer['id']){
 const sk=new T.Group()
 if(id==='fish'){grillFishModel(sk).scale.setScalar(1.65)}else{
 block(sk,honey,0,0,.087,.052,.044,1.19)
 block(sk,oak,0,0,.698,.093,.093,.279)
 for(let k=-2;k<=2;k++){
  const bite=group(sk,0,0,k*.17)
  if(k%2){
   block(bite,0x71c63d,0,0,0,.221,.168,.097).rotation.z=k*.156
  }else if(id==='mushroom'){
   shape(bite,bolt,cream,0,0,-.048,.055,.103,.055).rotation.x=pi/2
   shape(bite,cap,0xc47533,0,0,-.005).rotation.x=pi/2
   for(const sign of [-1,1])for(const i of [-1,1])
    block(bite,0x864129,i*.028,sign*.093,.023,.012,.009,.043).rotation.y=.19
   shape(bite,bolt,0xffd692,0,0,-.006,.094,.016,.094).rotation.x=pi/2
  }else if(id==='shrimp'){
   shape(bite,curl,0xff7541,0,0,0,1,.93,1.65).rotation.x=pi/2
   for(const a of [.74,1.57,2.4,3.22]){
    const stripe=group(bite,.077*Math.cos(a),0,.072*Math.sin(a))
    stripe.rotation.y=-a
    block(stripe,0xffcf99,0,0,0,.078,.145,.021)
   }
   for(const s of [-1,1])
    carve('leaf',bite,0xed4a2c,.113,0,.03*s,.058,.038,.04).rotation.y=-s*.48
  }else{
   block(bite,0xe56942,0,0,0,.245,.198,.214)
   for(let i=-1;i<=1;i++){
    block(bite,0xfdae72,.063*i,.1,.019*i,.012,.006,.079).rotation.y=.47
    block(bite,0x96341b,.06*i,-.099,0,.021,.008,.151).rotation.y=.2
   }
   block(bite,0xffb869,0,.066,0,.254,.029,.219)
  }
 }
 }
 const source=bake(sk,id==='meat'?'skewers':id)
 const mesh=new T.InstancedMesh(source.geometry,source.material,id==='fish'?1:3)
 mesh.name=source.name
 mesh.castShadow=mesh.receiveShadow=true
 mesh.position.set(pitX,1.236,pitZ+.05)
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,0,.14),1.05)
 return mesh
}


// The tip is the origin. Two steel arms taper towards a riveted spring grip.
// Bake the whole utensil once; its transform follows the existing flip cue.
function cookingTongs(){
 const model=new T.Group()
 for(const sign of [-1,1]){
  const arm=block(model,steel,sign*.05,0,.3,.024,.024,.41)
  arm.rotation.y=-sign*.10
  block(model,0x95a7ae,sign*.073,.002,.072,.042,.029,.14).rotation.y=-sign*.18
  for(let i=0;i<3;i++)block(model,iron,sign*.05,.002,.026+i*.038,.027,.019,.021)
  block(model,honey,sign*.028,.004,.438,.042,.041,.19)
 }
 const hinge=shape(model,bolt,brass,0,.006,.53,.044,.024,.044)
 hinge.rotation.x=.08
 const tool=bake(model,'tongs')
 if(tool.material instanceof T.MeshStandardMaterial){tool.material.roughness=.53;tool.material.metalness=.13}
 return tool
}
export function barbecuePark(home:T.Object3D,x:number,z:number){
 const root=group(home,x/span,0,z/span)
 root.scale.set(1/span,1/rise,1/span)
 root.name='barbecue-park'
 const frame=new T.Group(),light=new T.Group(),coals=new T.Group()
 lanterns(frame,light)
 picnic(frame)
 hearth(frame,coals)
 const food={fish:servings('fish'),meat:servings('meat'),shrimp:servings('shrimp'),mushroom:servings('mushroom')}
 const trays=Object.values(food)
 const heat=bake(coals,'coals',true),bulbs=bake(light,'lamps',true)
 const tongs=cookingTongs()
 const toolRest=new T.Vector3(pitX-.29,1.062,pitZ+.879)
 root.add(bake(frame,'deck'),bulbs,heat,...trays,tongs)
 const trail=new T.CatmullRomCurve3([
  new T.Vector3(0,0,0),new T.Vector3(-.083,.21,.051),new T.Vector3(.06,.47,0),
  new T.Vector3(.19,.675,-.037),new T.Vector3(.116,.89,0)
 ])
 const smoke=new T.InstancedMesh(new T.TubeGeometry(trail,16,.047,6),new T.MeshBasicMaterial({
  color:0xfff1df,transparent:true,opacity:.26,depthWrite:false
 }),3)
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffc040,toneMapped:false}),9)
 smoke.name='barbecue-smoke'
 sparks.name='barbecue-sparks'
 for(const m of [smoke,sparks]){
  m.position.set(pitX,1.207,pitZ)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.boundingSphere=new T.Sphere(new T.Vector3(0,.49,0),1.072)
  root.add(m)
 }
 const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const pose=new T.Object3D()
 let flipAt:number|undefined
 const white=new T.Color(0xffffff),golden=new T.Color(0xffae66),toasted=new T.Color(0xb05e42)
 // Clip the cooking view above the actual control strip instead of moving
 // any scenery, so it remains the same island in both portrait and landscape.
 const lens=new T.PerspectiveCamera(41,1,.06,180)
 const focus=new T.Vector3(x+pitX,1.263,z+pitZ+.082)
 const angle=new T.Vector3(-.196,.811,.571).normalize()
 function closeup(width:number,height:number,bottom:number){
  const clear=Math.max(.35,1-bottom/height)
  const h=Math.max(2.35*height/width,2.42/clear)
  lens.position.copy(focus).addScaledVector(angle,h/(2*Math.tan(lens.fov*pi/360)))
  lens.lookAt(focus)
  lens.setViewOffset(width,height,0,height*(1-clear)/2,width,height)
  return lens
 }
 function tick(seconds:number,phase:GrillPhase,grill:Grill|null=null,now=performance.now()/1000){
  const t=still?0:seconds
  bulbs.material.color.setScalar(1+.105*Math.sin(2*t))
  const skewers=food[grill?.skewer.id??'meat']
  heat.visible=smoke.visible=phase!=='idle'
  for(const tray of trays)tray.visible=heat.visible&&tray===skewers
  sparks.visible=phase==='grilling'||phase==='ready'
  if(!grill?.flipped||phase==='idle')flipAt=undefined
  else flipAt??=t
  const turn=flipAt===undefined?0:still?1:Math.min(1,Math.max(0,(t-flipAt)/.36))
  // Only the visible flip cue moves the tool; no timer, save, or consumption rule.
  const reach=phase==='grilling'&&turn>0&&turn<1?Math.sin(pi*turn)**.72:0
  tongs.position.set(toolRest.x+(pitX-toolRest.x)*reach,
   toolRest.y+(1.31+.113*Math.sin(pi*turn)-toolRest.y)*reach,
   toolRest.z+(pitZ+.18-toolRest.z)*reach)
  tongs.rotation.set(-.15*reach,pi/2*(1-reach),-.09*reach)
  if(phase==='idle')return
  for(let i=0;i<skewers.count;i++){
   const offset=skewers.count===1?0:i-1
   pose.position.set(offset*.401,.113*Math.sin(pi*turn),0)
   pose.scale.setScalar(1)
   pose.rotation.set(0,.068*offset,turn*pi)
   pose.updateMatrix()
   skewers.setMatrixAt(i,pose.matrix)
  }
  skewers.instanceMatrix.needsUpdate=true
  const charred=phase==='burnt'
  const progress=grillStatus(grill,now).progress
  const sear=phase==='ready'?1:grill?Math.min(1,progress/.65):0
  const roast=(phase==='ready'||grill?.flipped) ? .52+.48*sear:.52*sear
  const paint=skewers.material
  if(charred)paint.color.setHex(0x433538)
  else{
   paint.color.lerpColors(white,golden,roast)
   if(grill&&progress>.78)paint.color.lerp(toasted,(progress-.78)*3.7)
  }
  if(paint instanceof T.MeshStandardMaterial){
   paint.emissive.setHex(0xff5e19)
   paint.emissiveIntensity=charred?0:.07+.022*Math.sin(t*7)
   paint.roughness=.76-.39*roast
  }
  smoke.material.color.setHex(charred?0x66555c:0xfff1df)
  heat.material.color.setScalar(charred?.32:.932+.129*Math.sin(t*8)+.056*Math.cos(t*17))
  for(let i=0;i<3;i++){
   const a=t*2+i*4
   pose.position.set((i-1)*.396+.052*Math.sin(a),.065+.071*Math.sin(a),.057*Math.cos(a))
   pose.rotation.set(0,.54*Math.sin(a),.14*Math.cos(a))
   const width=charred?1.99:.76
   pose.scale.set(width,.815+.121*Math.cos(a),width)
   pose.updateMatrix()
   smoke.setMatrixAt(i,pose.matrix)
  }
  smoke.instanceMatrix.needsUpdate=true
  if(!sparks.visible)return
  for(let i=0;i<sparks.count;i++){
   const f=(t*.91+i*.618)%1,r=.026*Math.sin(pi*f)
   pose.position.set(.609*Math.sin(i*3.67)+.128*f,f*.79,.34*Math.cos(i*2.39))
   pose.scale.set(r,1.87*r,r)
   pose.updateMatrix()
   sparks.setMatrixAt(i,pose.matrix)
  }
  sparks.instanceMatrix.needsUpdate=true
 }
 tick(0,'idle')
 function draw(width:number,height:number,bottom:number,cast:T.Object3D[],render:(lens:T.Camera)=>void){
  const visible=cast.filter(o=>o.visible)
  for(const o of visible)o.visible=false
  try{render(closeup(width,height,bottom))}
  finally{for(const o of visible)o.visible=true}
 }
 return {tick,frame:closeup,draw}
}
