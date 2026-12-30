import { rings,bodyForm } from '../parts/specimen-body.ts'
import * as T from 'three'
import { lavaFishSpec } from '../../world/fishing/catalog/lava-fish.ts'
import { group } from '../pets/toys.ts'
import { livery,scales,relief } from '../fishing/catalog/fish-livery.ts'
import { fishParts } from '../fishing/catalog/fish-fins.ts'

const satin=new T.MeshStandardMaterial({roughness:.42,side:T.DoubleSide,vertexColors:true})
function portrait(name:string,color:number){
 const p=livery(name,color)
 const skin=bodyForm(p)
 const material=new T.MeshStandardMaterial({map:scales(p),normalMap:relief(p),normalScale:new T.Vector2(.85,.85),roughness:.36})
 const lava=lavaFishSpec(name);if(lava){material.emissive.setHex(lava.fin);material.emissiveMap=material.map;material.emissiveIntensity=.45}
 const points=skin.attributes.position!
 const at=(row:number,k:number)=>new T.Vector3().fromBufferAttribute(points,row*rings+k)
 const last=points.count/rings-1,origin=at(last,4).lerp(at(last,12),.5)
 const parts=fishParts(p,at,last)
 return {p,skin,material,last,origin,parts,mouth:at(0,8)}
}
// One immutable set of markings and appendages per catalogue entry across
// the rod, display tanks and preview. Only the active fish owns flex buffers.
type Portrait=ReturnType<typeof portrait>&{refs:number,key:string}
const cache=new Map<string,Portrait>()
const idleLimit=32
function evictIdle(){
 let idle=Array.from(cache.values()).filter(p=>!p.refs).length
 for(const [key,p] of cache){
  if(idle<=idleLimit)break
  if(p.refs)continue
  p.skin.dispose();p.material.map?.dispose();p.material.normalMap?.dispose();p.material.dispose()
  p.parts.face.dispose();p.parts.tail?.dispose();p.parts.wrist?.dispose();p.parts.crest?.geo.dispose()
  cache.delete(key);idle--
 }
}
function artwork(name:string,color:number){
 const key=name+':'+color
 let entry=cache.get(key)
 if(!entry)entry={...portrait(name,color),refs:0,key}
 // LRU: an active fish in another cage or study keeps its shared artwork.
 cache.delete(key);cache.set(key,entry);entry.refs++;evictIdle()
 return entry
}
function releaseArtwork(p:Portrait){p.refs=Math.max(0,p.refs-1);evictIdle()}

function dynamic(original:T.BufferGeometry){
 const geo=original.clone()
 for(const key of ['position','normal']){
  const a=geo.getAttribute(key)
  if(a instanceof T.BufferAttribute)a.setUsage(T.DynamicDrawUsage)
 }
 geo.boundingSphere=new T.Sphere(new T.Vector3(),1.1)
 return geo
}

