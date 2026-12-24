import * as T from 'three'
import {sceneryBatch} from './scenery-pass.ts'
import {districtLanes} from '../world/harbor-district.ts'
import {homeHeight} from '../world/home.ts'
import {gardenLane,gardenSpur,homeLots,nearGardenLane} from '../world/community.ts'
import {plazaTree} from '../world/walk.ts'
import {rise,span} from '../world/harbor.ts'
import {atelierGeometry} from './atelier.ts'
import {group} from './toys.ts'
import {tuft} from './wild-grass.ts'
import {flagstoneTexture} from './flagstone.ts'
import {plazaMaterial} from './plaza-material.ts'

const tau=Math.PI*2
const {sin,cos}=Math
const point=(x:number,z:number)=>new T.Vector2(x,z)
// The landscape is a 52-unit plane sampled at 284 segments. Its triangles
// can sit above the analytic height between samples at a graded plot edge.
// Sample that same surface so a road never disappears into the hillside.
function pavedHeight(x:number,z:number){
 const step=52/284,u=(x/span+26)/step,v=(z/span+26)/step
 const ix=Math.floor(u),iz=Math.floor(v),a=u-ix,b=v-iz
 const sample=(dx:number,dz:number)=>homeHeight(-26+(ix+dx)*step,-26+(iz+dz)*step)
 const h=a+b<=1?sample(0,0)*(1-a-b)+sample(1,0)*a+sample(0,1)*b:
  sample(1,1)*(a+b-1)+sample(1,0)*(1-b)+sample(0,1)*(1-a)
 return Math.max(homeHeight(x/span,z/span),h)*rise
}

// Three rings of clipped corners, with a sloped shoulder catching the light.
// The same dressed stone lines the lanes, the beds and both roundabouts.
function stone(){
 const xyz:number[]=[],index:number[]=[]
 for(const [h,w] of [[0,.96],[.72,1],[1,.82]] as const){
  for(const [x,z] of [[-1,-.64],[-1,.64],[-.84,1],[.84,1],[1,.64],[1,-.64],[.84,-1],[-.84,-1]] as const){
   xyz.push(x*w*.5,h,z*w*.5)
  }
 }
 for(let i=0;i<16;i++){
  const j=i%8===7?i-7:i+1
  index.push(i,j,j+8,i,j+8,i+8)
 }
 for(let i=17;i<23;i++)index.push(16,i,i+1)
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 shape.setIndex(index)
 shape.computeVertexNormals()
 return shape
}

// Preserve the straight stretches at the porches and through the yard grid.
// A short quadratic fillet softens only the turns around the cottages.
function street(side:number){
 const pts=gardenLane(side).map(([x,z])=>point(x,z))
 const result=[pts[0]!]
 for(let i=1;i<pts.length-1;i++){
  const a=pts[i-1]!,b=pts[i]!,c=pts[i+1]!
  const edge=(p:T.Vector2)=>b.clone().lerp(p,Math.min(.42,1.18/p.distanceTo(b)))
  result.push(...new T.QuadraticBezierCurve(edge(a),b,edge(c)).getPoints(5))
 }
 result.push(pts.at(-1)!)
 // Centripetal interpolation keeps long straight sections from doubling back
 // at the much shorter arcs on either end.
 return new T.CatmullRomCurve3(result.map(p=>new T.Vector3(p.x,0,p.y)))
  .getSpacedPoints(140).map(p=>point(p.x,p.z))
}

type Piece={matrix:T.Matrix4,color:number}
function instances(parent:T.Group,name:string,geo:T.BufferGeometry,pieces:Piece[],vertexColors=false){
 const material=new T.MeshStandardMaterial({vertexColors,roughness:.86,side:vertexColors?T.DoubleSide:T.FrontSide})
 const mesh=new T.InstancedMesh(geo,material,pieces.length)
 mesh.name=name
 for(const [i,p] of pieces.entries()){
  mesh.setMatrixAt(i,p.matrix)
  mesh.setColorAt(i,new T.Color(p.color))
 }
 mesh.receiveShadow=true
 sceneryBatch(mesh)
 parent.add(mesh)
}

