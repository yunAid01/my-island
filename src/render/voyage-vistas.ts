import * as T from 'three'
import type {Region} from '../world/terrain.ts'
import {group} from './toys.ts'
import {spray,ribbon,lavaFlow,waterSheet} from './vfx.ts'

type Route=Exclude<Region,'home'>
type XY=[number,number]
type XYZ=[number,number,number]
const {sin,cos,PI}=Math,tau=PI*2
const signs=[-1,1] as const
const honey=0xf6a03e,lemon=0xffe466,cream=0xfff0c5,wood=0x703932,umber=0x452836
const red=0xe84636,coral=0xf66b59,teal=0x1d8384,jade=0x287657,lime=0x9eca48
const night=0x343162,blue=0x356aac,sky=0x60cfee,mint=0x77e6cf,snow=0xf3fcff
const boulder=new T.DodecahedronGeometry(1),ball=new T.SphereGeometry(1,12,8)
const brick=new T.BoxGeometry(),gem=new T.OctahedronGeometry()
const hoop=new T.TorusGeometry(1,.088,6,24)
const axis=new T.Vector3(0,1,0)
const reed=new T.CylinderGeometry(1,1,1,7)
const taper=new T.CylinderGeometry(.4,1,1,8)

// One indexed mesh per rigid assembly. Moving pieces have a local pivot so
// bells swing from their brackets, wheels from their hubs, and lids from hinges.
function assembly(){
 const positions:number[]=[],normals:number[]=[],colors:number[]=[],indices:number[]=[]
 const tx=new T.Matrix4(),nm=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3()
 const q=new T.Quaternion(),e=new T.Euler(),tone=new T.Color()
 function add(g:T.BufferGeometry,c:number,x:number,y:number,z:number,w=1,h=1,d=1,r=0,pitch=0,yaw=0){
  tx.compose(p.set(x,y,z),q.setFromEuler(e.set(pitch,yaw,r,'YXZ')),n.set(w,h,d))
  nm.getNormalMatrix(tx)
  const vertex=g.getAttribute('position'),normal=g.getAttribute('normal'),base=positions.length/3
  tone.setHex(c)
  for(let i=0;i<vertex.count;i++){
   p.fromBufferAttribute(vertex,i).applyMatrix4(tx)
   n.fromBufferAttribute(normal,i).applyNormalMatrix(nm)
   positions.push(p.x,p.y,p.z)
   normals.push(n.x,n.y,n.z)
   colors.push(tone.r,tone.g,tone.b)
  }
  for(let i=0;i<(g.index?.count??vertex.count);i++)indices.push(base+(g.index?g.index.getX(i):i))
 }
 function box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0,pitch=0,yaw=0){
  add(brick,c,x,y,z,w,h,d,r,pitch,yaw)
 }
 function orb(c:number,x:number,y:number,z:number,w:number,h=w,d=w){
  add(ball,c,x,y,z,w,h,d)
 }
 function rock(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
  add(boulder,c,x,y,z,w,h,d,r)
 }
 function ring(c:number,x:number,y:number,z:number,r:number,pitch=0,yaw=0){
  add(hoop,c,x,y,z,r,r,r,0,pitch,yaw)
 }
 function lathe(c:number,x:number,y:number,z:number,rows:XY[],segments=16){
  add(new T.LatheGeometry(rows.map(p=>new T.Vector2(...p)),segments),c,x,y,z)
 }
 function pipe(c:number,r:number,points:XYZ[]){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  add(new T.TubeGeometry(path,points.length*2,r,6),c,0,0,0)
 }
 function beam(c:number,r:number,a:XYZ,b:XYZ,cone=false){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(start)
  const length=delta.length()
  const angles=new T.Euler().setFromQuaternion(q.setFromUnitVectors(axis,delta.normalize()),'YXZ')
  const mid=end.lerp(start,.5)
  add(cone?taper:reed,c,mid.x,mid.y,mid.z,r,length,r,angles.z,angles.x,angles.y)
 }
 function plate(c:number,x:number,y:number,z:number,d:number,points:XY[],r=0,pitch=0,yaw=0){
  const path=new T.Shape(points.map(p=>new T.Vector2(...p)))
  path.closePath()
  const g=new T.ExtrudeGeometry(path,{depth:d,bevelThickness:.035,bevelSize:.027,bevelSegments:1})
  add(g,c,x,y,z-d/2,1,1,1,r,pitch,yaw)
 }
 function star(c:number,x:number,y:number,z:number,r:number){
  plate(c,x,y,z,.17,Array.from({length:10},(_,i)=>{
   const a=i*PI/5,s=i%2?.47*r:r
   return [s*sin(a),s*cos(a)]
  }))
 }
 function finish(parent:T.Group,name:string,material:T.Material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeBoundingSphere()
  const mesh=new T.Mesh(g,material)
  mesh.name=name
  mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
 }
 return {add,box,orb,rock,ring,lathe,pipe,beam,plate,star,finish}
}
type Part=ReturnType<typeof assembly>
type Motion=(part:T.Mesh,t:number)=>void
type Pivot=(name:string,x:number,y:number,z:number,motion:Motion)=>Part
// Extra effects that are not vertex-coloured solids: shader liquids and particles.
type Effect=(o:T.Object3D,update?:(t:number)=>void)=>void
type Builder=(p:Part,move:Pivot,fx:Effect)=>void
type Stop=[name:string,build:Builder]

