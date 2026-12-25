import {BufferGeometry,CatmullRomCurve3,Color,CylinderGeometry,Float32BufferAttribute,InstancedMesh,MathUtils,Matrix4,MeshStandardMaterial,TubeGeometry,Vector3,type Group} from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {group,box,shape,batch} from './toys.ts'
import {forms} from './forms.ts'
import {carve} from './carvings.ts'
import {furrow} from './farm-surfaces.ts'

const leaf=0x48813b,tip=0x9cc849,stem=0x4e7631,amber=0xffb13c
const signs=[0xf26e29,0xf44336,0xffb13c,0xf3bf39]
const sides=[-1,1]

// Each pose is built once on first use, then toggled without rebuilding
// meshes as the garden grows, is harvested or is loaded again.
function foliage(p:Group,y:number,n:number,width:number,height:number,tilt:number){
 for(let i=0;i<n;i++){
  const node=group(p,0,y,0)
  node.rotation.y=i*2*Math.PI/n
  shape(node,forms.leaf,i%2?leaf:tip,0,0,0,width,height*(1-.1*(i%3)),width*.68).rotation.z=-tilt
 }
}
// Cross-sections run from root to crown. Lobes taper at the ends of the
// fruit, and the carrot spine curves away from its shoulder below ground.
function fruit(name:string,sections:[number,number,number?][],lobes:number,depth:number){
 const n=lobes*4,geometry=new BufferGeometry(),xyz:number[]=[],tints:number[]=[],triangles:number[]=[]
 for(const [i,ring] of sections.entries()){
  const [y,r,offset=0]=ring
  for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n,rib=Math.cos(a*lobes),d=r*(1+depth*rib)
   xyz.push(d*Math.cos(a)+offset,y,d*Math.sin(a))
   const stripe=.77+.26*i/(sections.length-1)+depth*rib
   tints.push(stripe,stripe*stripe,stripe*stripe)
   if(i){
    const l=(i-1)*n+j,k=(i-1)*n+(j+1)%n
    triangles.push(l,l+n,k,k,l+n,k+n)
   }
  }
 }
 const last=(sections.length-1)*n
 for(let i=1;i<n-1;i++)triangles.push(0,i,i+1,last,last+i+1,last+i)
 geometry.name='fruit-'+name
 geometry.setAttribute('position',new Float32BufferAttribute(xyz,3))
 geometry.setAttribute('color',new Float32BufferAttribute(tints,3))
 geometry.setIndex(triangles)
 geometry.computeVertexNormals()
 return geometry
}
// Each bent ear and its two rows of grains share one geometry. The stem
// stays rooted when the golden panicles lift during the harvest animation.
function panicle(){
 const arc=new CatmullRomCurve3([
  new Vector3(),new Vector3(.043,.153,0),new Vector3(.155,.225,.012),
  new Vector3(.291,.19,.021),new Vector3(.374,.057,.042)
 ])
 const branch=new TubeGeometry(arc,12,.012,5)
 branch.deleteAttribute('uv')
 branch.setAttribute('color',new Float32BufferAttribute(new Float32Array(branch.attributes.position!.count*3).fill(.7),3))
 const kernel=fruit('kernel',[[0,.004],[.038,.031],[.073,.024],[.108,.002]],2,.02)
 const parts:BufferGeometry[]=[branch]
 for(let i=0;i<11;i++){
  const t=.26+.07*i,p=arc.getPoint(t),side=i%2?1:-1
  const grain=kernel.clone().rotateX(side*.63).rotateZ(-1.35-t*1.61)
  parts.push(grain.translate(p.x,p.y,p.z))
 }
 const ear=mergeGeometries(parts)
 ear.name='fruit-rice'
 return ear
}
const straw=new CylinderGeometry(.015,.024,1,6)
const blade=fruit('blade',[[0,.009],[.2,.029,.015],[.45,.049,.072],[.69,.037,.184],[.79,.018,.299],[.806,.002,.38]],2,.02).scale(.7,1,1.26)
blade.name='rice-blade'
function rice(row:Group,seedling:boolean){
 for(let j=-1;j<=1;j++){
  const tuft=group(row,0,0,j*.53)
  tuft.rotation.y=j*2.1+row.position.x
  for(let i=0;i<7;i++){
   const h=(seedling?.47:1)*(.74+.16*(i%3))
   shape(tuft,blade,i%2?leaf:tip,0,0,0,h,h,h).rotation.y=i*2.4
  }
  if(seedling)continue
  for(const s of sides){
   const h=.853+s*.091+j*.056
   shape(tuft,straw,stem,s*.062,h*.5,0,1,h,1)
   shape(tuft,produce[3]!,amber,s*.062,h,0).rotation.y=s*1.41
  }
 }
}
const seed=fruit('seed',[[-.029,.003],[-.024,.035],[0,.046],[.024,.028],[.035,.004]],3,.045).scale(.75,1,1.42)
const produce=[
 fruit('carrot',[[-.22,.015,-.059],[-.07,.098,-.017],[.063,.151],[.076,.135],[.092,.157],
  [.163,.173],[.18,.16],[.193,.174],[.242,.138],[.268,.071],[.248,.025]],4,.036),
 fruit('tomato',[[-.134,.028],[-.144,.087],[-.112,.136],[-.043,.174],
  [.041,.18],[.113,.152],[.144,.082],[.117,.03]],5,.053),
 fruit('squash',[[.005,.098],[.025,.269],[.117,.337],[.281,.37],
  [.409,.351],[.526,.301],[.57,.187],[.497,.062]],9,.093),
 panicle()
]
const finish=new MeshStandardMaterial({roughness:.61,vertexColors:true})
const unripe=[0xffb13c,0x9cc849,0x48813b,0xa9c84b].map(c=>new Color(c))
const ripe=[0xff7322,0xf44229,0xff9622,0xffc13b].map(c=>new Color(c))