export function gardenWalk(scene:T.Scene){
 const root=group(scene)
 root.name='village-gardens'
 root.scale.set(1/span,1/rise,1/span)
 const stones:Piece[]=[],posies:Piece[]=[],greens:Piece[]=[]
 const obj=new T.Object3D()
 const place=(list:Piece[],c:number,p:T.Vector2,angle:number,w:number,h:number,d:number,y=0)=>{
  obj.position.set(p.x,y,p.y)
  obj.rotation.set(0,-angle,0)
  obj.scale.set(w,h,d)
  obj.updateMatrix()
  list.push({matrix:obj.matrix.clone(),color:c})
 }
 const cream=0xffe6b8,clay=0xd18d5e,terra=0xb56747,sand=0xf3c587
 const limestone=[0xf1c691,0xf5d7ab,0xeab483,0xffdfa9,0xf0c997]
 const curb=(p:T.Vector2,yaw:number,w:number,d=.188,h=.083)=>{
  const c=limestone[stones.length%limestone.length]!
  place(stones,c,p,yaw,w,h,d,-.008)
 }
 function blossom(p:T.Vector2,i:number,scale:number,soil=0){
  const tint=[0xffecc7,0xffcbc5,0xfffff4,0xffefcb][i%4]!
  place(posies,tint,p,i*2.34,scale,scale,scale,soil)
  place(greens,0xf1fff2,p,i*.84,scale*1.3,scale*.94,scale*1.3,soil)
 }

 // All horizontal inlays are batched into one mesh. Distinct elevations
 // keep the paths, plazas and flush mosaics stable under the walking camera.
 const coords:number[]=[],colors:number[]=[],indices:number[]=[],plazaFloor:number[]=[]
 const tint=new T.Color()
 function vertex(v:T.Vector2,y:number,c:number,floor=0){
  coords.push(v.x,y,v.y);plazaFloor.push(floor)
  tint.setHex(c).toArray(colors,colors.length)
  return colors.length/3-1
 }
 function strip(a:number,b:number){
  indices.push(a,a+1,b,b,a+1,b+1)
 }
 function lane(points:T.Vector2[],width:(p:T.Vector2)=>number,h:number,border:boolean,follow=false){
  const last=points.length-1
  let previous=-1
  const edge=[[],[]] as [T.Vector2[],T.Vector2[]]
  points.forEach((p,i)=>{
   const a=points[Math.max(0,i-1)]!,b=points[Math.min(last,i+1)]!
   const across=point(b.y-a.y,a.x-b.x).normalize()
   const w=width(p)
   const at=(x:number)=>p.clone().addScaledVector(across,x)
   const lay=(offset:number,c:number)=>{const q=at(offset);return vertex(q,h+(follow?pavedHeight(q.x,q.y):0),c)}
   const first=lay(-w,clay)
   lay(-w+.11,sand)
   lay(-w+.25,0xf3c281)
   if(follow){lay(-w*.45,0xf3c281);lay(0,0xf3c281);lay(w*.45,0xf3c281)}
   lay(w-.25,0xf3c281)
   lay(w-.11,sand)
   lay(w,clay)
   if(previous>=0)for(let k=0;k<(follow?8:5);k++)strip(previous+k,first+k)
   previous=first
   edge[0].push(at(-w));edge[1].push(at(w))
  })
  if(!border)return
  for(const side of edge){
   const path=new T.SplineCurve(side)
   const count=Math.ceil(path.getLength()/.59)
   const line=path.getSpacedPoints(count)
   for(let i=0;i<count;i++){
    const a=line[i]!,b=line[i+1]!,p=a.clone().lerp(b,.5)
    if(Math.hypot(p.x,(p.y-2.2)*1.16)<5.86||p.distanceTo(point(0,plazaTree.z))<2.9)continue
    if(homeLots.some(([x,z])=>Math.abs(p.x-x)<.89&&p.y<z+4.1))continue
    if(Math.abs(p.x-gardenSpur[0][0])<1.02&&p.y<gardenSpur[0][1])continue
    curb(p,Math.atan2(b.y-a.y,b.x-a.x),a.distanceTo(b)*.965)
   }
  }
 }
 for(const side of [-1,1]){
  lane(street(side),p=>1.046-.27*T.MathUtils.smoothstep(-p.y,9.8,12.3),.011,true)
 }
 lane(gardenSpur.map(([x,z])=>point(x,z)),()=>.85,.009,false)
 lane([point(0,.3),point(0,plazaTree.z)],()=>1.49,.013,true)
 // The promenade to the south follows the original grass exclusion strip.
 const south=Array.from({length:81},(_,i)=>{
  const v=.33+8.24*i/80
  return point(.55*span*sin(v/1.5),span*v)
 })
 lane(south,p=>1.96-.64*T.MathUtils.smoothstep(p.y,47,54),.013,false)
 for(const line of districtLanes){
  const pts:T.Vector2[]=[]
  for(let i=1;i<line.length;i++){
   const a=point(line[i-1]![0],line[i-1]![1]),b=point(line[i]![0],line[i]![1]),n=Math.ceil(a.distanceTo(b)/.25)
   for(let j=0;j<n;j++)pts.push(a.clone().lerp(b,j/n))
  }
  pts.push(point(line[line.length-1]![0],line[line.length-1]![1]))
  lane(pts,()=>1.15,.065,false,true)
 }
 for(let i=14;i<south.length-2;i+=3){
  const p=south[i]!,side=i%2?-1:1
  if(p.y>46)break
  const a=Math.sin(i*3.3)
  curb(point(p.x+1.4*side,p.y),a,.28,.19,.049)
  curb(point(p.x+1.18*side,p.y+.13),a*.61,.117,.079,.04)
 }

 const laneIndexCount=indices.length
 function ring(z:number,rx:number,rz:number,inner:number,h:number,c:number,floor=0){
  let prev=-1
  for(let i=0;i<=96;i++){
   const angle=tau*i/96
   const x=rx*cos(angle),v=rz*sin(angle)
   const at=vertex(point(x,z+v),h,c,floor)
   vertex(point(x*inner,z+v*inner),h,c,floor)
   if(prev>=0)strip(prev,at)
   prev=at
  }
 }
 ring(2.2,5.96,5.08,0,.016,0xe6c9a1,1)
 ring(2.2,5.48,4.67,.986,.018,0xe2a56c)
 ring(plazaTree.z,2.94,2.94,0,.016,0xe6c9a1,2)
 ring(plazaTree.z,2.71,2.71,.96,.019,terra)
 ring(plazaTree.z,2.53,2.53,.967,.019,cream)
 // Paired compass points pick up the star mounted on the fir.
 ring(2.2,1.76,1.76,0,.019,clay)
 ring(2.2,1.67,1.67,0,.02,cream)
 ring(2.2,1.52,1.52,0,.021,0xe9a767)
 for(let i=0;i<8;i++){
  const a=i*tau/8
  const polar=(r:number,q:number)=>point(r*cos(q),2.2+r*sin(q))
  for(const s of [-1,1]){
   const c=s>0?0xffe6a9:0xfff5dc
   indices.push(vertex(point(0,2.2),.024,c),vertex(polar(i%2?.99:1.38,a),.024,c),
    vertex(polar(.56,a+s*tau/16),.024,c))
  }
 }
 for(let i=0;i<60;i++){
  const a=tau*i/60,x=5.96*cos(a),z=2.2+5.08*sin(a)
  if(nearGardenLane(x,z,1.34)||Math.abs(x)<1.86&&z<0||z>3.7&&Math.abs(x-.55*span*sin(z/span/1.5))<2.38)continue
  const tangent=Math.atan2(5.08*cos(a),-5.96*sin(a))
  const w=Math.hypot(5.96*sin(a),5.08*cos(a))*tau/60
  curb(point(x,z),tangent,w*.96,.27,.119)
  if(i%2===0&&!nearGardenLane(x,z,1.8))blossom(point(6.43*cos(a),2.2+5.56*sin(a)),i,.85+.13*cos(i))
 }
 for(let i=0;i<36;i++){
  const a=tau*i/36
  if(sin(a)>0&&Math.abs(cos(a))<.55)continue
  curb(point(2.94*cos(a),plazaTree.z+2.94*sin(a)),a+Math.PI/2,.49,.226)
 }

 // Low parterres frame the doorstep instead of running across the approach.
 for(const [i,[x,z]] of homeLots.entries())for(const side of [-1,1]){
  const center=x+1.68*side,front=z+2.94
  for(const dz of [0,-.93])for(let k=-1;k<=1;k++)curb(point(center+.53*k,front+dz),0,.52,.145,.15)
  for(const dx of [-.785,.785])curb(point(center+dx,front-.465),Math.PI/2,.829,.13,.15)
  const start=vertex(point(center-.73,front-.02),.095,0x914f30)
  vertex(point(center+.73,front-.02),.095,0x914f30)
  vertex(point(center-.73,front-.91),.095,0x914f30)
  vertex(point(center+.73,front-.91),.095,0x914f30)
  strip(start,start+2)
  for(let j=-1;j<=1;j++){
   const size=.81+.1*cos(i+j)
   blossom(point(center+.463*j,front-.46+.09*cos(j*3)),3*i+j+1,size,.093)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('plazaFloor',new T.Float32BufferAttribute(plazaFloor,1))
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i]!*3,b=indices[i+1]!*3,c=indices[i+2]!*3
  if((coords[b]!-coords[a]!)*(coords[c+2]!-coords[a+2]!)>(coords[b+2]!-coords[a+2]!)*(coords[c]!-coords[a]!)){
   const temp=indices[i]!
   indices[i]=indices[i+2]!;indices[i+2]=temp
  }
 }
 geo.setIndex(indices)
 geo.computeVertexNormals()
 const uv:number[]=[]
 for(let i=0;i<coords.length;i+=3)uv.push(coords[i]!/4.5,coords[i+2]!/4.5)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.addGroup(0,laneIndexCount,0);geo.addGroup(laneIndexCount,indices.length-laneIndexCount,1)
 const paving=new T.Mesh(geo,[
  new T.MeshStandardMaterial({map:flagstoneTexture(),roughness:.98}),
  plazaMaterial()
 ])
 paving.name='garden-walk'
 paving.receiveShadow=true
 root.add(paving)
 instances(root,'garden-coping',stone(),stones)
 instances(root,'plaza-rosettes',tuft('plantain'),greens,true)
 instances(root,'porch-blooms',atelierGeometry('posy'),posies,true)
}
