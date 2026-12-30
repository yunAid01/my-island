import type {IslandId} from '../../world/land/islands.ts'
import {plant,type Paint} from '../parts/verge-kit.ts'
const {sin,cos,PI}=Math,tau=PI*2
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
