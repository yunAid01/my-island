import {portStall} from './port-stall.ts'
import {waterparkView} from './waterpark.ts'
import {approachHeight} from '../world/rail-profile.ts'
import {islandBanner} from './island-banner.ts'
import {promenade} from './promenade.ts'
import {berths} from '../world/marina.ts'
import {carve} from './carvings.ts'
import {rails} from './lunar-train.ts'
import * as T from 'three'
import {harbor,rise,span} from '../world/harbor.ts'
import {type Region} from '../world/terrain.ts'
import {group,batch,box,oval} from './toys.ts'

export function pier(parent:T.Object3D,id:Region,seed:number){
 const {x,y,start,end}=harbor(id,seed)
 const g=group(parent)
 const port=group(g,x/span,y/rise,start/span)
 port.scale.set(1/span,1/rise,1/span)
 const color=trim[id]
 const [wood,grain,beam]=materials[id]
 const length=end-start,count=Math.ceil(length/.46),step=length/count
 for(let i=0;i<count;i++){
  box(port,i%3?wood:grain,0,-.117,(i+.5)*step,3.62,.23,step-.014)
  // Two nail heads where each plank crosses a stringer.
  for(const s of [-1,1])for(const n of [-.11,.11])
   box(port,beam,s*1.37,-.0,(i+.5)*step+n*step*1.6,.05,.012,.05)
 }
 // Edge boards hide the plank ends; a rubbing strake takes boat contact.
 for(const s of [-1,1]){
  box(port,grain,s*1.84,-.12,length/2,.07,.27,length)
  box(port,beam,s*1.89,-.2,length/2,.05,.06,length)
 }
 for(const s of [-1,1]){
  box(port,beam,s*1.37,-.31,length/2,.24,.32,length)
  for(let i=0;i<5;i++){
   const z=.29+(length-.58)*i/4
   const low=id==='sky'?-.62:id==='deep'?-11-y:-3.4-y
   box(port,beam,s*1.68,(low+.78)/2,z,.27,.78-low,.27)
   box(port,color,s*1.68,.78,z,.36,.2,.36)
   // Iron hoops near the deck and at the waterline, plus a mooring cleat.
   for(const y of [-.42,-.95])box(port,color,s*1.68,y,z,.31,.05,.31)
   box(port,beam,s*1.9,.03,z+.42,.08,.07,.36)
   for(const e of [-1,1])box(port,beam,s*1.9,-.02,z+.42+e*.12,.07,.08,.07)
   // Diagonal cross bracing to the next pile keeps the bent from racking.
   if(i<4&&id!=='sky'){
    const next=.29+(length-.58)*(i+1)/4,gap=next-z,top=-.42,bottom=Math.max(low+.4,-1.9)
    const run=Math.hypot(gap,top-bottom),pitch=Math.atan2(top-bottom,gap)
    for(const dir of [-1,1]){
     const brace=box(port,beam,s*1.68+s*.15,(top+bottom)/2,(z+next)/2,.07,.12,run)
     brace.rotation.x=dir*pitch
    }
   }
   if(i===4)oval(port,0xffed98,s*1.68,1.07,z,.18,.29,.18)
   if(i%2===0)detail(port,id,s,z,beam)
   if(id==='sky')oval(port,0xf5fbff,s*1.41,-.56,z,.87,.53,1.35)
  }
 }
 if(id==='home'){
  promenade(port,length)
  for(const b of berths){
   const deck=group(port,b.x,0,b.z-start)
   const far=Math.sign(b.x)*3.86
   if(b.id==='moon'){
    for(let k=-3;k<=3;k++)box(deck,k%2?wood:grain,0,-.13,k*.42,8.59,.25,.413)
   }
   // A narrow finger pier and two piles leave the berth open to the sea.
   for(let j=-8;j<=8;j++)box(deck,j%2?wood:grain,j*.50,-.54,-3.72,.489,.19,1.02)
   box(deck,beam,0,-.72,-3.72,8.54,.25,.77)
   for(const post of [-3.94,0,3.94]){
    box(deck,beam,post,-3.93,-3.72,.24,8.31,.24)
    box(deck,trim[b.id],post,.23,-3.72,.36,.16,.36)
    box(deck,0xffdc83,post,.39,-3.72,.22,.19,.22)
   }
   box(deck,beam,far,-3.8,2.65,.239,8.34,.239)
   box(deck,trim[b.id],far,.28,2.65,.34,.24,.34)
   carve('spark',deck,0xffea9b,far,.65,2.65,.18,.23,.18)
   if(b.id!=='moon'){
    for(const sign of [-1,1]){
     const line=group(deck,sign*1.44,-.44,-3.72)
     for(let part=0;part<5;part++){
      const v=(part+.5)/5
      const slope=-.69-.47*Math.cos(Math.PI*v)
      const cord=box(line,0xeac990,0,-1.67*v-.367*Math.sin(Math.PI*v),v*2.99,.06,.06,.627*Math.hypot(1,slope*.81))
      cord.rotation.x=-Math.atan(slope*.81)
     }
    }
   }

  }
 }
 portStall(port,id,seed)
 batch(g)
 if(id==='home')waterparkView(parent)
 if(id==='moon'||id==='home'){
  const base=group(parent,x/span,y/rise,start/span)
  base.scale.set(1/span,1/rise,1/span)
  const station=group(base,0,0,length+1.65)
  if(id==='home'){
   station.name='departure-rail'
   station.visible=false
  }
  rails(station,64,approachHeight)
  for(const side of [-1,1])starGate(station,side*32,approachHeight(32))
  const supports=group(station)
  for(let i=-5;i<=5;i++){
   box(supports,id==='home'?0x92b9c2:0x342e52,i*3.34,-3.44+approachHeight(i*3.34)/2,0,.41,6.49+approachHeight(i*3.34),.58)
   box(supports,id==='home'?0x247c85:0x59446e,i*3.34,-.41+approachHeight(i*3.34),0,.83,.32,2.38)
  }
  batch(supports)
  if(id==='home'){
   const b=berths.find(b=>b.id==='moon')!
   const siding=group(base,b.x+7,0,b.z-start)
   rails(siding,21.45,x=>approachHeight(Math.max(0,x+7)))
   starGate(siding,10.725,approachHeight(17.725))
  }
 }
 const flagBase=group(parent,x/span,y/rise,start/span)
 flagBase.scale.set(1/span,1/rise,1/span)
 return islandBanner(flagBase,id,length,color)
}

