import * as T from 'three'
import {neighbors} from './resident-meshes.ts'
import {carve} from './carvings.ts'
import {box} from './toys.ts'
import type {Region} from '../world/terrain.ts'

const regions=['home','lava','sky','ice','amazon','deep','desert','squirrel','moon']
const cache=new Map<string,T.BufferGeometry[]>()
const yarn=new T.MeshStandardMaterial({roughness:.88,vertexColors:true})

// Ring topology is shared by the studio exports. Decode once per species,
// merging the jacket, shoes and surface markings into one draw call.
function decode(species:string,palette:readonly string[],blob:string){
 const previous=cache.get(species)
 if(previous)return previous
 const binary=atob(blob),paints=palette.map(c=>new T.Color('#'+c))
 let cursor=0
 const read=()=>binary.charCodeAt(cursor++)
 const meshes=[true,false].map(skull=>{
  const points:number[]=[],colors:number[]=[],faces:number[]=[]
  do{
   const n=read(),rows=read(),color=paints[read()]!
   const start=points.length/3,end=start+n*(rows-1)
   for(let j=0;j<rows;j++)for(let k=0;k<n;k++){
    points.push(read()/68-1.7,read()/68,read()/68-1.7)
    colors.push(color.r,color.g,color.b)
    if(j===rows-1)continue
    const a=start+j*n+k,b=start+j*n+(k+1)%n
    faces.push(a,a+n,b,b,a+n,b+n)
   }
   for(let k=1;k<n-1;k++)faces.push(start,start+k,start+k+1,end,end+k+1,end+k)
  }while(!skull&&cursor<binary.length)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
 })
 cache.set(species,meshes)
 return meshes
}

export function resident(model:T.Group,id:Region,index:number){
 const [species,job,palette,w,h,b,l,data]=neighbors[regions.indexOf(id)*4+index]!
 model.name=species
 model.userData.job=job
 decode(species,palette,data).forEach((g,i)=>{
  const m=new T.Mesh(g,yarn)
  m.name=i?'costume':'skull'
  m.castShadow=m.receiveShadow=true
  model.add(m)
 })
 const cream=0xfff2d8,brass=0xfab73c,ink=0x392633
 const width=w/100,apron=width*.79,level=h*.0062
 const lunar=species.startsWith('moon-')||['star','orbit','lunar','telescope'].includes(job)
 for(const side of [-1,1]){
  carve('spark',model,cream,side*b*.0035-.011,(h+l*.52)/100+.023,b*.0082+.058,.021)
  carve('streak',model,0xf6827a,side*b*.0051,(h+l*.41)/100,b*.0082-.032,.074,.032,.035).rotation.y=side*.47
 }
 if(palette[2]!=='ffb634'){
  const snout=species==='tapir'||species==='seahorse'?.38:.22
  carve('beak',model,ink,0,(h+l*.31)/100+.02,b*.0082+snout,.069,.05,.04)
 }
 if(lunar){
  box(model,cream,0,level,-apron,.65,.68,.33)
  box(model,cream,0,level,apron,.45,.32,.12)
  box(model,0x466495,0,level,apron+.066,.36,.245,.04)
  carve('spark',model,brass,0,level,apron+.099,.093)
  box(model,cream,.29,h*.01,-apron,.04,.56,.04)
  carve('spark',model,0x82ecff,.29,h*.01+.28,-apron,.079)
 }else if(['florist','botanist','healer','coral','kelp','weaver','tea'].includes(job)){
  for(const side of [-1,1])carve('leaf',model,0x357957,side*.09,level,apron,.103,.155,.056).rotation.z=-side*.76
  carve('spark',model,brass,0,level+.09,apron+.052,.125)
 }else if(['pilot','diver','miner','smith','fisher','sailor','guard','forge'].includes(job)){
  box(model,ink,0,level,apron,.47,.103,.071)
  for(const s of [-1,1]){
   box(model,brass,s*.132,level,apron+.04,.22,.194,.082)
   box(model,0x305171,s*.132,level,apron+.089,.152,.119,.036)
  }
 }else{
  box(model,0x6e4836,0,level,apron-.02,.089,.61,.053).rotation.z=-.72
  box(model,0xc87a42,.16,level-.105,apron,.34,.244,.145)
  box(model,cream,.16,level-.06,apron+.073,.35,.124,.038)
  carve('pin',model,brass,.16,level-.111,apron+.103,.041)
 }
}
