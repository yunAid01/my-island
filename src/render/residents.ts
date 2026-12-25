import * as T from 'three'
import {neighbors} from './resident-meshes.ts'
import {carve} from './carvings.ts'
import {group,box,batch} from './toys.ts'
import {folkAct,type Act} from './folk-acts.ts'
import {villagerMotion} from '../world/villager-motion.ts'
import type {Region} from '../world/terrain.ts'

const regions=['home','lava','sky','ice','amazon','deep','desert','squirrel','moon']
const cache=new Map<string,Map<string,T.BufferGeometry>>()
const yarn=new T.MeshStandardMaterial({roughness:.88,vertexColors:true})

// Mirror the part order in tools/resident-studio.py. Reindeer have an
// extra tine on each antler. Only certain species end with a brush tail.
function decode(species:string,palette:readonly string[],blob:string){
 const previous=cache.get(species)
 if(previous)return previous
 const binary=atob(blob),paints=palette.map(c=>new T.Color('#'+c))
 const read=()=>binary.charCodeAt(cursor++)
 const names=['skull','costume']
 for(const side of ['r','l']){
  names.push('shoe-'+side,'sleeve-'+side,'ear-'+side)
  if(species==='reindeer')names.push('tine-'+side)
  names.push('eye-'+side)
 }
 names.push('muzzle','brush')
 const meshes=new Map<string,T.BufferGeometry>()
 let cursor=0
 for(const name of names){
  if(cursor===binary.length&&name==='brush')break
  const points:number[]=[],colors:number[]=[],faces:number[]=[]
  const n=read(),rows=read(),color=paints[read()]!
  const start=0,end=start+n*(rows-1)
  for(let j=0;j<rows;j++)for(let k=0;k<n;k++){
   points.push(read()/68-1.7,read()/68,read()/68-1.7)
   colors.push(color.r,color.g,color.b)
   if(j===rows-1)continue
   const a=start+j*n+k,b=start+j*n+(k+1)%n
   faces.push(a,a+n,b,b,a+n,b+n)
  }
  for(let k=1;k<n-1;k++)faces.push(start,start+k,start+k+1,end,end+k+1,end+k)

  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(faces)
  g.computeVertexNormals()
  meshes.set(name,g)
 }
 if(cursor!==binary.length)throw Error('Invalid resident mesh '+species)
 cache.set(species,meshes)
 return meshes
}

function joint(parent:T.Group,x:number,y:number,z:number,name:string){
 const pivot=group(parent,x,y,z)
 pivot.name=name
 return {pivot,frame:group(pivot,-x,-y,-z)}
}