const trim={home:0x3678b6,lava:0xe24729,sky:0x60c7df,ice:0x478ad9,amazon:0x61a23e,deep:0x7057ae,desert:0xe99332,squirrel:0xb65733,moon:0x6f5ec5}
const materials={
 home:[0xfff7e8,0xe6efeb,0x89acb4],lava:[0x453646,0x62414a,0x322c3b],sky:[0xffdea0,0xffefce,0x8c725b],
 ice:[0x9ecddb,0xbaedf5,0x487394],amazon:[0x8a552e,0xbb863d,0x39553a],deep:[0x34476e,0x376783,0x25344c],
 desert:[0xc78748,0xdba764,0x9c4625],squirrel:[0x8c4528,0xb57339,0x61381f],moon:[0x515374,0x7477a1,0x2d2947]
} as const
function detail(p:T.Group,id:Region,s:number,z:number,beam:number){
 const g=group(p,s*1.72,0,z)
 switch(id){
  case 'home':
   box(g,0xf7d183,0,.56,0,.303,.115,.3)
   break
  case 'lava':
   box(g,beam,0,.954,0,.58,.225,.59)
   for(const i of [-1,0,1])carve('flame',g,i?0xf65321:0xffbd33,i*.15,1.29,0,.147,i?.32:.5,.19)
   break
  case 'sky':
   for(let k=0;k<4;k++)carve('wing',g,k%2?0xffecab:0xfffaf1,s*(.22+k*.18),.72+k*.29,0,.31,.5,.105).rotation.z=-s*.55
   break
  case 'ice':
   for(const i of [-1,0,1])carve('pin',g,i?0x92e6ff:0xcafaff,s*.33,.63,i*.29,.198,i?.59:1.16,.18).rotation.x=i*.31
   break
  case 'amazon':
   for(const i of [-1,0,1])box(g,0xa39341,s*.24,.61,i*.189,.132,1.64+i*.33,.14)
   for(let i=0;i<5;i++)carve('leaf',g,i%2?0x457949:0x80ae41,s*.46,1.37,0,.17,.689,.079).rotation.set(i*.47,i,-s*.71)
   break
  case 'deep':
   for(let i=-2;i<=2;i++)carve('crest',g,i%2?0xf18ab7:0x77ece4,s*.22,.65,.16*i,.143,.61+.18*Math.cos(i),.12).rotation.x=.35*i
   carve('spark',g,0x91ffff,s*.26,1.57,0,.254)
   break
  case 'desert':
   box(g,beam,0,1.46,0,.113,3.11,.113)
   for(let k=0;k<5;k++)box(g,k%2?0xf49a51:0x9f343c,s*.37,2.89,k*.337- .674,1.31,.097,.34).rotation.z=s*.19
   break
  case 'squirrel':
   carve('chest',g,0xfbb258,0,1.13,0,.325,.42,.32)
   carve('cap',g,0x743b26,0,1.41,0,.39,.19,.35)
   carve('leaf',g,0x97bd45,s*.18,1.64,0,.15,.31,.066)
   break
  case 'moon':
   box(g,beam,0,1.26,0,.19,2.73,.19)
   box(g,0xffcd7a,0,2.45,0,.39,.54,.38)
   carve('spark',g,0xabefff,0,2.97,0,.298,.36,.209)
 }
}

export function setDepartureRail(home:T.Object3D,route?:Region){
 const station=home.getObjectByName('departure-rail')
 if(station)station.visible=route==='moon'
}

function starGate(parent:T.Group,x:number,y:number){
 const arch=group(parent,x,y,0)
 for(let j=0;j<=16;j++){
  const a=Math.PI*j/16
  const h=.15+2.85*Math.sin(a),z=2.85*Math.cos(a)
  box(arch,0x383764,0,h,z,.47,.603,.34).rotation.x=a
  box(arch,0xffcc70,0,h,z,.49,.606,.096).rotation.x=a
  if(j%4===0)carve('spark',arch,0xffed89,0,h,z,.34,.37,.32)
 }
 batch(arch)
}
