import * as T from 'three'
import {sceneryBatch} from './scenery-pass.ts'
import {concertSite,districtLanes} from '../world/harbor-district.ts'
import {homeHeight} from '../world/home.ts'
import {gardenLane,gardenSpur,homeLots,nearGardenLane} from '../world/community.ts'
import {laneSign,laneStop,marketLane,shops} from '../world/high-street.ts'
import {tailorCenter} from '../world/tailor-shop.ts'
import {plazaTree} from '../world/walk.ts'
import {harbor,rise,span} from '../world/harbor.ts'
import {atelierGeometry} from './atelier.ts'
import {batch,box,group,shape} from './toys.ts'
import {lawnClumps,tuft} from './wild-grass.ts'
import {kerbGeometry,kerbs,layPath,limestone,pathField,pathMaterial,sandstone,soften,type Spot,type Walk} from './stone-path.ts'
import {plazaMaterial} from './plaza-material.ts'

const tau=Math.PI*2
const {sin,cos}=Math
const point=(x:number,z:number)=>new T.Vector2(x,z)
// The landscape is a 52-unit plane sampled at 284 segments. Its triangles
// can sit above the analytic height between samples at a graded plot edge.
// Sample that same surface so a road never disappears into the hillside.
function terrainMesh(){
 const known=new Map<number,number>()
 return (x:number,z:number)=>{
 const step=52/284,u=(x/span+26)/step,v=(z/span+26)/step
 const ix=Math.floor(u),iz=Math.floor(v),a=u-ix,b=v-iz
 const sample=(dx:number,dz:number)=>{
  const key=(ix+dx)*4096+iz+dz
  let h=known.get(key)
  if(h===undefined)known.set(key,h=homeHeight(-26+(ix+dx)*step,-26+(iz+dz)*step))
  return h
 }
 const h=a+b<=1?sample(0,0)*(1-a-b)+sample(1,0)*a+sample(0,1)*b:
  sample(1,1)*(a+b-1)+sample(1,0)*(1-b)+sample(0,1)*(1-a)
 return Math.max(homeHeight(x/span,z/span),h)*rise
 }
}

// Where the plazas sit in the network: the oval court and the fir roundabout.
const court=(x:number,z:number)=>(Math.hypot(x/5.96,(z-2.2)/5.08)-1)*5.4
const fir=(x:number,z:number)=>Math.hypot(x,z-plazaTree.z)-2.94
const stop=(x:number,z:number)=>Math.hypot(x-laneStop.x,z-laneStop.z)-laneStop.radius
// One spine from the fir to the pier. Every other lane leaves it at a rounded
// fork, at the same width and in the same stone.
function network(){
 const taper=(lo:number,hi:number,a:number,b:number)=>(v:number)=>a+(b-a)*T.MathUtils.smoothstep(v,lo,hi)
 const spineWidth=taper(44,58,1.62,1.2),yardWidth=taper(9.8,12.3,1.08,.79)
 const [harbour,...rest]=districtLanes
 // Legs that continue one another are a single lane with rounded turns.
 const branches:Spot[][]=[]
 for(const line of rest){
  const last=branches[branches.length-1],end=last?.[last.length-1]
  if(end&&end[0]===line[0][0]&&end[1]===line[0][1])last.push(...line.slice(1))
  else branches.push([...line])
 }
 const south=Array.from({length:81},(_,i):Spot=>{
  const v=.33+8.24*i/80
  return [.55*span*sin(v/1.5),span*v]
 })
 const pier=harbor('home',0)
 const spine=[...south.slice(0,77),...soften([south[77]!,...harbour.slice(1,-1),[pier.x,pier.start+.2]],1.6)]
 const walks:Walk[]=[
  {line:spine,half:(_,z)=>spineWidth(z)},
  {line:[[0,.3],[0,plazaTree.z]],half:1.49},
  ...[-1,1].map(side=>({line:soften(gardenLane(side),1.5),half:(_:number,z:number)=>yardWidth(-z)})),
  {line:gardenSpur,half:.88},
  ...branches.map(line=>({line:soften(line,1.3),half:1.15})),
  {line:[[marketLane.left+1.15,marketLane.z],[marketLane.right+1.4,marketLane.z]],half:1.2}
 ]
 return {field:pathField(walks,[court,fir,stop]),spine}
}

