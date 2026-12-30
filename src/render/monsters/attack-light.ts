import * as T from 'three'
import {samples,type AttackMark} from '../../world/monsters/attack-marks.ts'
import type {fieldDuel} from '../../world/monsters/field-duel.ts'
import {evade} from '../../world/monsters/hollow.ts'
import {group,box,batch} from '../pets/toys.ts'
import {carve} from '../parts/carvings.ts'

// A stationary outside edge is the actual hit boundary. A second line travels
// out to it as the impact approaches, including on a slower simulation clock.
export function attackLight(parent:T.Group,path:ReturnType<typeof fieldDuel>['pose'],accent:number){
 const floor=group(parent),tell=group(parent)
 floor.name='hollow-mark'
 tell.name='hollow-warning'
 floor.visible=tell.visible=false
 box(tell,0x731e46,0,.205,0,.165,.43,.103)
 box(tell,0xffda6c,0,.205,.059,.091,.36,.028)
 carve('spark',tell,0xffdf6a,0,-.12,0,.089,.099,.059)
 batch(tell)
 function band(color:number,inset:number,order:number){
  const geo=new T.BufferGeometry(),indices:number[]=[]
  const points=new T.BufferAttribute(new Float32Array(samples*6),3)
  geo.setAttribute('position',points)
  for(let i=0;i<samples;i++){
   const a=2*i,b=(a+2)%(samples*2)
   indices.push(a,b,a+1,a+1,b,b+1)
  }
  geo.setIndex(indices)
  const mat=new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false})
  mat.forceSinglePass=true
  const mesh=new T.Mesh(geo,mat)
  mesh.renderOrder=order
  floor.add(mesh)
  return {mesh,mat,set(zone:AttackMark){
   zone.edge.forEach(({x,z},i)=>{
    points.setXYZ(2*i,x,0,z)
    points.setXYZ(2*i+1,x*inset,0,z*inset)
   })
   points.needsUpdate=true
   geo.computeBoundingSphere()
  },dispose(){mat.dispose();geo.dispose()}}
 }
 const pool=band(0xea2041,0,4),outline=band(0x651538,.866,5),line=band(0xffedb6,.933,6)
 const ripple=band(accent,.928,7)
 line.mesh.name='hollow-limit'
 const layers=[pool,outline,line,ripple]
 const hue=new T.Color(accent),hot=new T.Color(0xff5625),pale=new T.Color(0xfffae0)
 const gem=new T.OctahedronGeometry(1),glint=new T.MeshBasicMaterial({color:accent,transparent:true,depthWrite:false})
 const sparks=new T.InstancedMesh(gem,glint,10)
 const point=new T.Object3D()
 sparks.frustumCulled=false
 sparks.renderOrder=8
 floor.add(sparks)
 let last:AttackMark|undefined
 return {
  draw(t:number,until:number,x:number,y:number,z:number){
   const charging=Number.isFinite(until)&&until>=0
   const flash=t-path.strike
   floor.visible=charging||flash>=0&&flash<.31
   tell.visible=charging
   if(!floor.visible)return
   const {zone,windup}=path
   if(last!==zone){
    floor.position.set(zone.x,.097,zone.z)
    for(const l of layers)l.set(zone)
    last=zone
   }
   const phase=charging?T.MathUtils.clamp(1-until/windup,0,1):1
   const fade=charging?1:1-flash/.31
   tell.position.set(x,y+.25+.061*Math.sin(t*14),z)
   tell.scale.setScalar(until<=evade?1.24:1)
   pool.mat.color.setHex(charging?0xf02245:0xffab5c)
   pool.mat.opacity=fade*(.31+.24*phase)
   outline.mat.opacity=.93*fade
   line.mat.opacity=fade
   line.mat.color.copy(hue).lerp(hot,.4*phase).lerp(pale,phase*.92)
   ripple.mesh.scale.setScalar(.12+.88*phase)
   ripple.mat.opacity=.94*fade
   glint.opacity=fade
   for(let i=0;i<sparks.count;i++){
    const a=zone.edge[i*samples/sparks.count]!
    const rise=charging?.06+.046*Math.cos(t*7+i*1.23):flash*3
    point.position.set(a.x*.9,rise,a.z*.9)
    point.scale.set(.045,charging?.09:.265*fade,.045)
    point.rotation.y=t+i
    point.updateMatrix()
    sparks.setMatrixAt(i,point.matrix)
   }
   sparks.instanceMatrix.needsUpdate=true
  },
  dispose(){
   for(const l of layers)l.dispose()
   gem.dispose();glint.dispose()
  }
 }
}