export function pickedProduce(parent:Group,crop:number){
 if(crop===3){
  for(const s of sides){
   shape(parent,straw,0xc99236,s*.034,-.03,0,1,.404,1)
   shape(parent,produce[3]!,amber,s*.034,.132,0,.67,.67,.67).rotation.y=s*1.13
  }
  box(parent,0xc45e38,0,-.091,0,.114,.075,.083)
 }else if(crop<3){
  const k=crop===2?.59:1
  shape(parent,produce[crop]!,signs[crop]!,0,crop===2?-.169:0,0,k,k,k)
  if(crop===2){
   box(parent,stem,.023,.18,0,.07,.124,.067).rotation.z=-.307
   carve('leaf',parent,tip,.096,.217,0,.099,.049,.025)
  }else if(crop===0)foliage(parent,.234,4,.32,.265,.41)
  else foliage(parent,.135,5,.155,.128,1.67)
 }else{
  const c=crop===4?0xe33232:crop===5?0xff991b:0xff948d
  if(crop===5)shape(parent,produce[1]!,c,0,0,0)
  else for(const side of sides)shape(parent,produce[1]!,c,side*.063,0,0,.72,1.17,.95).rotation.z=side*.13
  box(parent,0x744122,0,.169,0,.027,.111,.037).rotation.z=-.21
  carve('leaf',parent,leaf,.084,.197,0,.089,.045,.03)
 }
}

