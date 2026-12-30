import * as T from 'three'
import {group,shape} from '../pets/toys.ts'
import {shipSeats} from '../theme-park/ship-seats.ts'
type Ride='wheel'|'carousel'|'ship'
type Point=[number,number,number]
type XY=[number,number]
const {PI,sin,cos}=Math,tau=2*PI
const scarlet=0xe34d50,berry=0xa92f47,mango=0xffad37,lemon=0xffdf76,cream=0xfff2ca
const jade=0x16998b,teal=0x11666b,blue=0x4189cf,navy=0x253f60,sky=0x99e3e7
const oak=0x713838,wood=0xba6035,biscuit=0xe3934e,ink=0x2f2531
const box=new T.BoxGeometry(),button=new T.IcosahedronGeometry(1,0)
const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.63,side:T.DoubleSide})
const up=new T.Vector3(0,1,0)

// One draw per moving assembly. Preserve indexed surfaces and pack the enamel
// colours into three bytes per vertex, including each bolt and painted trim.
function assemble(parent:T.Group,name:string,paint:(part:T.Group)=>void,at=.095){
 const part=new T.Group()
 paint(part)
 part.updateMatrixWorld()
 const points:number[]=[],normals:number[]=[],colors:number[]=[],index:number[]=[]
 const v=new T.Vector3(),transform=new T.Matrix3()
 part.traverse(node=>{
  if(!(node instanceof T.Mesh))return
  const {position,normal}=node.geometry.attributes,col=node.material.color
  const offset=points.length/3
  transform.getNormalMatrix(node.matrixWorld)
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(node.matrixWorld)
   points.push(v.x,v.y,v.z)
   v.fromBufferAttribute(normal,i).applyNormalMatrix(transform)
   normals.push(v.x,v.y,v.z)
   colors.push(Math.round(255*col.r),Math.round(255*col.g),Math.round(255*col.b))
  }
  const src=node.geometry.index
  for(let i=0;i<(src?.count??position.count);i++)index.push(offset+(src?src.getX(i):i))
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
 g.setIndex(index)
 const m=new T.Mesh(g,enamel)
 m.castShadow=m.receiveShadow=true
 m.name=name
 m.userData.installAt=at
 parent.add(m)
 return m
}
function plank(p:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(p,box,c,x,y,z,w,h,d)
}
function stud(p:T.Group,c:number,x:number,y:number,z:number,r:number){
 return shape(p,button,c,x,y,z,r,r,r)
}
function strut(p:T.Group,c:number,width:number,a:Point,b:Point,d=width){
 const x=new T.Vector3(...a),y=new T.Vector3(...b),axis=y.clone().sub(x)
 const mid=x.lerp(y,.5)
 const beam=plank(p,c,mid.x,mid.y,mid.z,width,axis.length(),d)
 beam.quaternion.setFromUnitVectors(up,axis.normalize())
}
function cord(p:T.Group,c:number,r:number,points:Point[]){
 const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 return shape(p,new T.TubeGeometry(path,points.length*3,r,6),c,0,0,0)
}
function cutout(p:T.Group,c:number,points:XY[],thickness:number,z=0){
 const drawing=new T.Shape(points.map(a=>new T.Vector2(...a)))
 drawing.closePath()
 const b=Math.min(.023,thickness*.22)
 const panel=new T.ExtrudeGeometry(drawing,{depth:thickness,bevelSize:b,bevelThickness:b,bevelSegments:1})
 return shape(p,panel,c,0,0,z-thickness*.5)
}
function star(p:T.Group,c:number,x:number,y:number,z:number,r:number){
 const panel=cutout(p,c,Array.from({length:10},(_,i)=>{
  const a=i*PI/5,d=i%2?.52*r:r
  return [x+sin(a)*d,y+cos(a)*d]
 }),r*.26,z)
 return panel
}
function ring(p:T.Group,c:number,x:number,y:number,z:number,r:number,w:number){
 return shape(p,new T.TorusGeometry(r,w,6,40),c,x,y,z)
}
function lathe(p:T.Group,c:number,rows:XY[],n=40,start=0,arc=tau){
 const path=rows.map(point=>new T.Vector2(...point))
 return shape(p,new T.LatheGeometry(path,n,start,arc),c,0,0,0)
}
function anchor(parent:T.Group,x:number,y:number,z:number){
 const seat=group(parent,x,y,z)
 seat.name='ride-seat'
 return seat
}
function steps(p:T.Group,z:number){
 for(let i=0;i<3;i++){
  const h=(3-i)*.08
  plank(p,wood,0,h*.5,z+i*.26,2.54,h,.27)
  plank(p,biscuit,0,h,z+i*.26,2.6,.041,.255)
 }
 for(const s of [-1,1]){
  for(let i=0;i<2;i++)plank(p,teal,1.27*s,.38,z+i*.54,.071,.76,.078)
  strut(p,mango,.08,[1.27*s,.86,z-.1],[1.27*s,.73,z+.68])
 }
}
function gondola(p:T.Group,c:number){
 const tub:XY[]=[[-.71,-1.18],[-.68,-1.67],[-.51,-1.8],[.51,-1.8],[.68,-1.67],[.71,-1.18]]
 plank(p,oak,0,-1.704,0,1.32,.134,1.17)
 for(const s of [-1,1]){
  cutout(p,c,tub,.078,s*.575)
  plank(p,cream,0,-1.214,s*.578,1.43,.074,.115)
  star(p,lemon,0,-1.469,s*.637,.158)
  for(const x of [-.49,.49])stud(p,cream,x,-1.476,s*.634,.051)
  plank(p,c,.642*s,-1.436,0,.075,.492,1.11)
  for(const z of [-.5,.5])strut(p,mango,.051,[.61*s,-1.2,z],[.54*s,-.184,z])
 }
 const roof:XY[]=[[-.78,-.21],[-.7,-.094],[-.39,-.024],[.4,-.024],[.7,-.094],[.78,-.21]]
 cutout(p,c,roof,1.32)
 plank(p,cream,0,-.211,0,1.56,.047,1.34)
 stud(p,mango,0,0,.655,.105)
}
function wheel(root:T.Group){
 const y=5.73,r=3.55
 assemble(root,'wheel-station',p=>{
  plank(p,teal,0,.105,0,7.86,.21,3.47)
  for(let i=0;i<13;i++)plank(p,i%2?biscuit:0xf2bd7c,(i-6)*.59,.23,0,.573,.07,3.29)
  steps(p,1.82)
 })
 assemble(root,'wheel-braces',p=>{
  for(const s of [-1,1]){
   const z=1.08*s
   for(const side of [-1,1]){
    const x=2.94*side
    plank(p,navy,x,.38,z,.68,.25,.56)
    strut(p,teal,.246,[x,.37,z],[0,y,z])
    strut(p,jade,.086,[x,.53,z+.14],[0,y,z+.14])
    for(let i=0;i<6;i++)stud(p,cream,x*(1-i*.158),.52+i*.819,z+.206,.058)
   }
   ring(p,mango,0,y,z,.45,.092)
  }
  plank(p,navy,0,y,0,.34,.34,2.57)
  star(p,scarlet,0,y,1.285,.59)
  star(p,lemon,0,y,1.398,.32)
 },.435)
 const rotor=group(root,0,y)
 assemble(rotor,'wheel-lattice',p=>{
  for(const z of [-.79,.79]){
   ring(p,scarlet,0,0,z,r,.075)
   ring(p,lemon,0,0,z,r-.29,.045)
   ring(p,sky,0,0,z,1.16,.072)
   for(let i=0;i<8;i++){
    const a=i*tau/8,x=r*sin(a),h=-r*cos(a)
    for(const s of [-1,1]){
     const b=a+s*PI/8
     strut(p,jade,.067,[1.16*sin(b),-1.16*cos(b),z],[x,h,z])
     stud(p,cream,r*sin(b),-r*cos(b),z,.089)
    }
    strut(p,teal,.1,[0,0,z],[x,h,z])
    if(z>0)plank(p,mango,x,h,0,.117,.117,1.77)
    stud(p,mango,x,h,z,.148)
   }
  }
 },.898)
 const cabins=[scarlet,mango,jade,blue,0xd875ae,0x69a756,0x9368b9,0xe96f35].map((c,i)=>{
  const a=tau*i/8,cabin=group(rotor,r*sin(a),-r*cos(a))
  assemble(cabin,'gondola-'+i,p=>gondola(p,c),1.274+i*.179)
  return cabin
 })
 const seats=[0,2,4,6].map(i=>anchor(cabins[i]!,0,-1.636,0))
 const seat=seats[0]!
 function tick(t:number){
  rotor.rotation.z=t*tau/24
  for(const cabin of cabins)cabin.rotation.z=-rotor.rotation.z
 }
 return {seat,seats,tick}
}

function pony(p:T.Group,coat:number,silk:number){
 // Chest, curved neck, ears and muzzle share one carved silhouette.
 cutout(p,coat,[[-.73,.02],[-.69,.26],[-.46,.36],[-.13,.31],[.17,.33],[.41,.82],
  [.64,1.01],[.69,.86],[.83,.96],[.87,.79],[1.12,.55],[1.05,.4],[.78,.43],[.65,.53],
  [.58,.09],[.44,-.086],[.17,-.157],[-.26,-.142],[-.55,-.112]],.385)
 cutout(p,oak,[[-.58,.29],[-.84,.29],[-1.08,.101],[-1.17,-.18],[-1.31,-.3],[-1.05,-.29],
  [-1.11,-.425],[-.85,-.294],[-.72,-.09],[-.72,.037]],.167)
 cutout(p,oak,[[.54,.96],[.265,.822],[.085,.66],[.176,.65],[.025,.451],[.13,.48],[.046,.26],[.33,.352],[.607,.848]],.404)
 for(const s of [-1,1]){
  const z=s*.158
  // Stagger the near and far legs in a galloping pose.
  for(const d of [-1,1]){
   const top:Point=[d*.428,.032,z]
   const knee:Point=[d*.58+.17*s,d*s>0?-.123:-.321,z]
   const hoof:Point=[d*.59+.25*s,d*s>0?-.438:-.633,z]
   strut(p,coat,.168,top,knee,.122)
   strut(p,coat,.118,knee,hoof)
   plank(p,oak,hoof[0],hoof[1],z,.18,.115,.14).rotation.z=-.21*s
  }
  cutout(p,silk,[[-.455,.328],[-.37,.025],[-.092,-.062],[.185,.04],[.223,.334]],.044,.218*s)
  star(p,lemon,-.112,.148,.261*s,.106)
  stud(p,ink,.787,.717,.211*s,.048)
  stud(p,oak,1.036,.508,.21*s,.026)
  strut(p,silk,.047,[.964,.69,.22*s],[.844,.45,.22*s])
  cord(p,silk,.022,[[.925,.502,.232*s],[.77,.278,.28*s],[.205,.342,.222*s]])
  stud(p,lemon,.881,.509,.23*s,.045)
 }
 plank(p,oak,-.084,.354,0,.591,.084,.54)
}
function carousel(root:T.Group){
 assemble(root,'carousel-dais',p=>{
  lathe(p,teal,[[.001,0],[3.79,0],[3.94,.106],[3.91,.235],[3.69,.32],[.001,.32]])
  ring(p,lemon,0,.211,0,3.9,.061).rotation.x=PI/2
  steps(p,4.01)
 })
 const floor=group(root)
 assemble(floor,'carousel-drum',p=>{
  lathe(p,biscuit,[[3.64,.319],[3.68,.39],[3.57,.463],[.001,.463]])
  lathe(p,scarlet,[[1.06,.44],[1.02,.644],[.86,.8],[.705,1.04],[.705,3.62],[.81,3.8],[1.18,4.07],[1.13,4.41]])
  for(const y of [.64,1.03,3.58,3.98]){
   ring(p,lemon,0,y,0,y<.8||y>3.8?.98:.71,.068).rotation.x=PI/2
  }
  for(let i=0;i<8;i++){
   const side=group(p)
   side.rotation.y=i*tau/8
   plank(side,mango,0,2.302,.708,.047,2.519,.067)
   star(side,lemon,.264,2.302,.683,.142)
  }
 },.41)
 assemble(floor,'striped-canopy',p=>{
  const canopy=group(p,0,.85)
  // A high peak, curved striped panels and a scalloped edge around the eaves.
  for(let i=0;i<18;i++){
   const a=i*tau/18,c=i%2?scarlet:cream
   lathe(canopy,c,[[3.93,3.36],[3.87,3.611],[2.88,3.943],[1.87,4.32],[.82,4.923],[.13,5.44]],4,a,tau/18+.0002)
   const fascia=group(canopy)
   fascia.rotation.y=a+PI/18
   cutout(fascia,c,[[-.68,3.414],[-.633,3.224],[-.404,3.052],[0,2.957],[.392,3.053],[.634,3.225],[.68,3.414]],.086,3.835)
   star(fascia,i%2?lemon:scarlet,0,3.216,3.903,.135)
   stud(fascia,lemon,.661,3.218,3.834,.081)
   strut(fascia,wood,.069,[0,3.247,.85],[0,3.428,3.841])
  }
  ring(canopy,mango,0,3.42,0,3.913,.066).rotation.x=PI/2
  lathe(canopy,jade,[[.545,5.214],[.43,5.457],[.205,5.571],[.001,5.595]],18)
  plank(canopy,mango,0,5.812,0,.083,1.036,.083)
  cutout(canopy,scarlet,[[.02,6.207],[.982,6.044],[.634,5.927],[.829,5.785],[.02,5.84]],.04)
  star(canopy,lemon,0,6.32,0,.215)
 },2.49)
 const mounts=[scarlet,blue,jade,0xee8588,0x7853ad,0x3972ba].map((silk,i)=>{
  const frame=group(floor)
  frame.rotation.y=i*tau/6
  const horse=group(frame,0,0,2.526)
  assemble(frame,'brass-pole-'+i,p=>{
   plank(p,mango,.25,2.609,2.52,.058,4.34,.059)
   for(const y of [.5,4.15])stud(p,lemon,.25,y,2.52,.12)
  },.742+i*.254)
  assemble(horse,'painted-pony-'+i,p=>pony(p,[cream,0xeea757,0xffcfc1][i%3]!,silk),.921+i*.254)
  return horse
 })
 const seats=[0,1,3,4].map(i=>anchor(mounts[i]!,-.096,.395,0))
 seats.forEach(s=>s.rotation.y=PI/2)
 const seat=seats[0]!
 function tick(t:number){
  floor.rotation.y=t*tau/12
  mounts.forEach((m,i)=>m.position.y=1.438+.195*sin(4*floor.rotation.y+i*PI))
 }
 return {seat,seats,tick}
}

// Each station gives the distance from midships, beam at the waterline,
// and sheer. The keel and gunwales taper up together towards both ends.
function longboat(p:T.Group){
 const half=[[0,.917,0],[.87,.879,.016],[1.51,.754,.103],[1.947,.527,.319],[2.285,.32,.628],[2.59,.057,1.196]] as const
 const frames=[...half.slice(1).reverse().map(([x,w,y])=>[-x,w,y] as const),...half]
 const section=[[.046,-.624],[.531,-.512],[.792,-.31],[.946,-.078],[1,.149],[.98,.228]] as const
 for(const s of [-1,1]){
  for(let i=1;i<section.length;i++){
   const points:number[]=[],index:number[]=[]
   frames.forEach(([x,w,y],j)=>{
    for(const [u,h] of [section[i-1]!,section[i]!])points.push(x,h+y,s*w*u)
    const k=j*2
    if(j)index.push(k-2,k-1,k,k,k-1,k+1)
   })
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setIndex(index)
   g.computeVertexNormals()
   shape(p,g,[navy,oak,wood,biscuit,berry,mango][i]!,0,0,0)
  }
  cord(p,lemon,.048,frames.map(([x,w,y])=>[x,y+.222,w*s]))
  for(let i=-2;i<=2;i++){
   const x=i*.63,z=(.93-.069*x*x)*s
   const shield=group(p,x,.039+.05*x*x,z)
   shield.rotation.y=.18*x*s
   cutout(shield,i%2?teal:scarlet,[[-.231,.218],[.23,.218],[.198,-.075],[0,-.281],[-.191,-.078]],.074)
   star(shield,lemon,0,.021,s*.079,.146)
   stud(shield,cream,0,.026,s*.114,.052)
  }
  // Curled golden figureheads and inlaid eyes.
  const bow=group(p)
  bow.scale.x=s
  cutout(bow,mango,[[2.15,.266],[2.33,.976],[2.173,1.368],[2.358,1.728],[2.523,1.548],
   [2.81,1.658],[2.737,1.445],[3.033,1.304],[2.98,1.124],[2.672,1.18],[2.495,1.094],[2.55,.783]],.166)
  for(const face of [-1,1])stud(bow,ink,2.57,1.364,face*.117,.061)
  cord(bow,lemon,.045,[[2.195,.697,.09],[1.707,.515,.473],[1.226,.462,.695],[.759,.458,.775]])
  cord(bow,lemon,.045,[[2.195,.697,-.09],[1.707,.515,-.473],[1.226,.462,-.695],[.759,.458,-.775]])
  for(const z of [-.74,.74])plank(bow,teal,.758,.226,z,.083,.49,.083)
  plank(bow,wood,.861,.279,0,.242,.088,1.57)
  plank(bow,wood,1.249,.379,0,.132,.236,1.499)
 }
 for(let i=-7;i<=7;i++){
  const u=Math.abs(i)/7
  plank(p,i%2?biscuit:0xe6a257,.268*i,-.048+.29*u**5,0,.263,.089,1.589-.664*u**3)
 }
 for(const z of [-.766,.766])plank(p,lemon,0,.47,z,1.52,.068,.067)
}
function ship(root:T.Group){
 const y=5.768,drop=4.59
 assemble(root,'ship-jetty',p=>{
  plank(p,teal,0,.084,0,8.58,.168,3.78)
  for(let i=-8;i<=8;i++)plank(p,i%2?wood:biscuit,.49*i,.186,0,.483,.076,3.716)
  steps(p,2.017)
 })
 assemble(root,'ship-braces',p=>{
  for(const s of [-1,1]){
   for(const side of [-1,1]){
    const x=side*3.74,z=1.372*s
    plank(p,navy,x,.415,z,.766,.417,.65)
    strut(p,teal,.286,[x,.453,z],[0,y,z])
    for(let i=0;i<7;i++){
     const k=i/7
     stud(p,lemon,x*(1-k),.524+(y-.524)*k,z+.169*s,.067)
    }
   }
   strut(p,mango,.136,[-1.201,y-1.626,1.366*s],[1.201,y-1.626,1.366*s])
  }
 },.517)
 assemble(root,'ship-axle',p=>{
  plank(p,navy,0,y,0,.27,.27,3.23)
  ring(p,mango,0,y,1.631,.424,.08)
  for(let i=0;i<8;i++){
   const a=tau*i/8
   strut(p,biscuit,.093,[0,y,1.573],[.603*sin(a),y+.603*cos(a),1.573])
   stud(p,mango,.6*sin(a),y+.6*cos(a),1.573,.085)
  }
  star(p,lemon,0,y,1.75,.289)
 },1.036)
 const swing=group(root,0,y)
 assemble(swing,'golden-longboat',p=>longboat(group(p,0,-drop)),1.65)
 assemble(swing,'ship-suspension',p=>{
  for(const z of [-.658,.658]){
   for(const s of [-1,1]){
    strut(p,navy,.099,[0,0,z],[s*1.47,-drop+.047,z])
    strut(p,mango,.047,[0,-.074,z+.072],[s*1.47,-drop+.115,z+.072])
    stud(p,mango,s*1.46,-drop+.112,z,.146)
   }
   cord(p,cream,.02,[[-.764,-2.327,z],[0,-2.443,z],[.764,-2.327,z]])
   for(let i=-2;i<=2;i++){
    const x=i*.292,h=-2.432+.18*x*x
    cutout(p,i%2?lemon:scarlet,[[x-.116,h],[x+.116,h],[x,h-.214]],.02,z)
   }
  }
 },2.365)
 const seats=shipSeats(swing,-drop)
 function tick(t:number){
  swing.rotation.z=.844*sin(t*tau/4.51)
 }
 return {seat:seats[0]!,seats,tick}
}

export const constructionSeconds=3.6
const releaseAt=2.99
function barriers(p:T.Group){
 for(const side of [-1,1]){
  const tower=group(p,5.11*side,0,-2.63),x=0
  tower.rotation.y=side*PI*.5
  // Two short scaffold towers with cross braces, toe boards and ladder rungs.
  for(const z of [-1.84,-.24]){
   plank(tower,navy,x,.065,z,.378,.126,.381)
   plank(tower,cream,x,2.198,z,.079,4.396,.079)
   stud(tower,mango,x,4.443,z,.139)
  }
  for(let j=0;j<2;j++){
   const y=.19+1.84*j
   for(const dir of [-1,1])strut(tower,mango,.07,[x,y,-1.04+.8*dir],[x,y+1.79,-1.04-.8*dir])
   plank(tower,biscuit,x,y+1.81,-1.04,.63,.101,1.938)
  }
  for(let i=0;i<6;i++)plank(tower,teal,x,.29+i*.286,-1.04,.091,.063,1.582)
  // Candy-striped trestles leave the centre staircase clear.
  const fence=group(p,side*2.681,0,3.66)
  fence.rotation.y=.166*side
  for(const foot of [-.892,.892]){
   for(const dir of [-1,1])strut(fence,teal,.125,[foot,.056,dir*.308],[foot,.949,0])
   stud(fence,mango,foot,1.093,0,.122)
  }
  plank(fence,cream,0,.757,0,2.41,.413,.167)
  for(let i=-2;i<=2;i++)plank(fence,scarlet,i*.427,.755,.089,.209,.355,.032).rotation.z=-.358
  const cone=group(p,side*4.081,.012,2.517)
  plank(cone,berry,0,.061,0,.57,.122,.57)
  lathe(cone,0xf7732d,[[.22,.116],[.06,.766],[0,.766]],8)
  lathe(cone,cream,[[.162,.38],[.134,.495]],8)
 }
}

function worksite(root:T.Group){
 const jobs:{part:T.Mesh,start:number,socket:T.Vector3}[]=[]
 root.traverse(node=>{
  if(!(node instanceof T.Mesh)||node.userData.installAt===undefined)return
  node.geometry.computeBoundingBox()
  const bounds=node.geometry.boundingBox!
  const socket=bounds.getCenter(new T.Vector3())
  socket.y=bounds.min.y+.19
  socket.z=bounds.max.z
  // Work in ride space, regardless of which pad the owner chose.
  for(let p=node.parent;p&&p!==root;p=p.parent){
   p.updateMatrix()
   socket.applyMatrix4(p.matrix)
  }
  jobs.push({part:node,start:node.userData.installAt,socket})
 })
 const site=new T.Group()
 site.name='construction-site'
 const rails=assemble(site,'work-rails',barriers)
 const sparks=new T.InstancedMesh(button,new T.MeshBasicMaterial({toneMapped:false}),96)
 sparks.name='assembly-sparks'
 sparks.frustumCulled=false
 sparks.instanceMatrix.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<sparks.count;i++)sparks.setColorAt(i,new T.Color([lemon,cream,mango,scarlet][i%4]!))
 site.add(sparks)
 const particle=new T.Object3D()
 function burst(x:number,y:number,z:number,age:number,final=false){
  const n=final?32:10
  if(age<=0||age>=1)return
  for(let i=0;i<n;i++){
   const a=tau*i/n,h=1+.253*sin(i*37),reach=age*(final?2.25:1.11)*h
   const size=(final?.121:.082)*sin(PI*age)
   particle.position.set(x+cos(a)*reach,y+(final?6:3)*age*(1-age)*h,z+sin(a)*reach)
   particle.scale.set(.67*size,1.67*size,size)
   particle.rotation.set(age*9,a,age*7+i)
   particle.updateMatrix()
   sparks.setMatrixAt(sparks.count++,particle.matrix)
  }
 }
 function show(age:number){
  if(!site.parent)root.add(site)
  const clearing=T.MathUtils.smoothstep(age,releaseAt-.06,releaseAt+.395)
  rails.position.y=-4.62*clearing
  rails.visible=clearing<1
  sparks.count=0
  for(const {part,start,socket} of jobs){
   const u=T.MathUtils.clamp((age-start)/.35,0,1)
   part.visible=u>0
   // Lower each rigid unit, touch down, then settle after a small bounce.
   const landing=Math.min(1,u/.81)
   part.position.y=u===1?0:1.34*(1-landing*landing)+.047*sin(PI*Math.max(0,u-.81)/.19)
   burst(socket.x,socket.y,socket.z,(age-start-.281)/.413)
  }
  for(const side of [-1,1])burst(3.08*side,2.29,1.996,(age-releaseAt+.132)/.721,true)
  sparks.instanceMatrix.needsUpdate=true
 }
 function finish(){
  if(!site.parent)return
  root.remove(site)
  for(const {part} of jobs){part.visible=true;part.position.y=0}
 }
 return {show,finish}
}

export function parkRide(parent:T.Object3D,kind:Ride){
 const root=group(parent)
 root.name='park-'+kind
 const {tick:move,seat,seats}=kind==='wheel'?wheel(root):kind==='carousel'?carousel(root):ship(root)
 let site:ReturnType<typeof worksite>|undefined,started=0
 function tick(t:number,building?:number,aboard?:number){
  if(building!==undefined){
   started=t-building+releaseAt
   if(building<constructionSeconds){
    move(0)
    site??=worksite(root)
    site.show(building)
    if(building<=releaseAt)return
   }else site?.finish()
  }else site?.finish()
  move(aboard??Math.max(0,t-started))
 }
 tick(0)
 return {root,tick,seat,seats}
}