type Floor=(x:number,z:number)=>number|null
export function resident(model:T.Group,id:Region,index:number){
 const order=regions.indexOf(id)*4+index
 const [species,job,palette,w,h,b,l,data]=neighbors[order]!
 model.name=species
 model.userData.job=job
 const meshes=decode(species,palette,data)
 function part(parent:T.Group,name:string){
  // The island disposer releases instances but leaves the shared studio geometry intact.
  const m=new T.InstancedMesh(meshes.get(name)!,yarn,1)
  m.name=name
  m.castShadow=m.receiveShadow=true
  parent.add(m)
  return m
 }
 const cream=0xfff2d8,brass=0xfab73c,ink=0x392633
 const width=w/100,apron=width*.79,level=h*.0062
 const lunar=species.startsWith('moon-')||['star','orbit','lunar','telescope'].includes(job)
 const body=group(model),uniform=group(body)
 part(body,'costume')
 const neck=joint(body,0,h*.0095,0,'neck'),head=neck.frame
 part(head,'skull')
 const eyes=joint(head,0,(h+l*.52)/100,b*.0082,'eyelids')
 const cheeks=group(head),glints=group(eyes.frame)
 const muzzle=group(head),nose=group(muzzle)
 part(muzzle,'muzzle')
 const brush=meshes.has('brush')?joint(body,.12,.28,-.09,'tail-base'):null
 if(brush)part(brush.frame,'brush')
 const sides=[-1,1].map(side=>{
  const key=side<0?'r':'l'
  const sleeve=joint(body,side*width*.74,h*.0086,0,side<0?'wave-arm':'free-arm')
  const ear=joint(head,side*b*.0061,(h+l*.76)/100,0,'ear-base-'+key)
  part(ear.frame,'ear-'+key)
  if(meshes.has('tine-'+key))part(ear.frame,'tine-'+key)
  part(sleeve.frame,'sleeve-'+key)
  part(eyes.frame,'eye-'+key)
  carve('spark',glints,cream,side*b*.0035-.011,(h+l*.52)/100+.023,b*.0082+.058,.021)
  carve('streak',cheeks,0xf6827a,side*b*.0051,(h+l*.41)/100,b*.0082-.032,.074,.032,.035).rotation.y=side*.47
  return {ear:ear.pivot,sleeve:sleeve.pivot,shoe:part(model,'shoe-'+key),side}
 })
 if(palette[2]!=='ffb634'){
  const snout=species==='tapir'||species==='seahorse'?.38:.22
  carve('beak',nose,ink,0,(h+l*.31)/100+.02,b*.0082+snout,.069,.05,.04)
 }
 if(lunar){
  box(uniform,cream,0,level,-apron,.65,.68,.33)
  box(uniform,cream,0,level,apron,.45,.32,.12)
  box(uniform,0x466495,0,level,apron+.066,.36,.245,.04)
  carve('spark',uniform,brass,0,level,apron+.099,.093)
  box(uniform,cream,.29,h*.01,-apron,.04,.56,.04)
  carve('spark',uniform,0x82ecff,.29,h*.01+.28,-apron,.079)
 }else if(['florist','botanist','healer','coral','kelp','weaver','tea'].includes(job)){
  for(const side of [-1,1])carve('leaf',uniform,0x357957,side*.09,level,apron,.103,.155,.056).rotation.z=-side*.76
  carve('spark',uniform,brass,0,level+.09,apron+.052,.125)
 }else if(['pilot','diver','miner','smith','fisher','sailor','guard','forge'].includes(job)){
  box(uniform,ink,0,level,apron,.47,.103,.071)
  for(const s of [-1,1]){
   box(uniform,brass,s*.132,level,apron+.04,.22,.194,.082)
   box(uniform,0x305171,s*.132,level,apron+.089,.152,.119,.036)
  }
 }else{
  box(uniform,0x6e4836,0,level,apron-.02,.089,.61,.053).rotation.z=-.72
  box(uniform,0xc87a42,.16,level-.105,apron,.34,.244,.145)
  box(uniform,cream,.16,level-.06,apron+.073,.35,.124,.038)
  carve('pin',uniform,brass,.16,level-.111,apron+.103,.041)
 }
 batch(cheeks);batch(nose);batch(glints);batch(uniform)
 const seed=(order+1)*.717
 const motion=villagerMotion(width*.47,.165+.055*width,seed)
 const acts=folkAct(seed);let low=0,last=-1
 const flop=['collie','tapir','camel','marmot','crater-bunny'].includes(species)
 const stiff=['reindeer','ibex'].includes(species)
 const feather=palette[2]==='ffb634'
 return (t:number,x:number,z:number,yaw:number,speed:number,near:boolean,look=0,floor?:Floor,y=0,act?:Act)=>{
  const seated=act==='sit'||act==='nap'||act==='gaze',dt=last<0?1:Math.max(0,t-last)
  last=t;low+=(Number(seated)-low)*(1-Math.exp(-dt*6))
  const pose=motion(t,x,z,yaw,speed,near,near&&Math.sin(t*2.5+seed)>.12)
  const {stride,weight,shift,drop,blink,glance,nod,wave,lag,aware,voice,idle}=pose
  body.position.set(shift,-drop-.2*low,0)
  body.rotation.y=-.099*stride+.027*idle
  body.rotation.z=.041*weight
  neck.pivot.rotation.set(.02*idle+(feather?.19:.12)*nod,.22*glance+.07*stride+look*aware,
   -.054*weight+.065*aware*Math.sin(seed))
  eyes.pivot.scale.y=1-.91*(act==='nap'?1:blink)
  eyes.pivot.position.x=.012*glance
  muzzle.position.y=-Math.max(voice,act==='talk'?.5+.5*Math.sin(t*13+seed):0)*(feather?.039:.023)
  muzzle.position.z=.009*idle
  if(brush)brush.pivot.rotation.set(-.14*weight,.21*Math.sin(t*3+seed)+.28*lag+.31*wave,0)
  const s=Math.sin(yaw),c=Math.cos(yaw)
  for(let i=0;i<sides.length;i++){
   const {shoe,sleeve,ear,side}=sides[i]!,foot=pose.feet[i]!
   const sole=floor?.(x+c*foot.x+s*foot.z,z-s*foot.x+c*foot.z)??y
   const h0=T.MathUtils.clamp(sole-y,-.105,.105)
   const center=side*width*.47
   shoe.position.set(foot.x-center*Math.cos(foot.turn),foot.lift+h0+.06*low,foot.z+center*Math.sin(foot.turn)+.24*low)
   shoe.rotation.y=foot.turn;shoe.rotation.x=-.6*low
   sleeve.rotation.x=-side*.32*stride+.045*idle
   sleeve.rotation.z=side<0?-1.54*wave:.056*weight+.08*aware
   const flick=Math.max(0,Math.sin(3.9*t+side+seed))**14
   ear.rotation.x=stiff?0:lag*(flop?.28:.094)
   ear.rotation.z=stiff?0:side*(.115*flick-.082*nod)+lag*(flop?.16:.067)
  }
  acts(act,t,{body,head:neck.pivot,right:sides[0]!.sleeve,left:sides[1]!.sleeve})
 }
}