function platform(p:Part,wall:number,cap:number,top:number){
 p.rock(wall,0,-1.8,0,5.8,2.35,3.4)
 for(const side of signs){
  p.rock(cap,side*3.41,-.85,.1,2.53,1.46,2.84,-.14*side)
  p.rock(wall,side*2.02,-1.24,2,1.65,1.36,1.21)
 }
 p.rock(top,0,-.41,0,5.87,1.05,3.28)
}
function arch(p:Part,c:number,x:number,y:number,z:number,r:number,h:number,depth:number){
 p.plate(c,x,y,z,depth,[[-r,0],[-r,h*.69],[-r*.72,.86*h],[0,h],[r*.72,.86*h],[r,h*.69],[r,0]])
}
function lantern(p:Part){
 p.lathe(wood,0,0,0,[[0,-.51],[.54,-.55],[.35,-.26],[.13,-.22],[.1,0],[0,0]],8)
 p.orb(lemon,0,-.86,0,.39,.53,.39)
 p.ring(honey,0,-1.18,0,.34,PI/2)
 p.add(gem,red,0,-1.53,0,.13,.38,.13)
}
function wheel(p:Part,x:number,y:number,z:number,r:number,move:Pivot){
 p.beam(wood,.19,[x,y,z-1.52],[x,y,z+.31])
 const wheel=move('paddle wheel',x,y,z,(o,t)=>o.rotation.z=-.68*t)
 for(const s of signs)wheel.ring(wood,0,0,s*.35,r*.86)
 for(let i=0;i<12;i++){
  const a=tau*i/12
  if(i<6)wheel.box(0xb46132,0,0,0,.14,r*1.73,.38,a)
  wheel.box(i%2?honey:0xe78234,-r*sin(a),r*cos(a),0,.3,.46,.97,a)
 }
 wheel.orb(honey,0,0,.44,.37)
}
function palm(p:Part,x:number,z:number,h:number,s:number){
 const u=x+s*.72
 p.pipe(wood,.22,[[x,.13,z],[x-s*.12,h*.37,z],[u-.33*s,h*.78,z],[u,h,z]])
 for(let i=0;i<9;i++){
  const a=tau*i/9
  p.plate(i%2?jade:lime,u,h,z,.24,[[0,0],[.82,.84],[1.76,.77],[2.41,-.11],[1.62,.22],[1.73,-.06],[.77,.2]],0,i%2?.26:-.18,a)
 }
 for(let i=-1;i<=1;i++)p.orb(i?0xb7582b:honey,u+i*.32,h-.04,.32+z,.27,.37,.27)
}