function carrots(row:Group){
 for(let j=0;j<3;j++){
  const plant=group(row,0,0,.521*(j-1))
  shape(plant,produce[0]!,amber,0,0,0)
  box(plant,stem,0,.286,0,.052,.139,.05)
  foliage(plant,.31,5,.545,.453,.37)
 }
}
function tomatoes(row:Group){
 box(row,0x935532,0,.621,-.129,.071,1.356,.069)
 box(row,stem,0,.543,0,.065,1.14,.061)
 for(let i=0;i<3;i++){
  const s=i%2?1:-1,h=.362+i*.275
  box(row,0xe7b170,0,h,-.068,.095,.043,.227)
  const branch=group(row,s*.119,h+.08,0)
  box(branch,stem,0,0,0,.341,.042,.042).rotation.z=s*.51
  shape(branch,forms.leaf,leaf,0,.017,0,.537,.391,.541).rotation.z=-s*.511
  const truss=group(branch,s*.093,-.073,.067)
  shape(truss,produce[1]!,tip,0,0,0)
  box(truss,stem,0,.132,-.025,.039,.042,.089)
  foliage(truss,.142,5,.174,.156,1.71)
 }
 foliage(row,1.036,4,.573,.338,.77)
}
function squash(row:Group){
 shape(row,produce[2]!,amber,0,0,.084)
 box(row,stem,.028,.571,.084,.106,.226,.117).rotation.z=-.307
 carve('leaf',row,tip,.154,.646,.083,.141,.087,.043)
 for(const s of sides){
  const vine=group(row,.084*s,0,.421*s)
  box(vine,stem,0,.039,0,.067,.072,.472)
  foliage(vine,.021,3,.746,.44,.803)
 }
}

function restPose(m:InstancedMesh){
 return Array.from({length:m.count},(_,i)=>{
  const matrix=new Matrix4()
  m.getMatrixAt(i,matrix)
  return matrix
 })
}

function plants(plot:Group,stage:number,crop:number){
 const g=group(plot)
 g.name='crop-'+crop+'-stage-'+stage
 const tag=group(g,.856,0,-.796)
 tag.name='crop-label'
 box(tag,0x8c5330,0,.288,0,.059,.647,.059)
 box(tag,0xffedc9,0,.541,0,.361,.279,.059)
 carve(crop===0?'beak':'chest',tag,signs[crop]!,0,.524,.047,.079,.078,.026)
 carve('leaf',tag,leaf,.035,.602,.051,.062,.038,.016)
 batch(tag)
 const shoots=group(g)
 shoots.name='shoots'
 for(const s of sides){
  const row=group(shoots,.414*s,0,0)
  if(crop===3&&stage>0)rice(row,stage===1)
  else if(stage<=1){
   for(let j=-1;j<=1;j++){
    const plant=group(row,0,0,j*.504)
    if(stage===0)shape(plant,seed,0xce9a58,0,.009,0).rotation.z=.23*j
    else {
     shape(plant,straw,stem,0,.082,0,1,.164,1)
     foliage(plant,.13,3,.36,.21,.83)
    }
   }
  }else if(crop===0)carrots(row)
  else if(crop===1)tomatoes(row)
  else squash(row)
 }
 batch(shoots)
 const meshes=shoots.children as InstancedMesh[]
 const leaves=meshes.filter(m=>m.geometry===forms.leaf||m.geometry===blade).map(m=>({m,base:restPose(m)}))
 const produceBatch=meshes.find(m=>m.geometry===produce[crop])
 const fruitBases=produceBatch?restPose(produceBatch):[]
 if(produceBatch){
  // Keep the produce independent so the picking arc never lifts soil,
  // trellises or the label. Instance colours belong to this plot only.
  g.add(produceBatch)
  produceBatch.name='produce'
  produceBatch.material=finish
 }
 const temp=new Matrix4(),rotation=new Matrix4(),color=new Color()
 let lastHeight=-1,lastPick=-1
 function update(t:number,age:number,pick:number){
  const growth=MathUtils.smoothstep(age,0,.74)
  const from=stage===3?.79:stage===2?.34:.13,to=stage===2?.79:1
  const height=MathUtils.lerp(from,to,growth)
  const yieldScale=1-MathUtils.smoothstep(pick,0,.86)
  shoots.scale.y=height*Math.max(.005,yieldScale)
  tag.scale.y=Math.max(.005,yieldScale)
  for(const {m,base} of leaves){
   for(let i=0;i<m.count;i++){
    const rest=base[i]!,e=rest.elements
    const phase=1.47*(plot.position.x+e[12])+.8*(plot.position.z+e[14])
    const tilt=.118*Math.sin(t*2.37-phase)+.057*Math.cos(4.01*t+phase+i)
    // Local leaf bases sit at zero. Post-multiplication keeps each base
    // attached to its own branch, even during an accelerated growth cycle.
    m.setMatrixAt(i,temp.multiplyMatrices(rest,rotation.makeRotationZ(tilt)))
   }
   m.instanceMatrix.needsUpdate=true
  }
  if(!produceBatch||height===lastHeight&&lastPick===pick)return
  lastHeight=height;lastPick=pick
  const lift=MathUtils.smoothstep(pick,0,1)
  color.copy(unripe[crop]!).lerp(ripe[crop]!,stage===3?growth:0)
  const size=height*(1-.95*lift)
  for(let i=0;i<fruitBases.length;i++){
   const m=fruitBases[i]!.elements
   if(crop===3)temp.multiplyMatrices(fruitBases[i]!,rotation.makeScale(size,size,size))
   else temp.makeScale(size,size,size)
   temp.setPosition(m[12]*(1-lift),height*m[13]*(1-lift)+.49*lift+.38*Math.sin(lift*Math.PI),
    m[14]*(1-lift)+.47*lift)
   produceBatch.setMatrixAt(i,temp)
   produceBatch.setColorAt(i,color)
  }
  produceBatch.instanceMatrix.needsUpdate=true
  produceBatch.instanceColor!.needsUpdate=true
  produceBatch.boundingSphere=null
 }
 return {g,update}
}

