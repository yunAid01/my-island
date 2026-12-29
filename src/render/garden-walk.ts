import * as T from 'three'
import {sceneryBatch} from './scenery-pass.ts'
import {nearLongLane} from '../world/homestead/long-shore.ts'
import {concertSite,districtLanes} from '../world/harbor-district.ts'
import {homeHeight} from '../world/home.ts'
import {gardenLane,homeLots,nearGardenLane} from '../world/community.ts'
import {laneSign,laneStop,marketLane,shops} from '../world/high-street.ts'
import {tailorCenter} from '../world/tailor-shop.ts'
import {fireSite} from '../world/homestead/campfire.ts'
import {plazaTree} from '../world/walk.ts'
import {compass,plaza,plazaRim} from '../world/plaza.ts'
import {harbor,rise,span} from '../world/harbor.ts'
import {atelierGeometry} from './atelier.ts'
import {batch,box,group,shape} from './toys.ts'
import {lawnClumps,tuft} from './wild-grass.ts'
import {kerbGeometry,kerbs,layPath,limestone,pathField,pathMaterial,sandstone,soften,type Spot,type Walk} from './stone-path.ts'
import {plazaMaterial} from './plaza-material.ts'
import {squareSeats} from './island-wide/court.ts'
import {wallSign} from './shop-room.ts'
import {farmWalks,farmSigns,marketVerge} from '../world/farming/district-layout.ts'

const tau=Math.PI*2
const {sin,cos}=Math
const point=(x:number,z:number)=>new T.Vector2(x,z)
import {terrainMesh} from './garden-terrain-sample.ts'