// Liquid strips get a white colour attribute so every mesh in the route
// shares the same vertex layout as the solid assemblies.
function liquid(g:T.BufferGeometry,m:T.ShaderMaterial,name:string){
 g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count*3).fill(1),3))
 m.vertexColors=true
 const mesh=new T.Mesh(g,m);mesh.name=name
 return mesh
}
function merged(parts:T.BufferGeometry[]){
 const g=new T.BufferGeometry(),pos:number[]=[],uv:number[]=[],ix:number[]=[]
 for(const part of parts){
  const base=pos.length/3
  pos.push(...part.getAttribute('position').array);uv.push(...part.getAttribute('uv').array)
  for(const i of part.index!.array)ix.push(base+i)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals()
 return g
}

function lavaRock(p:Part){
 platform(p,0x321f36,0x713341,0x523040)
 for(const s of signs)for(let i=0;i<4;i++){
  const x=s*(3.7+i*.54),z=.69-i*.48,h=1.28+(i%3)*1.17
  p.add(taper,0x302037,x,h*.45,z,.88,h,.94,-s*.12)
  p.add(taper,i%2?red:honey,x+.064*s*h,h*.91,z,.42,.35,.43,-s*.12)
 }
}
const quarry:Builder=(p,move)=>{
 lavaRock(p)
 p.rock(0x493045,-1.1,2.52,0,3.63,3.92,2.4)
 arch(p,0x21192d,-1,.41,2.09,1.45,3.42,.56)
 for(const s of signs){
  p.box(wood,-1+s*1.59,2.21,2.31,.4,4.66,.48,-s*.08)
  p.box(honey,-1+s*1.43,.34,2.37,.64,.48,.58)
  p.beam(0x9096ac,.12,[-1+s*.54,.71,2.35],[-1+s*.71,.21,4.34])
 }
 p.box(0xa55234,-1,4.22,2.34,4.5,.46,.62)
 lantern(move('mine lamp',-1,4.1,2.82,(o,t)=>o.rotation.z=.33*sin(1.7*t)))
 p.beam(umber,.23,[2.37,.2,.1],[2.37,6.5,.1])
 p.beam(umber,.21,[1,.2,.1],[2.37,4.4,.1])
 p.box(honey,2.55,6,.1,3.25,.24,.4,.22)
 wheel(p,2.43,4.54,1.15,1.44,move)
}
const furnace:Builder=(p,move,fx)=>{
 lavaRock(p)
 p.lathe(0x703747,0,0,0,[[2.75,0],[2.35,3.44],[1.56,4.66],[1.48,6.07],[1.97,6.31],[1.84,6.85],[1.15,6.85],[1.15,6.24]])
 for(const [y,r] of [[.82,2.62],[3.53,2.4],[6.18,1.83]] as const)p.ring(0x38283f,0,y,0,r,PI/2)
 arch(p,umber,0,.47,2.04,1.48,3.14,.79)
 // The fire mouth breathes with the draught.
 const mouth=move('furnace mouth',0,.49,2.51,(o,t)=>o.scale.set(1,1+.03*sin(3.1*t)+.02*sin(7.3*t),1))
 arch(mouth,0xff620d,0,0,0,1.13,2.66,.31)
 for(const s of signs){
  p.pipe(0x443249,.38,[[s*1.61,4.24,0],[s*3.04,4.21,0],[s*3.44,3.47,0],[s*3.18,.45,0]])
  p.ring(honey,s*3.42,3.09,0,.41,PI/2)
 }
 for(let i=-2;i<=2;i++)p.box(umber,i*.43,1.43,2.76,.13,2.1,.17)
 // Fire out of the stack: hot gas accelerates upward (buoyancy) and cools
 // from yellow to red as it rises, with sparks thrown up and falling back.
 const at=(o:T.Object3D)=>{o.position.set(0,6.7,0);return o}
 const flame=spray({count:90,life:.85,velocity:[0,1.1,0],spread:.32,gravity:-3.2,radius:.95,size:[.8,.2],color:[0xff9a3c,0xe83410],opacity:.45,additive:true,seed:2})
 const sparks=spray({count:40,life:1.6,velocity:[0,4.4,0],spread:1.4,gravity:7,radius:.7,size:[.14,.08],color:[0xfff2b0,0xff6a1a],additive:true,seed:5})
 const smoke=spray({count:40,life:6,velocity:[.5,1.4,0],spread:.35,gravity:-.25,radius:.8,size:[1,3.2],color:[0x6d5458,0x3a3040],opacity:.42,seed:8})
 for(const e of [smoke,flame,sparks])fx(at(e.points),t=>e.time.value=t)
}
const caldera:Builder=(p,move,fx)=>{
 lavaRock(p)
 const cone:XY[]=[[5.3,-.13],[4.12,2.3],[2.83,4.13],[1.84,7.5],[1.34,7.51],[1.28,6.74]]
 p.lathe(0x4d3042,0,0,0,cone,28)
 p.ring(0x2c1d2e,0,7.47,0,1.6,PI/2)
 // Radius of the outer slope at a height, for laying flows onto it.
 const radius=(y:number)=>{
  for(let i=0;i<3;i++){const [r0,y0]=cone[i]!,[r1,y1]=cone[i+1]!;if(y<=y1)return r0+(r1-r0)*(y-y0)/(y1-y0)}
  return 1.84
 }
 const slope=(y:number)=>(radius(y+.05)-radius(y-.05))/.1
 // Five tongues of lava from rim notches, each wandering a little as it runs
 // down, widening and slowing where the slope eases near the foot.
 const heights=[7.42,6.6,5.6,4.6,3.6,2.6,1.75,1.05,.62]
 const flows=[-2,-1,0,1,2].map(i=>{
  const a0=i*.74
  const pts=heights.map((y,j)=>{
   const a=a0+.09*sin(j*1.7+i*2.3)*(j/8),r=radius(y)+(j?0:-.05)
   return new T.Vector3(r*sin(a),y,r*cos(a))
  })
  return ribbon(pts,u=>(.26+.45*u**1.5)*Math.min(1,(1-u)*7+.3),p=>{const y=p.y,a=Math.atan2(p.x,p.z);return new T.Vector3(sin(a),-slope(y),cos(a))},40,.05)
 })
 const lava=lavaFlow(.05)
 fx(liquid(merged(flows),lava.material,'lava flows'),t=>lava.time.value=t)
 // The lake inside the crater heaves before each burst.
 const lakeHeat=lavaFlow(.02)
 const lake=liquid(new T.CircleGeometry(1.42,24).rotateX(-PI/2),lakeHeat.material,'lava lake')
 fx(lake,t=>{lakeHeat.time.value=t;lake.position.set(0,7.05+.12*Math.max(0,sin(t*1.9)),0)})
 // Eruption: molten fragments on true ballistic arcs (g = 9.8), a column of
 // hot gas rising and an ash plume drifting downwind.
 const at=(o:T.Object3D)=>{o.position.set(0,7.3,0);return o}
 const bombs=spray({count:110,life:1.9,velocity:[0,8.6,0],spread:2.1,gravity:9.8,radius:.9,size:[.3,.18],color:[0xffa448,0xc0260f],opacity:.85,additive:true,seed:11})
 const glow=spray({count:50,life:1.1,velocity:[0,2.2,0],spread:.5,gravity:-2.5,radius:1.1,size:[1,.4],color:[0xff8a34,0xe8300f],opacity:.35,additive:true,seed:13})
 const ash=spray({count:60,life:8,velocity:[.9,1.9,.2],spread:.45,gravity:-.15,radius:.9,size:[1.2,4.4],color:[0x7a6064,0x3d3442],opacity:.5,seed:17})
 for(const e of [ash,glow,bombs])fx(at(e.points),t=>e.time.value=t)
}

function cloud(p:Part){
 platform(p,0x6d6595,0x7b909b,0x83bd71)
 for(let i=-3;i<=3;i++){
  p.rock(0x5d7596,i*1.26,-1.68,.2,.92,1.62+(3-Math.abs(i))*.72,1.54)
  p.orb(i%2?snow:0xe1f8fa,i*1.56,-1.23+.31*sin(i*6.1),1.78,.96+.7*cos(i*1.8)**2,.81,1.22)
  if(i%2)p.add(gem,mint,i*1.26,-4.05,1.38,.26,.77,.26)
 }
}
const mill:Builder=(p,move)=>{
 cloud(p)
 p.lathe(cream,0,0,0,[[2.1,.1],[1.51,5.43],[0,5.43]])
 p.lathe(teal,0,0,0,[[0,5.18],[2.31,5.23],[1.71,5.97],[.27,7.19],[0,7.19]])
 p.orb(honey,0,7.32,0,.38)
 arch(p,wood,0,.14,1.86,.68,1.87,.43)
 for(const s of signs){
  p.rock(0xff92ad,s*3.3,1,0,1.6,1.3,1.6)
  p.orb(cream,s*3.7,1.64,.74,.4)
 }
 const wind=move('four canvas sails',0,4.81,2.41,(o,t)=>o.rotation.z=-.9*t)
 for(let i=0;i<4;i++){
  const a=i*PI/2
  wind.box(wood,-sin(a)*1.89,cos(a)*1.89,0,.16,3.76,.2,a)
  wind.plate(i%2?coral:cream,0,0,.09,.13,[[.12,.7],[.96,1.5],[.96,3.62],[.12,3.62]],a)
  wind.box(honey,-sin(a)*2.89+.52*cos(a),cos(a)*2.89+.52*sin(a),.23,.92,.18,.17,a)
 }
 wind.orb(honey,0,0,.25,.58)
}
const harp:Builder=(p,move)=>{
 cloud(p)
 p.pipe(honey,.4,[[-3.46,.4,0],[-3.35,5.84,0],[-1.89,7.41,0],[.43,6.86,0],[2.89,7.87,0],[3.57,6.25,0],[1.26,.24,0]])
 for(let i=0;i<7;i++){
  const x=i*.76-2.42,h=6.75+.64*Math.cos(i*1.16)
  p.beam(cream,.065,[x,.4,0],[x,h,0])
  p.add(gem,i%2?sky:coral,x,h*.61+.46*sin(i),0,.21,.55,.21)
 }
 const music=move('rising notes',0,0,0,(o,t)=>o.position.y=.37*sin(t*1.73))
 for(let i=-1;i<=1;i++){
  const x=i*3.65,y=5.26+3.21*(1-i*i)
  music.orb(teal,x,y,.9,.47,.32,.27)
  music.box(teal,x+.34,y+.61,.9,.18,1.26,.18)
  music.box(teal,x+.57,y+1.13,.9,.5,.23,.18,-.34)
 }
}
const bells:Builder=(p,move)=>{
 cloud(p)
 for(const s of signs){
  p.box(cream,s*2.35,3.58,0,.6,6.9,1.5)
  for(const y of [.72,6.27])p.box(coral,s*2.35,y,0,.99,.61,1.96)
  for(let i=0;i<3;i++)p.rock(snow,s*(3.6+.61*i),4.6+.48*i,0,1.05,.42,.65,.33*s)
 }
 p.box(wood,0,6.78,0,6.6,.56,2.12)
 p.plate(teal,0,6.74,0,3.14,[[-3.92,0],[-2.41,1.05],[0,2.55],[2.41,1.05],[3.92,0]])
 p.star(lemon,0,7.88,1.69,.77)
 const bell=move('belfry',0,6.67,0,(o,t)=>o.rotation.z=.45*sin(1.81*t))
 bell.lathe(honey,0,-.27,0,[[1.88,-3.34],[1.91,-3.03],[1.44,-2.77],[1.15,-1.04],[.7,-.62],[.27,-.48],[.21,.2],[0,.24]])
 bell.ring(lemon,0,-2.95,0,1.46,PI/2)
 bell.orb(red,0,-3.51,0,.67)
}
function floe(p:Part){
 platform(p,0x518acd,sky,snow)
 for(const s of signs)for(let i=0;i<3;i++)p.add(gem,i%2?sky:mint,s*(3.5+i*.68),.83+i*.33,0,.95,1.65+i*.58,.91,-s*(.09+i*.13))
}
const igloo:Builder=(p,move)=>{
 floe(p)
 p.orb(0xb1e7ff,0,.12,0,3.7,3.84,2.79)
 for(let j=0;j<5;j++){
  const a=.26+j*.28,r=3.59*cos(a),n=15-j*2
  for(let i=0;i<n;i++){
   const b=tau*(i+j*.5)/n
   p.box(i%3?snow:0xddf9ff,r*sin(b),3.67*sin(a),r*cos(b)*.76,tau*r/n*.95,.97,.43,0,-a,b)
  }
 }
 arch(p,0x8aceee,0,.25,2.51,1.52,2.52,2)
 arch(p,blue,0,.26,3.53,1.19,2.23,.12)
 arch(p,lemon,0,.32,3.63,.85,1.97,.14)
 p.beam(blue,.12,[1.54,.3,0],[1.54,7.38,0])
 const flag=move('expedition pennant',1.54,7.09,0,(o,t)=>o.rotation.y=.44*sin(2*t))
 flag.plate(red,0,0,0,.12,[[0,0],[1.4,.27],[3,-.13],[2.12,-.88],[2.8,-1.64],[1.4,-1.37],[0,-1.58]])
 flag.star(cream,.95,-.65,.1,.54)
}
const frost:Builder=(p,move)=>{
 floe(p)
 for(let i=0;i<=14;i++){
  const a=PI*i/14
  p.rock(i%3?sky:0xb7feff,3.24*cos(a),.31+5.65*sin(a),0,1.17,1.38,1.63,a)
  if(i%2)p.add(gem,snow,3.18*cos(a),5.46*sin(a),1.45,.26,1.38,.31)
 }
 p.beam(cream,.053,[0,4.9,0],[0,3,0])
 const flake=move('snowflake',0,3,0,(o,t)=>o.rotation.y=t*.95)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  flake.add(gem,snow,sin(a)*1.04,cos(a)*1.04,0,.33,.99,.26,-a)
  flake.orb(mint,sin(a)*1.88,cos(a)*1.88,0,.23)
 }
 flake.orb(blue,0,0,0,.61)
}
const palace:Builder=(p,move)=>{
 floe(p)
 for(let i=-1;i<=1;i++){
  const x=i*2.75,y=i?4.46:7.31
  p.lathe(0x94e2ff,x,0,0,[[1.36,.1],[1.08,y],[1.49,y+.21],[0,y+.21]],8)
  p.lathe(blue,x,y,0,[[1.59,0],[.91,.73],[.02,2.75]],8)
  p.orb(lemon,x,y+2.74,0,.28)
  for(let j=1;j<3;j++)arch(p,j%2?blue:snow,x,.14+j*1.25,1.18,.42,1.07,.15)
  p.ring(snow,x,y,0,1.54,PI/2)
 }
 p.ring(blue,0,5.4,1.23,1.13)
 p.orb(cream,0,5.4,1.15,1.07,1.07,.23)
 const clock=move('clock hands',0,5.4,1.51,(o,t)=>o.rotation.z=-t*.81)
 clock.box(night,0,.43,0,.14,.95,.14)
 clock.box(blue,.3,0,0,.6,.16,.11)
 clock.orb(honey,0,0,.08,.21)
}
function bank(p:Part){
 platform(p,0x5f4938,jade,lime)
 for(const s of signs){
  p.rock(jade,s*4.26,.55,1.32,1.89,.82,1.31)
  p.orb(coral,s*4.46,1.3,1.35,.41)
  p.orb(honey,s*4.01,1.13,1.69,.31)
 }
}
const watermill:Builder=(p,move)=>{
 bank(p)
 palm(p,3,-.62,5.23,1)
 p.box(0xbe7441,-1.62,2.17,-.27,4.38,4.27,3.11)
 for(let i=0;i<3;i++)p.box(wood,-3.46+i*1.86,2.35,1.38,.23,4.22,.21)
 for(const x of [-2.54,-.71])arch(p,lemon,x,1.75,1.35,.55,1.52,.12)
 p.plate(jade,-1.61,4.22,0,4.04,[[-2.98,0],[0,2.37],[2.98,0]])
 p.box(lime,-1.62,4.26,0,6.12,.36,4.29)
 wheel(p,1.29,2.11,2.86,2.19,move)
}
const canopy:Builder=(p,move)=>{
 bank(p)
 for(const s of signs){
  palm(p,3.54*s,-.54,5.45+s*.76,s)
  for(const z of [-.9,.9])p.beam(wood,.17,[1.51*s,.17,z],[1.51*s,4.11,z])
 }
 p.box(0xb57938,0,1.82,0,4.34,.34,2.93)
 p.lathe(jade,0,4,0,[[3.09,0],[3.21,.28],[1.2,1.23],[0,2.16]],9)
 p.lathe(lime,0,4.9,0,[[2.16,0],[1.05,.78],[0,1.67]],9)
 p.pipe(wood,.086,[[-4.12,5.07,0],[-1.1,3.33,1.8],[0,3.04,1.89],[2.94,3.45,1.66],[4.15,6.1,0]])
 lantern(move('river lantern',.12,3.14,1.93,(o,t)=>o.rotation.z=.47*sin(2*t)))
}
const cascade:Builder=(p,move,fx)=>{
 bank(p)
 const moss=0x408361,stone=0x496459
 for(let i=0;i<5;i++){
  p.box(stone,0,.89+i*1.02,0,9.67-i*1.12,1.18,4.93-i*.48)
  p.box(moss,0,1.43+i*1.02,0,9.81-i*1.12,.31,5.12-i*.48)
 }
 for(const s of signs){
  p.add(gem,honey,s*1.24,4.53,1.98,.43,.57,.31)
  palm(p,s*4.14,-.21,4.96,s)
 }
 arch(p,umber,0,3.47,1.81,.92,1.01,.64)
 // One sheet of water pouring from the shrine mouth down the stair face,
 // streaks racing down it and foam where it lands.
 const fall=[[0,3.81,2.13],[0,3.5,2.62],[0,2.23,2.96],[0,.67,3.37],[0,.3,3.82]].map(v=>new T.Vector3(...v as XYZ))
 const water=waterSheet(1.4)
 fx(liquid(ribbon(fall,u=>1.25+.5*u,()=>new T.Vector3(0,.35,1),32,.03),water.material,'falling water'),t=>water.time.value=t)
 const mist=spray({count:60,life:1.3,velocity:[0,1.2,.45],spread:.6,gravity:2.6,radius:.6,size:[.25,.8],color:[0xe6f7f6,0xbfe4e6],opacity:.32,seed:21})
 mist.points.position.set(0,.35,3.75);fx(mist.points,t=>mist.time.value=t)
 // Rings spreading across the plunge pool.
 for(let k=0;k<2;k++){
  const ring=move('plunge ripple '+k,0,.32,3.95,(o,t)=>{const u=(t*.55+k*.5)%1;o.scale.set(.5+1.6*u,1,.5+1.6*u)})
  ring.ring(0x9fd8dc,0,0,0,.9,PI/2)
 }
}