function specimen(parent:T.Group,art:Portrait){
 const {p,parts,origin,last,material,mouth}=art,{kind,variation}=p
 const mesh=group(parent)
 mesh.name=p.name
 const skin=dynamic(art.skin),body=new T.Mesh(skin,material)
 body.name='specimen-skin'
 mesh.add(body)
 const face=new T.Mesh(parts.face,satin)
 face.name='specimen-head'
 mesh.add(face)
 const crest=parts.crest?dynamic(parts.crest.geo):null
 if(crest){
  const dorsal=new T.Mesh(crest,satin)
  dorsal.name='median-fins'
  mesh.add(dorsal)
 }
 const tail=group(mesh)
 tail.position.copy(origin)
 tail.name='caudal-fin'
 if(parts.tail)tail.add(new T.Mesh(parts.tail,satin))
 const fins:T.Mesh[]=[]
 if(parts.wrist)for(const root of parts.shoulders){
  const fin=new T.Mesh(parts.wrist,satin)
  fin.name='pectoral-fin'
  fin.position.copy(root)
  fins.push(fin);mesh.add(fin)
 }

 const points=art.skin.attributes.position!,pos=skin.attributes.position!
 const eel=kind==='eel',stiff=kind==='puffer'||kind==='angler'
 const ray=kind==='ray',flat=kind==='flat',horse=kind==='horse'
 const dart=/송사리|피라미|정어리|날치|빙어/.test(p.name)
 const glide=/잉어|왕연어|메기|실러캔스/.test(p.name)
 const rate=(horse?5.1:ray?6.4:eel?10.8:dart?19:glide?8:kind==='guppy'?16.8:stiff?15.3:12)*(.85+.3*variation)
 const phase=(p.code>>>16)*Math.PI*2/65536
 const amp=(eel?.128:ray?.052:horse?.034:stiff?.017:.062)*(.89+.22*variation)
 const pivot=horse?12:eel||ray?4:6
 const span=last-pivot
 // Bind the upper and lower web to the same bending centreline as the flank.
 const crestRows:number[]=[]
 if(crest){
  const {columns,geo}=parts.crest!
  const a=geo.attributes.position!
  for(let i=0;i<a.count;i++){
   const first=i<a.count/2?0:a.count/2
   const x=a.getX(first+i%columns)
   let j=0
   while(j<last-1&&points.getX((j+1)*rings)<x)j++
   crestRows.push(j+(x-points.getX(j*rings))/(points.getX((j+1)*rings)-points.getX(j*rings)))
  }
 }
 const wave=new Float32Array(last+1)
 function swim(t:number){
  const energy=.42+.58*Math.exp(-.88*t)
  const beat=phase+rate*t+(dart?1.36:glide?.27:.56)*Math.sin((3.2+variation)*t)
  for(let row=0;row<=last;row++){
   const u=Math.max(0,row-pivot)/span
   const dz=amp*energy*u*(eel?1:u)*Math.sin(beat-u*(eel?6.3:3.5))
   const flap=ray||flat?(ray?.165:.054)*energy*Math.sin(beat-row*.245):0
   wave[row]=dz
   for(let k=0;k<rings;k++){
    const i=row*rings+k
    const wing=flap&&row>2?flap*Math.min(1,(points.getY(i)/.48)**2):0
    pos.setZ(i,points.getZ(i)+dz+wing)
   }
  }
  if(crest){
   const from=parts.crest!.geo.attributes.position!,to=crest.attributes.position!
   for(let i=0;i<to.count;i++){
    const u=crestRows[i]!,row=Math.floor(u)
    const ring=flat&&i>=to.count/2?8:0
    const a=row*rings+ring,b=a+rings
    const z=flat?T.MathUtils.lerp(pos.getZ(a)-points.getZ(a),pos.getZ(b)-points.getZ(b),u-row):
     T.MathUtils.lerp(wave[row]!,wave[row+1]!,u-row)
    to.setZ(i,from.getZ(i)+z)
   }
   to.needsUpdate=true
   crest.computeVertexNormals()
  }
  const sweep=Math.atan2(wave[last-2]!-wave[last]!,Math.max(.038,origin.x-points.getX((last-2)*rings)))
  tail.position.z=origin.z+wave[last]!
  tail.rotation.set(0,sweep*.54+.39*energy*Math.sin(beat-4.4),.087*energy*Math.cos(beat-4.4))
  fins.forEach((fin,i)=>{
   const side=i===0?-1:1
   const cycle=beat*(stiff?1.55:.71)+side*.29
   fin.rotation.set(.16*Math.cos(cycle),-side*(.55+.31*Math.sin(cycle)),.14*Math.cos(cycle-.45))
  })
  pos.needsUpdate=true
  skin.computeVertexNormals()
  mesh.rotation.z=(horse?.108:.055)*energy*Math.sin(beat*.55)
 }
 function dispose(){
  mesh.removeFromParent()
  skin.dispose()
  crest?.dispose()
  releaseArtwork(art)
 }
 return {mesh,swim,mouth,dispose}
}

export function trophy(parent:T.Group){
 let active:ReturnType<typeof specimen>|undefined,previous='',dye=-1
 function show(name:string,color:number,t:number){
  if(!active||previous!==name||color!==dye){
   active?.dispose()
   active=specimen(parent,artwork(name,color))
   previous=name;dye=color
  }
  active.swim(t)
  return active.mouth.clone().applyQuaternion(active.mesh.quaternion)
 }
 show.dispose=()=>{active?.dispose();active=undefined}
 return show
}