// Where the plazas sit in the network: the oval court round the fir and the stops.
const court=(x:number,z:number)=>(Math.hypot(x/plaza.rx,(z-plaza.z)/plaza.rz)-1)*11.8
const fire=(x:number,z:number)=>Math.hypot(x-fireSite.x,z-fireSite.z)-fireSite.ring
const stop=(x:number,z:number)=>Math.hypot(x-laneStop.x,z-laneStop.z)-laneStop.radius
// One spine from the fir to the pier. Every other lane leaves it at a rounded
// fork, at the same width and in the same stone.
export function homeGardenNetwork(){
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
  {line:spine,half:(_,z)=>spineWidth(z),most:1.62},
  {line:[[0,.3],[0,plazaTree.z]],half:1.49},
  ...[-1,1].map(side=>({line:soften(gardenLane(side),1.5),half:(_:number,z:number)=>yardWidth(-z),most:1.08})),
  ...branches.map(line=>({line:soften(line,1.3),half:1.15})),
  {line:[[marketLane.left+1.15,marketLane.z],[marketLane.right+1.4,marketLane.z]],half:1.2},
  ...farmWalks
 ]
 return {field:pathField(walks,[court,stop,fire]),spine}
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
 const {field}=homeGardenNetwork(),pavedHeight=terrainMesh()
 // Flat ground keeps its flush paving. Graded plots lift the stones just clear
 // of the terrain triangles that they cross.
 const level=(x:number,z:number)=>{
  let slope=0
  for(const [u,v] of [[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]] as const)slope=Math.max(slope,Math.abs(pavedHeight(x+u,z+v)))
  return pavedHeight(x,z)+.013+.052*Math.min(1,slope/.05)
 }
 // The lane stops at the footlights of the concert stage.
 const onStage=(x:number,z:number)=>Math.abs(x-concertSite.x)<6&&Math.abs(z-concertSite.z)<4.2
 const pierHead=harbor('home',0).start
 const paved=layPath(field,{x0:-103,x1:116.14,z0:-49.3,z1:102.2},.42,(x,z)=>court(x,z)>-.5&&!onStage(x,z)&&(x>4||z<=pierHead+.25))
 for(const [x,z,inside] of paved.at){vertex(point(x,z),level(x,z),sandstone);rim[rim.length-1]=inside}
 for(const n of paved.index)indices.push(n)
 const doorstep=(x:number,z:number)=>homeLots.some(([a,b])=>Math.abs(x-a)<.89&&z<b+4.1&&z>b)||
  [...shops,tailorCenter].some(p=>Math.abs(x-p.x)<1.2&&z<p.z+2.9&&z>p.z)||x<4&&z>pierHead-.2
 for(const k of kerbs(paved.loops,.59)){
  // The friends' lane runs into the road down the east arm.
  if(k.x>80&&nearLongLane(k.x,k.z)||doorstep(k.x,k.z)||onStage(k.x,k.z-.15))continue
  // A paving triangle can straddle a bank. Bed its kerb in the local soil.
  const bed=Math.min(level(k.x,k.z)-.013,homeHeight(k.x/span,k.z/span)*rise+.065)
  curb(point(k.x,k.z),k.yaw,k.length*.965,.2,.09,bed)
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
 ring(plaza.z,plaza.rx,plaza.rz,0,.016,0xe6c9a1,1)
 for(const [d,w,c] of [[.5,.985,0xe2a56c],[2.6,.972,cream],[3.1,.985,0xe2a56c]] as const)ring(plaza.z,plaza.rx-d,plaza.rz-d,w,.019,c)
 ring(plazaTree.z,2.94,2.94,0,.02,0xe6c9a1,2)
 ring(plazaTree.z,2.71,2.71,.96,.023,terra)
 ring(plazaTree.z,2.53,2.53,.967,.023,cream)
 // Paired compass points pick up the star mounted on the fir.
 const mid=compass.z
 ring(mid,2.5,2.5,0,.02,clay)
 ring(mid,2.37,2.37,0,.021,cream)
 ring(mid,2.16,2.16,0,.022,0xe9a767)
 for(let i=0;i<8;i++){
  const a=i*tau/8
  const polar=(r:number,q:number)=>point(1.42*r*cos(q),mid+1.42*r*sin(q))
  for(const s of [-1,1]){
   const c=s>0?0xffe6a9:0xfff5dc
   indices.push(vertex(point(0,mid),.024,c),vertex(polar(i%2?.99:1.38,a),.024,c),
    vertex(polar(.56,a+s*tau/16),.024,c))
  }
 }
 for(let i=0;i<64;i++){
  const a=tau*i/64,{x,z}=plazaRim(a,.5)
  if(nearGardenLane(x,z,1.8)||Math.abs(x)<2.2&&z<0||z>3.7&&Math.abs(x-.55*span*sin(z/span/1.5))<2.6)continue
  blossom(point(x,z),i,.85+.13*cos(i))
 }
 // Low parterres frame the doorstep instead of running across the approach.
 for(const [i,[x,z]] of homeLots.slice(0,3).entries())for(const side of [-1,1]){
  const center=x+1.68*side,front=z+2.94,soil=homeHeight(center/span,front/span)*rise
  for(const dz of [0,-.93])for(let k=-1;k<=1;k++)curb(point(center+.53*k,front+dz),0,.52,.145,.15,soil)
  for(const dx of [-.785,.785])curb(point(center+dx,front-.465),Math.PI/2,.829,.13,.15,soil)
  const start=vertex(point(center-.73,front-.02),.095+soil,0x914f30)
  vertex(point(center+.73,front-.02),.095+soil,0x914f30)
  vertex(point(center-.73,front-.91),.095+soil,0x914f30)
  vertex(point(center+.73,front-.91),.095+soil,0x914f30)
  strip(start,start+2)
  for(let j=-1;j<=1;j++){
   const size=.81+.1*cos(i+j)
   blossom(point(center+.463*j,front-.46+.09*cos(j*3)),3*i+j+1,size,.093+soil)
  }
 }
 // Leave both arms of the market lane open; the curved flowerbed is a verge,
 // not a roadblock. Every strip is outside the actual paved field.
 {
  const at=(r:number,a:number)=>point(laneStop.x+r*cos(a),laneStop.z+r*sin(a))
  const sections=marketVerge(field)
  let last=-1
  for(const section of sections){
   const {a,inner,outer}=section
   const next=vertex(at(outer,a),.075,0x914f30)
   vertex(at(inner,a),.075,0x914f30)
   if(last>=0)strip(last,next)
   last=next
  }
  for(const [i,{a,inner,outer}] of sections.entries()){
   if(i%3===0){
    curb(at(outer,a),a+Math.PI/2,.51,.12,.12)
    const p=at((inner+outer)/2,a)
    if(p.distanceTo(point(laneSign.x,laneSign.z))>.55)blossom(p,i,.69,.07)
   }
  }
  signpost(root)
 }
 // Clearly identify established cultivation districts, without moving any beds,
 // orchard trees, save identifiers, or changing which player owns a crop.
 for(const sign of farmSigns){
  const g=group(root,sign.x,pavedHeight(sign.x,sign.z),sign.z)
  g.name=sign.id
  box(g,0x8f6248,-.65,.43,0,.12,.9,.12)
  box(g,0x8f6248,.65,.43,0,.12,.9,.12)
  box(g,0xb98049,0,.99,0,1.76,.64,.13)
  wallSign(g,sign.text,1.65,.55,0,.99,.073)
  const back=wallSign(g,sign.text,1.65,.55,0,.99,-.073)
  back.rotation.y=Math.PI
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
 // Furniture must be ready with its baked shade on the very first frame.
 root.add(paving,squareSeats())
 instances(root,'garden-coping',kerbGeometry(),stones)
 instances(root,'lawn-stones',kerbGeometry(),rocks)
 instances(root,'lawn-blooms',atelierGeometry('posy'),wild,true)
 instances(root,'plaza-rosettes',tuft('plantain'),greens,true)
 instances(root,'porch-blooms',atelierGeometry('posy'),posies,true)
}