function reef(p:Part){
 platform(p,0x242d65,0x3b5173,teal)
 for(const s of signs)for(let i=0;i<3;i++){
  const x=s*(3.18+i*.74),h=2.4+.88*i+.63*s
  const c=[coral,0xe77eb3,mint][i]!
  p.pipe(c,.19,[[x,.3,.54],[x+s*.3,h*.46,.63],[x,h,.45]])
  for(const sign of signs)p.pipe(c,.13,[[x,h*.53,.61],[x+sign*.46,h*.68,.6],[x+sign*.61,h*.88,.75]])
  p.orb(cream,x,h,.5,.24)
 }
}
const jelly:Builder=(p,move)=>{
 reef(p)
 const hood=move('moon jelly',-.38,6,0,(o,t)=>{
  o.position.y=6+.67*sin(t*1.73)
  const w=1+.09*cos(t*1.73)
  o.scale.set(w,1/w,w)
 })
 hood.lathe(0xae8ff9,0,0,0,[[0,-.31],[2.88,-.31],[2.83,.63],[2.34,1.62],[1.56,2.23],[.83,2.49],[0,2.53]],18)
 for(let i=0;i<14;i++){
  const a=i*tau/14,x=sin(a),z=cos(a)
  hood.orb(i%2?mint:0xf2b3fd,2.63*x,-.27,2.63*z,.55,.47,.55)
  if(i%2)hood.pipe(i%3?0xf09edf:mint,.124,[[1.87*x,-.38,1.91*z],[1.53*x-.48,-1.79,1.42*z],[1.61*x+.41,-2.68,1.76*z],[1.58*x,-3.32-.98*sin(2*a),1.76*z]])
 }
 for(const s of signs)hood.orb(cream,s*1.1,1.44,1.97,.37)
}
const pearl:Builder=(p,move)=>{
 reef(p)
 p.orb(0xae507e,0,1.18,0,3.66,1.31,3.24)
 p.orb(0xffb8a3,0,1.72,0,3.56,1.04,3.21)
 p.orb(0xfff8cf,0,3.32,.61,1.67)
 p.orb(snow,-.51,4.19,1.92,.34)
 const fan=move('scallop hinge',0,1.79,-2.14,(o,t)=>o.rotation.x=.19+.19*sin(t*1.4))
 for(let i=-5;i<=5;i++){
  const a=i*.209
  fan.add(ball,i%2?0xf99f8b:0xe9779f,2.95*sin(a),2.95*cos(a),0,.83,3.21-.11*Math.abs(i),.61,-a)
  fan.add(ball,0xffd2a4,2.94*sin(a),2.94*cos(a),.49,.14,2.65-.09*Math.abs(i),.19,-a)
 }
}
const wreck:Builder=(p,move)=>{
 reef(p)
 p.plate(wood,0,1.45,0,3.51,[[-5.27,2.28],[-2.88,-1.12],[2.3,-1.18],[4.98,1.2],[3.11,2.08],[2.24,1.61],[.57,1.21],[-2.28,1.22]])
 p.pipe(honey,.16,[[-4.97,3.64,1.89],[-2.46,2.81,1.89],[.88,2.69,1.89],[3.36,3.61,1.89]])
 for(const x of [-2.56,-1.04,.48,2]){p.orb(night,x,1.84,1.8,.46,.46,.17);p.ring(honey,x,1.84,1.93,.49)}
 p.beam(wood,.23,[-1.07,1.96,0],[.76,9.31,0],true)
 p.box(wood,-.27,7.92,0,6.91,.31,.33,-.24)
 p.plate(0x82c6ac,-.32,7.68,.27,.18,[[-3,.81],[2.65,-.56],[1.95,-3.04],[.85,-2.37],[.3,-3.79],[-.33,-2.77],[-1.72,-3.11]])
 p.star(cream,-.78,6.31,.48,.73)
 const drift=move('rising bubbles',2.6,4.2,0,(o,t)=>{o.position.y=4.2+(t*.97)%4.5;o.scale.setScalar(.06+.91*Math.abs(sin(t*.97*PI/4.5)))})
 for(let i=0;i<4;i++)drift.ring(mint,sin(i*1.9),i*.96,.35*i,.28+.06*i)
}
function sand(p:Part){
 platform(p,0xb5522e,0xdc7135,0xffc15c)
 for(const s of signs)for(let i=0;i<3;i++)p.rock(i%2?0xe58236:0xffaf56,s*(4.13+i*.72),.63+i*.39,-.44*i,1.36,1.62+i*.41,1.4)
}
const well:Builder=(p,move)=>{
 sand(p)
 palm(p,-3,-.67,6.61,-1)
 p.lathe(0xba5633,.63,0,0,[[2.6,.1],[2.6,1.74],[2.71,1.85],[2.71,2.16],[2.05,2.16],[2.05,1.36]],12)
 p.orb(teal,.63,1.74,0,2.31,.24,2.31)
 for(const s of signs){
  p.box(wood,.63+s*2.11,3.51,0,.33,4.85,.37)
  p.ring(honey,.63+s*2.11,5.34,0,.33)
 }
 p.box(wood,.63,5.23,0,5.46,.26,.37)
 p.plate(0x1ca5a4,.63,5.51,0,2.36,[[-3.19,0],[-.22,1.95],[.22,1.95],[3.19,0]])
 const bucket=move('well bucket',.63,5.26,0,(o,t)=>o.rotation.z=.26*sin(t*1.41))
 bucket.beam(wood,.066,[0,0,0],[0,-2.01,0])
 bucket.add(reed,0xb65530,0,-2.12,0,.61,.85,.6)
 for(const y of [-1.74,-2.42])bucket.ring(honey,0,y,0,.62,PI/2)
}
const timer:Builder=(p,move)=>{
 sand(p)
 for(const s of signs){
  p.lathe(0xbf6334,3.46*s,0,0,[[1.12,0],[.83,.98],[.46,6.69],[.81,6.93],[.81,7.32],[.38,7.54],[0,8.61]],7)
  p.ring(teal,s*3.46,6.86,0,.87,PI/2)
 }
 p.box(wood,0,4.71,0,7.56,.29,.39)
 const glass=move('hourglass',0,4.71,.32,(o,t)=>{
  const cycle=(t+.62)/5.15
  o.rotation.z=PI*(Math.floor(cycle)+T.MathUtils.smootherstep(cycle%1,.64,.99))
 })
 for(const s of signs){
  glass.box(teal,0,2.41*s,0,4.29,.37,2.17)
  glass.box(honey,0,2.16*s,0,4.19,.2,2.16)
  glass.beam(wood,.113,[1.87*s,-2.22,.79],[1.87*s,2.22,.79])
 }
 glass.lathe(0xffb229,0,0,0,[[1.67,-2.06],[1.6,-1.58],[.23,-.11],[.23,.12],[1.62,1.58],[1.66,2.09]])
 glass.ring(cream,0,.02,0,.31,PI/2)
 for(const s of signs)glass.beam(lemon,.076,[-.27,s*.28,.21],[-.91,s*1.66,1.36])
}
const gate:Builder=(p,move)=>{
 sand(p)
 for(const s of signs){
  p.lathe(0xd96d3d,s*2.56,0,0,[[1.65,0],[1.26,4.17],[1.69,4.61],[1.61,5.02],[0,5.02]],7)
  for(const y of [1.31,4.14])p.ring(teal,2.56*s,y,0,1.37,PI/2)
  for(let i=0;i<4;i++)p.add(gem,i%2?teal:0x3388a4,(2.2+i*.72)*s,6.38+.27*i,0,.56,1.42,.44,-s*.74)
 }
 p.box(0xbc572a,0,5.12,0,9.79,.76,3.24)
 p.box(lemon,0,5.55,0,9.98,.25,3.31)
 p.ring(0x97362a,0,7.36,.29,2.21)
 const sun=move('meridian dial',0,7.36,.42,(o,t)=>o.rotation.z=.47*t)
 sun.orb(0xfb7126,0,0,0,1.33,1.33,.75)
 sun.orb(lemon,0,0,.45,.96,.96,.44)
 for(let i=0;i<12;i++){const a=tau*i/12;sun.add(gem,honey,1.57*sin(a),1.57*cos(a),0,.24,.57,.26,-a)}
}

