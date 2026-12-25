import * as T from 'three'
import type {IslandId} from '../world/islands.ts'

// Five small plants for every voyage island, modelled in player metres: a grass,
// a leafy heart, a flower, a local curiosity and a group of stones. They are
// folded leaves and soft low meshes, so no island borrows another one's flower.
const {sin,cos,PI}=Math,tau=PI*2
type Paint=readonly [low:number,high:number]
function plant(){
 const position:number[]=[],normal:number[]=[],color:number[]=[],flex:number[]=[],glow:number[]=[],index:number[]=[]
 const low=new T.Color(),high=new T.Color(),tint=new T.Color(),p=new T.Vector3(),n=new T.Vector3()
 const m=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),e=new T.Euler()
 function vertex(x:number,y:number,z:number,nx:number,ny:number,nz:number,t:number,soft:number,light:number,shade=1){
  position.push(x,y,z)
  const l=Math.hypot(nx,ny,nz)||1
  normal.push(nx/l,ny/l,nz/l)
  tint.copy(low).lerp(high,Math.min(1,Math.max(0,t))).multiplyScalar(shade)
  color.push(tint.r,tint.g,tint.b);flex.push(soft*Math.max(0,y)**1.6);glow.push(light)
  return position.length/3-1
 }
 // A leaf folded along its midrib that arches out of the crown and may droop.
 function leaf([a,b]:Paint,angle:number,reach:number,rise:number,width:number,droop=0,{x=0,z=0,y=0,belly=.45,light=0,steps=4}={}){
  low.setHex(a);high.setHex(b)
  const dx=cos(angle),dz=sin(angle),start=position.length/3
  for(let k=0;k<=steps;k++){
   const t=k/steps,r=reach*(.12+.88*t)*t**.35,h=y+rise*(t-droop*t*t*t)
   const w=k===steps?0:width*Math.sin(PI*Math.min(1,.16+t*(1-belly)*1.25+belly*t*t*.6))
   for(const s of [-1,0,1])vertex(x+dx*r-dz*w*s,h+(s?w*.32:0),z+dz*r+dx*w*s,-dx*.35-dz*s*.3,1,-dz*.35+dx*s*.3,.12+t*.88,1,light*t,s?1-.07*(s+1):1.08)
   if(k)for(const s of [0,1]){
    const i=start+(k-1)*3+s
    index.push(i,i+1,i+3,i+1,i+4,i+3)
   }
  }
 }
 function solid(geo:T.BufferGeometry,[a,b]:Paint,x:number,y:number,z:number,w:number,h=w,d=w,turn:readonly [number,number,number]=[0,0,0],{light=0,soft=.6,from=-1,to=1}={}){
  low.setHex(a);high.setHex(b)
  m.compose(p.set(x,y,z),q.setFromEuler(e.set(turn[0],turn[1],turn[2])),n.set(w,h,d));nm.getNormalMatrix(m)
  const at=geo.attributes.position!,dir=geo.attributes.normal!,start=position.length/3
  for(let i=0;i<at.count;i++){
   const t=(at.getY(i)-from)/(to-from)
   p.fromBufferAttribute(at,i).applyMatrix4(m);n.fromBufferAttribute(dir,i).applyMatrix3(nm)
   vertex(p.x,p.y,p.z,n.x,n.y,n.z,t,soft,light)
  }
  if(geo.index)for(let i=0;i<geo.index.count;i++)index.push(start+geo.index.getX(i))
  else for(let i=0;i<at.count;i++)index.push(start+i)
 }
 const ball=new T.SphereGeometry(1,8,5),bud=new T.SphereGeometry(1,6,4),stalk=new T.CylinderGeometry(.8,1,2,5,1,true)
 const stem=(c:number,x:number,z:number,h:number,r=.013)=>solid(stalk,[c,c],x,h/2,z,r,h/2,r)
 // Petals dish upwards around a button heart.
 function bloom(petal:Paint,heart:number,x:number,y:number,z:number,size:number,count=5,{cup=.25,light=0,tip=.62,lean=0}={}){
  for(let i=0;i<count;i++){
   const a=i*tau/count+x*9,dx=cos(a),dz=sin(a),lift=cup*size,start=position.length/3
   low.setHex(petal[0]);high.setHex(petal[1])
   const at=(r:number,s:number,h:number,t:number)=>vertex(x+(dx*r-dz*s)*size,y+h*lift+lean*dx*r*size,z+(dz*r+dx*s)*size,-dx*cup,1,-dz*cup,t,1,light)
   at(.1,0,.1,0);at(tip,-.34,.72,.7);at(tip,.34,.72,.7);at(1,-.13,1,1);at(1,.13,1,1)
   index.push(start,start+2,start+1,start+1,start+2,start+3,start+2,start+4,start+3)
  }
  solid(bud,[heart,heart],x,y+.1*size,z,.24*size,.16*size,.24*size,[0,0,0],{light:light*.6,soft:1})
 }
 function mushroom(cap:Paint,foot:number,x:number,z:number,size:number,light=0){
  solid(stalk,[foot,foot],x,size*.42,z,size*.17,size*.44,size*.17)
  solid(dome,cap,x,size*.7,z,size*.62,size*.5,size*.62,[.1*sin(x*30),0,.12*cos(z*30)],{light,from:0})
  solid(dome,[foot,foot],x,size*.72,z,size*.56,-size*.1,size*.56,[0,0,0],{from:0})
 }
 const dome=new T.SphereGeometry(1,10,4,0,tau,0,PI/2)
 // Clipped crystals keep crisp faces; everything that grows stays soft.
 const gem=new T.CylinderGeometry(.62,1,2,6,1).toNonIndexed(),point=new T.ConeGeometry(.62,.8,6,1).toNonIndexed()
 gem.computeVertexNormals();point.computeVertexNormals()
 function crystal(paint:Paint,x:number,z:number,r:number,h:number,lean:number,turn:number,light=0){
  const tilt=[lean*sin(turn),turn,lean*cos(turn)] as const
  solid(gem,paint,x,h*.36,z,r,h*.42,r,tilt,{light,soft:0})
  const up=new T.Vector3(0,h*.42+r*.0+.4*h*.4,0).applyEuler(new T.Euler(...tilt))
  solid(point,[paint[1],paint[1]],x+up.x,h*.36+up.y,z+up.z,r,h*.4,r,tilt,{light:light*1.3,soft:0})
 }
 function pebbles(paints:readonly Paint[],size=1){
  const lay=[[0,0,.24],[.27,.1,.16],[-.2,.19,.13],[.08,-.24,.11],[-.24,-.11,.09]] as const
  lay.forEach(([x,z,r],i)=>solid(ball,paints[i%paints.length]!,x*size,r*.3*size,z*size,r*size*1.12,r*size*.66,r*size*.9,[.12*cos(i),i*1.7,.1*sin(i*2)],{soft:0}))
 }
 function tuft(paint:Paint,count:number,reach:number,rise:number,width:number,droop=.18,light=0){
  for(let i=0;i<count;i++){
   const a=i*2.4,k=1-.055*i
   leaf(paint,a,reach*k,rise*(.62+.38*cos(i*4.6)**2)*(1+.03*i),width,droop,{light,belly:.2,steps:3})
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.setAttribute('flex',new T.Float32BufferAttribute(flex,1))
  geo.setAttribute('glow',new T.Float32BufferAttribute(glow,1))
  geo.setIndex(index)
  for(const g of [ball,bud,stalk,dome,gem,point])g.dispose()
  return geo
 }
 return {leaf,solid,stem,bloom,mushroom,crystal,pebbles,tuft,finish,ball,bud,dome}
}
type Kit=ReturnType<typeof plant>
const spots=(count:number,r:number)=>Array.from({length:count},(_,i)=>[r*Math.sqrt((i+.2)/count)*cos(i*2.4),r*Math.sqrt((i+.2)/count)*sin(i*2.4),i] as const)
// A little bunch of stems, each with its own height, over a few basal leaves.
function posy(k:Kit,leafy:Paint,petals:readonly Paint[],heart:number,{count=5,height=.42,size=.13,petal=5,cup=.25,light=0,wide=.2}={}){
 for(let i=0;i<5;i++)k.leaf(leafy,i*2.4+.6,.29,.21,.062,.3,{steps:3})
 for(const [x,z,i] of spots(count,wide)){
  const h=height*(.72+.28*cos(i*2.1)**2)
  k.stem(leafy[0],x,z,h)
  k.bloom(petals[i%petals.length]!,heart,x,h,z,size*(.86+.2*sin(i*1.7)**2),petal,{cup,light})
 }
}
function fern(k:Kit,paint:Paint,fronds:number,reach:number,rise:number,light=0){
 for(let i=0;i<fronds;i++){
  const a=i*2.4,len=reach*(1-.07*i),h=rise*(.8+.2*cos(i*3)),dx=cos(a),dz=sin(a)
  k.leaf(paint,a,len,h,.022,.34,{light})
  for(let j=1;j<7;j++)for(const s of [-1,1]){
   const t=j/7,r=len*(.12+.88*t)*t**.35,size=.17*(1-t*.72)
   k.leaf(paint,a+s*1.15,size,.02,.034,1.4,{x:dx*r,z:dz*r,y:h*(t-.34*t*t*t)+.012,steps:2,light})
  }
 }
}
const recipes:Record<IslandId,((k:Kit)=>void)[]>={
 // Mint lawns, bell flowers and dandelion clouds.
 sky:[
  k=>k.tuft([0x4fa767,0xd3f0a0],8,.27,.36,.053),
  k=>{
   for(let i=0;i<7;i++)k.leaf([0x46a487,0xb4ecc6],i*2.4,.36,.3,.085,.45)
   for(const [x,z,i] of spots(3,.15)){k.stem(0x5aa77a,x,z,.5+.07*i);for(let j=0;j<4;j++)k.solid(k.bud,[0xffffff,0xfff3fb],x+.06*cos(j*1.6),.53+.07*i+.03*sin(j*2),z+.06*sin(j*1.6),.075)}
  },
  k=>posy(k,[0x4fa26a,0xa9e08c],[[0xffe3f1,0xffffff],[0xffc4de,0xfff0f6],[0xd9dcff,0xffffff]],0xffd45c,{petal:6}),
  k=>{for(const [x,z,i] of spots(4,.18)){const h=.4+.1*cos(i*2);k.leaf([0x4c9c72,0x9fdc9c],i*2.4,.2,.26,.04,.2);k.stem(0x5aa77a,x,z,h);for(let j=0;j<3;j++)k.solid(k.bud,[0xb9a4f2,0x8d7ce0],x+.055*cos(j*2.1),h-.085*j,z+.055*sin(j*2.1),.05,.075,.05,[0,0,0])}},
  k=>k.pebbles([[0xb3b7ce,0xf0f1fa],[0xc9c5dc,0xffffff],[0xd8c5a6,0xfff1d4]])
 ],
 // Ash grass with live tips, fire lilies and split obsidian.
 lava:[
  k=>k.tuft([0x3b2330,0xc4533a],7,.25,.37,.046,.12,.28),
  k=>{for(let i=0;i<9;i++)k.leaf([0x44202e,0xa8323a],i*2.4,.36-.015*i,.3+.02*i,.075,.35,{light:.12})},
  k=>posy(k,[0x5a2c34,0xc0523c],[[0xff5a1f,0xffc24a],[0xff3d24,0xff9a38]],0xffe88a,{count:4,height:.45,size:.16,petal:6,cup:.85,light:.5}),
  k=>{for(const [x,z,i] of spots(4,.2))k.crystal([0x2a1f2f,i%2?0x6b3f5c:0xff7a35],x,z,.075-.008*i,.46-.07*i,.16+.1*i,i*2.4,i%2?0:.55)},
  k=>k.pebbles([[0x2f2430,0x75566a],[0x3a2a35,0x8c6070],[0x4a2a2c,0xa85a48]],1.12)
 ],
 // Frosted sedge, snowdrops and stones under small caps of snow.
 ice:[
  k=>k.tuft([0x6ea7b4,0xf4fdff],7,.24,.33,.046),
  k=>{for(let i=0;i<8;i++)k.leaf([0x5f93b8,0xe2f6ff],i*2.4,.3,.27,.065,.3);for(const [x,z,i] of spots(5,.16))k.solid(k.ball,[0x4a6fc4,0x9cc4ff],x,.2+.05*sin(i*2),z,.042)},
  k=>{
   for(let i=0;i<6;i++)k.leaf([0x5c9f98,0xbfe9d8],i*2.4,.19,.27,.03,.1,{steps:3})
   for(const [x,z,i] of spots(5,.17)){const h=.33+.07*cos(i*2);k.stem(0x6fae9c,x,z,h);k.bloom([[0xdff0ff,0xffffff],[0xbcd6ff,0xf4f8ff]][i%2] as unknown as Paint,0xf7d67a,x,h,z,.115,5,{cup:.5})}
  },
  k=>{for(const [x,z,i] of spots(5,.2))k.crystal([0x5aaede,0xe4faff],x,z,.07-.006*i,.44-.06*i,.12+.1*i,i*2.4,.12)},
  k=>{k.pebbles([[0x6f8dac,0xb9d0e2],[0x7f9cba,0xcfe2ef]],1.1);k.solid(k.dome,[0xf2fbff,0xffffff],0,.12,0,.23,.09,.19,[0,.4,0],{from:0,soft:0});k.solid(k.dome,[0xf2fbff,0xffffff],.29,.075,.11,.15,.06,.12,[0,.9,0],{from:0,soft:0})}
 ],
 // Ferns, broad split leaves and hibiscus.
 amazon:[
  k=>k.tuft([0x2f7a3c,0xb7dc5a],8,.3,.4,.056),
  k=>fern(k,[0x226a3c,0x8fd05a],7,.62,.5),
  k=>{
   for(let i=0;i<7;i++)k.leaf([0x23713f,0x74bd55],i*2.4,.34,.27,.08,.35)
   for(const [x,z,i] of spots(3,.2)){const h=.4+.07*i;k.stem(0x3c8446,x,z,h);k.bloom([[0xe8304a,0xff8a74],[0xff7a1e,0xffcf52],[0xe03a8c,0xffa6cf]][i%3] as unknown as Paint,0xffe27a,x,h,z,.18,5,{cup:.4})}
  },
  k=>{for(let i=0;i<7;i++){const a=i*2.4,h=.62-.05*i;k.leaf([0x1c6242,0x62b866],a,.46-.02*i,h,.17,.42,{belly:.3,steps:5})}},
  k=>k.pebbles([[0x6f7a58,0xb5bd8c],[0x7f8064,0xc7c49c],[0x5d7a4a,0x9cc070]],1.1)
 ],
 // Sea grass that leans with the current, sponges and anemones.
 deep:[
  k=>k.tuft([0x1f8076,0x9df0bd],7,.2,.62,.046,.06),
  k=>{for(const [x,z,i] of spots(5,.2)){const h=.5-.06*i,r=.075-.006*i;k.solid(k.ball,[0xd94f86,0xffa9b8],x,h*.45,z,r,h*.55,r);k.solid(k.ball,[0x7c2f5e,0x7c2f5e],x,h*.96,z,r*.55,.022,r*.55)}},
  k=>{k.solid(k.ball,[0xf0739a,0xffb7a6],0,.08,0,.19,.12,.19);for(const [x,z,i] of spots(17,.19))k.leaf([0xff8fa4,0xffe6b4],i*2.4,.09,.24,.02,.05,{x,z,y:.1,steps:2,light:.18})},
  k=>{for(let i=0;i<5;i++){const a=(i-2)*.34;k.leaf([0xf28a3c,0xffd37a],a,.34*Math.abs(sin(a))+.05,.56-.05*Math.abs(i-2),.07,0,{steps:4});k.leaf([0xf28a3c,0xffd37a],a+PI,.34*Math.abs(sin(a))+.05,.5-.05*Math.abs(i-2),.07,0,{steps:4})}},
  k=>{k.pebbles([[0x5d7fa0,0xb9dbe6],[0xd9a7b8,0xffe6e4],[0xe8d9b4,0xfff8de]]);k.solid(k.ball,[0xffe9ee,0xffffff],.12,.12,.2,.06)}
 ],
 // Bleached grass, blue agave and blossoming barrel cactus.
 desert:[
  k=>k.tuft([0xa8793c,0xffe9a4],8,.3,.42,.037,.1),
  k=>{for(let i=0;i<12;i++)k.leaf([0x4c8b7a,0xb8dfae],i*2.4,.4-.022*i,.16+.034*i,.055,.05,{belly:.25,steps:3})},
  k=>posy(k,[0x7a8f4a,0xc9cf7c],[[0xff6f61,0xffc08f],[0xffb03a,0xffe28a]],0x8c4a32,{count:5,height:.36,size:.13,petal:7}),
  k=>{
   for(const [x,z,r] of [[0,0,.2],[.27,.09,.13],[-.19,.19,.11]] as const){
    for(let i=0;i<6;i++)k.solid(k.bud,[0x2f7a4e,0x8cc765],x+cos(i*tau/6)*r*.42,r*.92,z+sin(i*tau/6)*r*.42,r*.56,r*.98,r*.56,[0,0,0],{soft:0})
    k.bloom([0xff5e93,0xffc2d4],0xffe07a,x,r*1.84,z,r*.6,6,{cup:.6})
   }
  },
  k=>k.pebbles([[0xb06d42,0xf0c08a],[0xc98a55,0xffdca6],[0x9c5b3c,0xe0a070]],1.15)
 ],
 // Silver grass, star flowers and lit crystals.
 moon:[
  k=>k.tuft([0x4d4a86,0xc9c6ff],7,.22,.34,.042,.1,.1),
  k=>{for(let i=0;i<8;i++)k.leaf([0x44407e,0x9fa4f4],i*2.4,.3,.34,.055,.4,{light:.1});for(const [x,z,i] of spots(4,.2)){k.stem(0x6a66ad,x,z,.42+.04*i);k.solid(k.ball,[0xfff0b0,0xfffbe0],x,.44+.04*i,z,.05,.05,.05,[0,0,0],{light:.75,soft:1})}},
  k=>posy(k,[0x4d4a8c,0x8f90dc],[[0x8fe4ff,0xf0fcff],[0xe3a8ff,0xfdeaff],[0xffe79a,0xfffbe0]],0xffffff,{petal:5,size:.14,light:.45,cup:.3}),
  k=>{for(const [x,z,i] of spots(5,.19))k.crystal([[0x6f8fe6,0xc6f2ff],[0x9a6fdc,0xf0cfff]][i%2] as unknown as Paint,x,z,.066-.005*i,.5-.07*i,.1+.1*i,i*2.4,.4)},
  k=>k.pebbles([[0x5d587c,0xb7b2d6],[0x6d6890,0xcfcbea]],1.1)
 ],
 // Gold grass, toadstools, asters and swept-up leaves with acorns.
 squirrel:[
  k=>k.tuft([0x9a7430,0xf6d774],8,.28,.39,.046),
  k=>{for(let i=0;i<9;i++)k.leaf([[0x8c3a22,0xf08a3c],[0xa8641e,0xffc750],[0x7a2f28,0xdc5a3c]][i%3] as unknown as Paint,i*2.4,.36,.3,.09,.4)},
  k=>posy(k,[0x72803a,0xb9b858],[[0xffb52e,0xffe48c],[0xf0722e,0xffb873],[0xfff0d0,0xffffff]],0x8a4a26,{petal:8,size:.14}),
  k=>{for(const [x,z,s] of [[0,0,.34],[.24,.1,.23],[-.17,.18,.19],[.05,-.22,.16]] as const)k.mushroom(s>.2?[0xa8402a,0xe8754a]:[0xc98a44,0xf6cf8a],0xfff0d8,x,z,s)},
  k=>{
   for(let i=0;i<9;i++)k.leaf([[0xc65a2a,0xf09a4a],[0xd99a2e,0xffd867],[0x9c3c2c,0xe06a48]][i%3] as unknown as Paint,i*1.9,.2,.035,.07,.6,{x:.27*cos(i*2.4)*Math.sqrt(i/9),z:.27*sin(i*2.4)*Math.sqrt(i/9),y:.02,steps:3})
   for(const [x,z] of [[.06,.1],[-.13,-.04]] as const){k.solid(k.ball,[0xc98a44,0xe8b468],x,.075,z,.058,.08,.058,[.5,0,.6],{soft:0});k.solid(k.dome,[0x6d3f24,0x8f5a34],x-.02,.105,z+.02,.07,.055,.07,[.5,0,.6],{from:0,soft:0})}
  }
 ]
}
export function vergePlant(id:IslandId,kind:number){
 const k=plant()
 recipes[id][kind]!(k)
 return k.finish()
}