export function bed(root:Group,frame:Group,x:number,z:number,index:number,raised=true){
 if(raised){
 const fence=group(frame,x,0,z)
 box(fence,0x73422e,0,.049,0,2.136,.136,1.937)
 for(const s of sides){
  box(fence,0xa05c38,s*1.064,.108,0,.106,.242,2.051)
  box(fence,0xc58145,0,.108,s*.989,2.12,.243,.104)
  furrow(fence,0x995c39,s*.414,.122,0,.77,.118,1.742)
  for(const q of sides){
   box(fence,0xe6af67,s*1.043,.139,q*.964,.159,.307,.171)
   box(fence,0x735045,s*1.044,.293,q*.964,.061,.022,.055)
  }
 }
 for(let j=0;j<=index;j++)box(fence,0xffda8f,(j-index*.5)*.117,.126,1.047,.055,.093,.024)
 }
 const soil=group(root,x,.177,z)
 soil.name='plot-'+index
 const glint=carve('spark',soil,0xffe574,-.746,1.089,.389,.104,.163,.043)
 glint.visible=false
 type Pose=ReturnType<typeof plants>
 const cache=new Map<number,Pose>()
 let previous=-2,changed=-Infinity,pickAge=0
 let shown:Pose|undefined,picked:Pose|undefined
 return (stage:number,crop:number,t:number)=>{
  const key=stage<0?-1:crop*4+stage
  if(key!==previous){
   // The shared garden already delays a change until hand contact. Begin
   // here, without a second timer or a command to mutate either save.
   if(picked)picked.g.visible=false
   picked=key<0&&previous%4===3?shown:undefined
   if(picked)pickAge=t-changed
   if(shown&&!picked)shown.g.visible=false
   shown=undefined
   if(key>=0){
    shown=cache.get(key)??plants(soil,stage,crop)
    cache.set(key,shown)
    shown.g.visible=true
   }
   changed=previous===-2?-Infinity:t
   previous=key
  }
  const age=t-changed
  shown?.update(t,age,0)
  if(picked){
   const pick=age/.36
   if(pick>=1){picked.g.visible=false;picked=undefined}
   else picked.update(t,pickAge+age,pick)
  }
  glint.visible=stage===3
  if(glint.visible){
   glint.rotation.z=t*1.84+index
   glint.position.y=(crop===1||crop===3?1.28:.875)+.093*Math.sin(t*3+index)
  }
 }
}
