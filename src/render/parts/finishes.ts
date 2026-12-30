import * as T from 'three'
import {petForms} from '../pets/pet-forms.ts'
import {textured} from './material-grain.ts'

const roughness={knit:.91,denim:.84,leather:.52,hair:.55,fur:.93,feather:.66,glaze:.36,coal:.82,flame:.67}
type Finish=keyof typeof roughness

// One mip chain for every dye and both sides of the shirt. The diamond
// band, two rows of running stitch and ribbing are baked only once.
let wool:T.DataTexture|undefined
function knit(){
 if(wool)return wool
 const size=128,pixels=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x%16,v=y%16,i=(y*size+x)*4
  const thread=(x+y*.5)%4<2?0:9
  const trim=y<13||y>115
  const stitch=(y===16||y===17||y===111||y===112)&&u<10
  const diamond=y>=32&&y<48&&Math.abs(Math.abs(u-8)+Math.abs(v-8)-5)<1.5
  const band=y>=28&&y<52
  const tone=stitch?60:diamond?0:trim?32+6*(x%4):band?67:thread
  pixels.set([255-tone,255-Math.round(.81*tone),255-Math.round(.42*tone),255],i)
 }
 wool=new T.DataTexture(pixels,size,size,T.RGBAFormat)
 wool.name='Island knit'
 wool.colorSpace=T.SRGBColorSpace
 wool.generateMipmaps=true
 wool.minFilter=T.LinearMipmapLinearFilter
 wool.magFilter=T.LinearFilter
 wool.needsUpdate=true
 return wool
}

// Three bytes per vertex. Work in object space so the nap turns with a
// joint, and the same colours survive both GPU instancing and GLB export.
// Pass only private geometries here. Shared source meshes use finishMesh.
export function tintGeometry(g:T.BufferGeometry,finish:Finish){
 const p=g.getAttribute('position')
 const tint=new T.Uint8BufferAttribute(new Uint8Array(p.count*3),3,true)
 g.computeBoundingBox()
 const {min,max}=g.boundingBox!
 for(let i=0;i<p.count;i++){
  const x=2*(p.getX(i)-min.x)/(max.x-min.x||1)-1
  const y=(p.getY(i)-min.y)/(max.y-min.y||1)
  const z=(p.getZ(i)-min.z)/(max.z-min.z||1)
  const side=x*x,under=(1-y)**2
  let shade=.45*under+.13*side+.08*(1-z)
  if(finish==='knit'||finish==='denim')shade+=.31*y**6+.06*Math.cos(x*14)*under
  if(finish==='hair'){
   const shine=Math.exp(-((y+.14*side-.73)**2)*132)
   shade=.47+.17*under-.49*shine+.045*Math.sin(x*31+4*y)
  }
  if(finish==='fur')shade*=.66
  if(finish==='feather')shade+=.2*(1-Math.abs(x))*(1-y)
  if(finish==='glaze')shade=.66*under+.1*side
  shade=T.MathUtils.clamp(shade,0,.77)
  if(finish==='flame')tint.setXYZ(i,1,.12+.88*under,.3+.7*under)
  else if(finish==='coal')tint.setXYZ(i,1-.18*shade,1-shade,1-.87*shade)
  else tint.setXYZ(i,1-.87*shade,1-shade,1-.54*shade)
 }
 g.setAttribute('color',tint)
 return g
}

const geometries=new WeakMap<T.BufferGeometry,Map<Finish,T.BufferGeometry>>()
const materials=new Map<string,T.MeshStandardMaterial>()
export function finishMesh(m:T.Mesh,finish:Finish){
 const base=m.geometry
 let library=geometries.get(base)
 if(!library){library=new Map();geometries.set(base,library)}
 let geo=library.get(finish)
 if(!geo){
  geo=tintGeometry(base.clone(),finish)
  library.set(finish,geo)
 }
 const color=(m.material as T.MeshStandardMaterial).color.getHex(),key=finish+':'+color
 let material=materials.get(key)
 if(!material){
  material=new T.MeshStandardMaterial({color,roughness:roughness[finish],vertexColors:true})
  if(finish==='knit')material.map=knit()
  if(finish==='knit'||finish==='denim')textured(material,'cloth')
  if(finish==='hair'||finish==='fur')textured(material,finish)
  if(finish==='flame')material.emissive.setHex(0x8d2303)
  material.name=key
  materials.set(key,material)
 }
 m.geometry=geo
 m.material=material
}

const pelts=new Set(Object.values(petForms))
export function finishPet(root:T.Group,kind:string){
 root.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  if(pelts.has(m.geometry)){
   const fleece=kind==='pajamas'&&(m.geometry===petForms.belly||
    (m.geometry===petForms.sleeve&&!(m instanceof T.InstancedMesh)))
   finishMesh(m,kind==='dragon'?'glaze':fleece?'denim':'fur')
  }else if(m.geometry.name==='wing'||m.geometry.name==='crest')finishMesh(m,'feather')
 })
}