// Where the shop street ends: an oak post, two arrow boards and a stone foot.
function signpost(parent:T.Group){
 const root=group(parent,laneSign.x,0,laneSign.z)
 root.name='lane-signpost'
 const oak=0x8f5a35,board=0xe9b671,edge=0xb57a45
 box(root,0xd9b98c,0,.07,0,.52,.16,.5)
 box(root,oak,0,.86,0,.15,1.62,.15)
 box(root,edge,0,1.7,0,.23,.1,.23)
 const outline=new T.Shape()
 outline.moveTo(-.5,-.15);outline.lineTo(.36,-.15);outline.lineTo(.56,0);outline.lineTo(.36,.15);outline.lineTo(-.5,.15);outline.closePath()
 const arrow=new T.ExtrudeGeometry(outline,{depth:.055,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:1})
 for(const [y,yaw,tilt] of [[1.42,-.2,.03],[1.04,.36,-.025]] as const){
  const sign=group(root,0,y,.09)
  sign.rotation.set(0,yaw,tilt)
  shape(sign,arrow,board,.16,0,0)
  for(const v of [-.055,.055])box(sign,edge,.08,v,.082,.62,.02,.012)
  for(const x of [-.05,.05])box(sign,0x5d4437,x,0,.084,.035,.035,.02)
 }
 batch(root)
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
 const stones:Piece[]=[],rocks:Piece[]=[],wild:Piece[]=[],posies:Piece[]=[],greens:Piece[]=[]
 const obj=new T.Object3D()
 const place=(list:Piece[],c:number,p:T.Vector2,angle:number,w:number,h:number,d:number,y=0)=>{
  obj.position.set(p.x,y,p.y)
  obj.rotation.set(0,-angle,0)
  obj.scale.set(w,h,d)
  obj.updateMatrix()
  list.push({matrix:obj.matrix.clone(),color:c})
 }
 const cream=0xffe6b8,clay=0xd18d5e,terra=0xb56747
 const curb=(p:T.Vector2,yaw:number,w:number,d=.188,h=.083,y=0)=>{
  const c=limestone[stones.length%limestone.length]!
  place(stones,c,p,yaw,w,h,d,y-.008)
 }
 function blossom(p:T.Vector2,i:number,scale:number,soil=0){
  const tint=[0xffecc7,0xffcbc5,0xfffff4,0xffefcb][i%4]!
  place(posies,tint,p,i*2.34,scale,scale,scale,soil)
  place(greens,0xf1fff2,p,i*.84,scale*1.3,scale*.94,scale*1.3,soil)
 }

 // All horizontal inlays are batched into one mesh. Distinct elevations
 // keep the paths, plazas and flush mosaics stable under the walking camera.
 const coords:number[]=[],colors:number[]=[],indices:number[]=[],plazaFloor:number[]=[],rim:number[]=[]
 const tint=new T.Color()
 function vertex(v:T.Vector2,y:number,c:number,floor=0){
  coords.push(v.x,y,v.y);plazaFloor.push(floor);rim.push(1)
  tint.setHex(c).toArray(colors,colors.length)
  return colors.length/3-1
 }
 function strip(a:number,b:number){
  indices.push(a,a+1,b,b,a+1,b+1)
 }
 const {field}=network(),pavedHeight=terrainMesh()
 // Flat ground keeps its flush paving. Graded plots lift the stones just clear
 // of the terrain triangles that they cross.
 const level=(x:number,z:number)=>{
  let slope=0
  for(const [u,v] of [[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]] as const)slope=Math.max(slope,Math.abs(pavedHeight(x+u,z+v)))
  return pavedHeight(x,z)+.013+.052*Math.min(1,slope/.05)
 }
 // The lane stops at the footlights of the concert stage.
 const onStage=(x:number,z:number)=>Math.abs(x-concertSite.x)<6&&Math.abs(z-concertSite.z)<4.2
 const paved=layPath(field,{x0:-34,x1:29,z0:-45.6,z1:harbor('home',0).start+.25},.42,(x,z)=>court(x,z)>-.5&&fir(x,z)>-.5&&!onStage(x,z))
 for(const [x,z,inside] of paved.at){vertex(point(x,z),level(x,z),sandstone);rim[rim.length-1]=inside}
 for(const n of paved.index)indices.push(n)
 const doorstep=(x:number,z:number)=>homeLots.some(([a,b])=>Math.abs(x-a)<.89&&z<b+4.1&&z>b)||
  [...shops,tailorCenter].some(p=>Math.abs(x-p.x)<1.2&&z<p.z+2.9&&z>p.z)||z>harbor('home',0).start-.2||z<-20.6
 for(const k of kerbs(paved.loops,.59)){
  if(doorstep(k.x,k.z)||onStage(k.x,k.z-.15))continue
  curb(point(k.x,k.z),k.yaw,k.length*.965,.2,.09,level(k.x,k.z)-.013)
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
  if(i%2===0&&!nearGardenLane(x,z,1.8))blossom(point(6.43*cos(a),2.2+5.56*sin(a)),i,.85+.13*cos(i))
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
 // A crescent bed closes the end of the shop street around its signpost.
 {
  const at=(r:number,a:number)=>point(laneStop.x+r*cos(a),laneStop.z+r*sin(a)),from=1.62,to=4.05
  for(let i=0;i<=9;i++){const a=from+(to-from)*i/9;curb(at(2.95,a),a+Math.PI/2,.86,.16,.15)}
  for(const a of [from-.1,to+.1])for(const r of [2.2,2.62])curb(at(r,a),a,.42,.15,.15)
  let last=-1
  for(let i=0;i<=16;i++){
   const a=from-.08+(to-from+.16)*i/16,next=vertex(at(2.9,a),.075,0x914f30)
   vertex(at(1.98,a),.075,0x914f30)
   if(last>=0)strip(last,next)
   last=next
  }
  for(let i=0;i<11;i++){
   const p=at(2.42+.17*cos(i*2.4),from+.06+(to-from-.12)*i/10)
   if(p.distanceTo(point(laneSign.x,laneSign.z))>.5)blossom(p,i*3+1,.88+.14*sin(i*1.9),.07)
  }
  signpost(root)
 }
 // Field stones and wild posies sit in the taller clumps of the outer lawn.
 for(const c of lawnClumps()){
  const sit=(p:T.Vector2)=>homeHeight(p.x/span,p.y/span)*rise-.03
  const rock=(i:number,r:number,w:number)=>{
   const a=c.turn+i*2.1,p=point(c.x+r*cos(a),c.z+r*sin(a))
   place(rocks,[0xc9c4ae,0xb9b9a6,0xd8ccb0][(i+c.kind)%3]!,p,a*1.7,w,w*.46,w*.78,sit(p))
  }
  if(c.kind!==1)rock(0,.42,.4+.09*sin(c.turn*3))
  if(c.kind===0)rock(1,.68,.24)
  if(c.kind!==0)for(let i=0;i<2;i++){
   const a=c.turn+2.4*i+1,p=point(c.x+.5*cos(a),c.z+.5*sin(a))
   place(wild,[0xffecc7,0xffcbc5,0xfffff4][(i+c.kind)%3]!,p,i*2+c.turn,.8,.8,.8,sit(p))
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
 geo.setAttribute('rim',new T.Float32BufferAttribute(rim,1))
 geo.addGroup(0,laneIndexCount,0);geo.addGroup(laneIndexCount,indices.length-laneIndexCount,1)
 const paving=new T.Mesh(geo,[
  pathMaterial(),
  plazaMaterial()
 ])
 paving.name='garden-walk'
 paving.receiveShadow=true
 root.add(paving)
 instances(root,'garden-coping',kerbGeometry(),stones)
 instances(root,'lawn-stones',kerbGeometry(),rocks)
 instances(root,'lawn-blooms',atelierGeometry('posy'),wild,true)
 instances(root,'plaza-rosettes',tuft('plantain'),greens,true)
 instances(root,'porch-blooms',atelierGeometry('posy'),posies,true)
}