function autumn(p:Part){
 platform(p,wood,0xb46433,0xee8a25)
 for(let i=-3;i<=3;i++)p.rock(i%2?red:honey,i*1.32,.32,1.46+.5*cos(i*2.3),1.2,.69,1.05)
}
function tree(p:Part,x:number,z:number,h:number){
 p.beam(wood,.62,[x,0,z],[x,h,z],true)
 for(let i=-1;i<=1;i++){
  const a=x+i*1.23,y=h-Math.abs(i)*1.17
  p.beam(wood,.31,[x,h*.41,z],[a,y,z+.61],true)
  p.rock([red,honey,0xe3651f][i+1]!,a,y,z+.62*i,1.66,1.97,1.76,.36*i)
  p.rock(i?coral:lemon,a+.45,y+.81,z+.96,1.12,.99,1.12)
 }
}
const pulley:Builder=(p,move)=>{
 autumn(p)
 for(const s of signs){
  tree(p,s*3.77,-.31,7.62+.51*s)
  p.ring(wood,s*3.77,5.83+s*.51,1.65,.72)
  p.orb(honey,s*3.77,5.83+s*.51,1.57,.58)
 }
 p.beam(wood,.089,[-3.8,5.31,1.61],[3.8,6.34,1.61])
 const basket=move('acorn cable car',0,5.82,1.65,(o,t)=>{
  o.position.x=2.59*sin(t*.83)
  o.position.y=5.82+.35*sin(t*.83)
  o.rotation.z=.16*cos(t*.83)
 })
 basket.orb(honey,0,0,0,.3)
 for(const s of signs)basket.beam(wood,.061,[0,0,0],[1.12*s,-1.44,0])
 basket.lathe(0xcd6428,0,-1.34,0,[[0,-1.37],[.98,-.91],[1.12,-.4],[1.15,0],[0,0]])
 basket.ring(cream,0,-1.41,0,1.18,PI/2)
 for(let i=-1;i<=1;i++)basket.orb(i?red:lemon,i*.62,-1.41+.28*cos(i),.19,.51)
}
const acorn:Builder=(p,move)=>{
 autumn(p)
 p.lathe(0xe88e35,0,0,0,[[1.1,0],[2.17,.97],[2.84,2.61],[2.91,4.86],[2.42,6.41],[0,6.74]])
 p.lathe(wood,0,5.44,0,[[2.72,0],[3.38,.28],[3.36,.91],[2.76,1.79],[1.46,2.53],[0,2.71]])
 p.pipe(wood,.26,[[0,8,0],[.07,8.79,0],[.62,9.14,0]])
 for(let i=0;i<16;i++)p.add(gem,0xaa5835,sin(i*tau/16)*3.26,6.36,cos(i*tau/16)*3.26,.46,.63,.39)
 arch(p,wood,0,.31,2.59,1.07,2.62,.72)
 arch(p,teal,0,.46,2.99,.72,2.19,.19)
 for(const s of signs){
  p.orb(lemon,s*1.56,4.09,2.42,.67,.67,.39)
  p.ring(wood,s*1.56,4.09,2.68,.69)
 }
 lantern(move('porch lamp',0,5.43,3.01,(o,t)=>o.rotation.z=.27*sin(t*2)))
}
const nest:Builder=(p,move)=>{
 autumn(p)
 tree(p,-1.86,-.63,8.11)
 tree(p,2.56,-1.12,6.83)
 p.beam(wood,1.21,[0,.3,0],[0,7.46,0],true)
 for(let i=0;i<10;i++){
  const a=.39*i-1.86
  p.box(0xc66b2c,1.68*sin(a),.81+i*.36,1.68*cos(a),.97,.22,1.56,0,0,a)
 }
 p.box(wood,.94,4.32,.43,5.68,.44,3.91)
 p.box(0xf1a03a,1,5.71,.61,3.29,2.51,2.84)
 p.plate(red,1,6.97,.62,3.67,[[-2.76,0],[0,2.27],[2.76,0]])
 p.orb(lemon,1,5.79,2,.79,.79,.21)
 p.ring(wood,1,5.79,2.16,.81)
 p.box(wood,1,5.81,2.2,.14,1.54,.19)
 p.box(wood,1,5.81,2.2,1.54,.14,.19)
 const vane=move('weather vane',1,9.57,.55,(o,t)=>o.rotation.y=.84*sin(1.66*t))
 p.beam(wood,.11,[1,8.27,.55],[1,9.71,.55])
 vane.plate(honey,0,0,0,.18,[[-1.42,0],[-.65,.45],[-.65,.12],[.83,.12],[1.29,.46],[1.29,-.46],[.83,-.12],[-.65,-.12],[-.65,-.45]])
}
function moonrock(p:Part){
 platform(p,night,0x72658f,0xa9a4ce)
 for(const s of signs){
  p.ring(0x7e73ae,s*3.41,.49,.61,1.04,PI/2)
  p.rock(0x7e73ae,s*3.41,.36,.65,1.07,.21,1.01)
 }
}
const planet:Builder=(p,move)=>{
 p.orb(0xe67361,0,0,0,3.74)
 for(const [y,r,c] of [[-.96,3.64,honey],[.12,3.77,0xffb882],[1.34,3.51,coral],[2.16,3.09,0xffce79]] as const)
  p.ring(c,0,y,0,r,PI/2)
 p.add(hoop,lemon,0,0,0,5.64,4.19,3.46,.06,1.31,.75)
 const orbit=move('satellite',0,0,0,(o,t)=>o.rotation.z=t*.69)
 orbit.orb(mint,5.81,0,0,.84)
 orbit.ring(teal,5.81,0,0,.88,1.14)
 orbit.star(cream,-5.2,-.35,.2,.66)
}
const observatory:Builder=(p,move)=>{
 moonrock(p)
 p.lathe(cream,0,0,0,[[3.51,0],[2.68,1.43],[2.68,4.5],[0,4.51]])
 for(const y of [1.61,4.18])p.ring(blue,0,y,0,2.78,PI/2)
 for(let i=-2;i<=2;i++)p.orb(teal,2.61*sin(i*.54),2.93,2.61*cos(i*.54),.46,.48,.41)
 p.orb(night,0,4.43,0,2.89,2.77,2.89)
 const scope=move('observatory telescope',0,5.22,.73,(o,t)=>o.rotation.z=-.86+.19*sin(t*1.14))
 scope.add(reed,blue,0,2.8,0,.82,5.76,.82)
 scope.add(reed,honey,0,5.41,0,.99,.81,.99)
 scope.orb(mint,0,5.76,0,.81,.38,.81)
 scope.ring(cream,0,3.71,0,.88,PI/2)
 p.star(lemon,-.64,5.43,2.82,.85)
}
const rocket:Builder=(p,move)=>{
 moonrock(p)
 p.lathe(snow,-1.14,0,0,[[1.48,.33],[1.11,1.23],[1.61,3.41],[1.54,5.43],[1.22,6.66],[0,6.68]])
 p.lathe(red,-1.14,6.57,0,[[1.29,0],[.94,1.18],[0,2.61]])
 p.orb(sky,-1.14,4.47,1.43,.69,.69,.44)
 p.ring(night,-1.14,4.47,1.68,.81)
 for(const s of signs)p.plate(red,-1.14,0,0,.71,[[1.16*s,1.53],[2.96*s,.49],[2.53*s,2.45],[1.23*s,3.42]])
 p.beam(blue,.26,[3.16,0,0],[3.16,4.12,0])
 const radar=move('tracking dish',3.16,3.83,0,(o,t)=>{o.rotation.y=t*.89;o.rotation.z=-.76})
 radar.lathe(0x9ccaea,0,0,0,[[.09,0],[.94,.29],[1.71,.75],[1.91,1.17],[1.79,1.21],[.86,.49],[.04,.23]])
 radar.add(reed,night,0,1,0,.11,1.7,.11)
 radar.orb(honey,0,1.85,0,.28)
}
const routes:Record<Route,[Stop,Stop,Stop]>={
 lava:[['ember mine',quarry],['basalt foundry',furnace],['fire caldera',caldera]],
 sky:[['cloud windmill',mill],['wind harp',harp],['bell garden',bells]],
 ice:[['polar station',igloo],['frost bridge',frost],['aurora palace',palace]],
 amazon:[['moss wheel',watermill],['canopy pavilion',canopy],['water temple',cascade]],
 deep:[['moon jelly',jelly],['pearl garden',pearl],['coral wreck',wreck]],
 desert:[['oasis well',well],['turning sands',timer],['winged sun gate',gate]],
 squirrel:[['hazelnut lift',pulley],['acorn lodge',acorn],['spiral treehouse',nest]],
 moon:[['apricot planet',planet],['lunar telescope',observatory],['rocket outpost',rocket]]
}
// The parent mirrors all route scenery on the return crossing. Keep the
// dioramas on the distant side of both traffic lanes, with clear silhouettes.
export function voyageVistas(parent:T.Object3D,id:Region){
 const root=group(parent)
 root.name='voyage-vistas-'+id
 const motions:((t:number)=>void)[]=[]
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
 if(id!=='home')routes[id].forEach(([name,build],i)=>{
  const x=[30,64,89][i]!
  const y=id==='deep'?-8.41:id==='sky'?3.4:id==='moon'?[14.15,10.71,7.72][i]!:0
  const set=group(root,x,y,-13.35)
  set.name=name
  set.rotation.y=i===1?-.14:i===2?.08:-.06
  if(id==='amazon')set.scale.setScalar(.85)
  const solid=assembly()
  const moving:{part:Part,name:string,at:XYZ,apply:Motion}[]=[]
  const hinge:Pivot=(name,x,y,z,apply)=>{
   const part=assembly()
   moving.push({part,name,at:[x,y,z],apply})
   return part
  }
  build(solid,hinge,(o,u)=>{set.add(o);if(u)motions.push(u)})
  solid.finish(set,name+' base',material)
  for(const {part,name,at,apply} of moving){
   const item=part.finish(set,name,material)
   item.position.set(...at)
   motions.push(t=>apply(item,t))
  }
 })
 function update(t:number){for(const motion of motions)motion(t)}
 update(0)
 return {root,update}
}
