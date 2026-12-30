import {train} from './lunar-train.ts'
import type {Scene,Group} from 'three'
import {harness} from '../people/rider.ts'
import {batch,group,box} from '../pets/toys.ts'
import {creature} from '../wildlife/steeds.ts'
import {cut,badge,panel,wing,sides,cream,gold,wood,ink,type Motion,type Outline} from './transport.ts'
import type {Region} from '../../world/land/terrain.ts'

// +X faces the bow. All hinges are local so the seats share the bank.
export function ride(scene:Scene,id:Region){
 const root=group(scene)
 root.rotation.order='YXZ'
 const fit=harness(root,id)
 const fixed=group(root),animate:Motion[]=[]
 if(id==='moon')train(root,fixed,animate)
 else if(id==='sky'||id==='amazon')vessel(root,fixed,id,animate)
 else if(id==='deep')submarine(root,fixed,animate)
 else if(id==='desert')carpet(root,fixed,animate)
 else creature(root,fixed,id,animate)
 batch(fixed)
 return {root,fit,flap(t:number){for(const move of animate)move(t)}}
}

function vessel(root:Group,hull:Group,id:Region,animate:Motion[]){
 const flying=id==='sky'
 if(flying){
  cut(hull,wood,[[-2.439,.204],[-1.897,-.012],[1.852,-.018],[2.537,.397],[2.259,-.333],[1.334,-.993],[-1.379,-.989],[-2.113,-.514]],1.759,.051)
  const stripe:Outline=[[-2.365,.145],[-1.817,.011],[1.833,.009],[2.474,.312],[2.217,-.232],[1.369,-.569],[-1.719,-.566],[-2.239,-.332]]
  const rail:Outline=[[-2.363,.177],[-1.784,.04],[1.839,.031],[2.485,.36],[2.393,.124],[1.838,-.085],[-1.797,-.089],[-2.331,.023]]
  for(const s of sides){
   cut(hull,0x315785,stripe,.094,.021,0,0,s*.883)
   cut(hull,gold,rail,.132,.022,0,0,s*.906)
   for(let j=0;j<4;j++)badge(hull,cream,1.192+j*.265,-.259+j*.052,.938*s,.086,.119)
   wing(root,id,s,animate)
  }
  box(hull,wood,-2.285,1.207,0,.128,3.074,.128)
  for(const y of [.27,2.338])box(hull,gold,-2.285,y,0,.14,.102,1.962)
  // Stripes sample one curved sail profile so the cloth edges meet.
  const camber=(j:number)=>.19*Math.sin(j*Math.PI/8)
  for(let j=0;j<8;j++){
   const a=camber(j),b=camber(j+1)
   cut(hull,j%2?cream:0xe75a50,[[a-.043,0],[a+.043,0],[b+.043,-.255],[b-.043,-.255]],1.758,.006,-2.285,2.331-j*.255)
  }
  const flag=group(root,-2.285,2.605,0)
  cut(flag,0xd9334e,[[0,-.143],[0,.145],[-.844,.197],[-.617,.013],[-.856,-.179]],.064,.012)
  for(const s of sides)badge(flag,gold,-.25,0,.034*s,.112,.117)
  animate.push(t=>{flag.rotation.y=.21*Math.sin(t*6)})
 }else{
  for(let i=-2;i<=2;i++){
   cut(hull,i%2?wood:0xa95f35,[[-2.359,-.052],[-2.053,-.014],[1.906,-.024],[2.399,.074],[2.206,-.249],[1.683,-.347],[-2.209,-.326]],.387,.041,0,0,i*.399)
  }
  for(const s of sides){
   const arm=group(root,-1.27,.147,.872*s)
   arm.name='deck-oar'
   // Oarlock pin stays on the rail. A pitching blade pulls back submerged
   // and rolls narrow-edge first out of the water on recovery.
   box(hull,wood,-1.27,.135,.852*s,.172,.199,.167)
   box(hull,gold,-1.27,.237,.852*s,.19,.067,.162)
   box(arm,wood,0,0,s*.509,.084,.084,1.497)
   panel(arm,0x168276,[[-.092,1.064],[.085,1.064],[.186,1.366],[.167,1.888],[-.12,1.955],[-.213,1.447]],.08,0,s)
   panel(arm,cream,[[-.17,1.521],[.168,1.573],[.157,1.674],[-.16,1.621]],.021,.041,s)
   arm.rotation.order='YXZ'
   animate.push(t=>{
    const a=t*3.45
    arm.rotation.y=s*.611*Math.cos(a)
    arm.rotation.x=s*(.141+.274*Math.sin(a))
    arm.rotation.z=.9*Math.max(0,-Math.sin(a))
   })
  }
 }
 for(let i=-4;i<=4;i++)box(hull,i%2?0xe4a260:0xc98149,0,.008,i*.2,4.48,.144,.196)
 for(const s of sides){
  box(hull,wood,1.41,.13,.82*s,1.58,.11,.1)
  for(const x of [.7,2.1])box(hull,gold,x,.15,.82*s,.13,.3,.13)
 }
}

function submarine(root:Group,hull:Group,animate:Motion[]){
 cut(hull,0x087ea5,[[-2.016,-.228],[-1.48,.221],[1.052,.211],[1.948,-.066],[2.238,-.552],[1.74,-1.042],[-1.179,-1.037],[-2.061,-.571]],1.721,.093)
 cut(hull,0x69d7bf,[[-1.626,-.764],[1.946,-.772],[1.512,-1.172],[-1.119,-1.177]],1.77,.049)
 const frame:Outline=[[-.339,-.245],[-.321,.18],[-.116,.285],[.24,.24],[.339,.042],[.237,-.227]]
 for(const s of sides){
  for(let i=-1;i<=1;i++){
   const x=i*.817
   cut(hull,gold,frame,.105,.018,x,-.324,s*.882)
   const pane=cut(hull,0x193661,frame,.048,.009,x,-.324,s*.943)
   pane.scale.set(.789,.755,1)
   cut(hull,0x9beeff,[[-.061,.105],[.065,.112],[.157,-.091],[.091,-.106]],.016,.004,x,-.324,s*.97)
  }
  const lamp=group(hull,2.052,-.307,s*.532)
  lamp.rotation.z=-.52
  box(lamp,gold,0,0,0,.204,.328,.352)
  box(lamp,cream,.094,0,0,.089,.233,.271)
  panel(hull,0x44cfce,[[-1.681,.797],[-.719,.8],[-1.474,1.469],[-1.947,1.59]],.127,-.664,s)
  for(let j=0;j<3;j++)box(hull,ink,-1.255-j*.132,-.372,.858*s,.067,.332,.065).rotation.z=-.22
 }
 box(hull,ink,-2.055,-.403,0,.394,.219,.228)
 const screw=group(root,-2.221,-.403,0)
 for(let i=0;i<3;i++){
  const spoke=group(screw)
  spoke.rotation.x=i*Math.PI*2/3
  const blade=cut(spoke,gold,[[-.073,.023],[.067,.014],[.229,.471],[.159,.678],[-.08,.602],[-.11,.277]],.08,.022)
  blade.rotation.y=1.137
 }
 batch(screw)
 animate.push(t=>{screw.rotation.x=t*13})
}

function carpet(root:Group,cloth:Group,animate:Motion[]){
 const roll:Outline=[[-2.227,.194],[-1.859,.034],[-1.476,.013],[1.546,.012],[1.972,.124],[2.244,.362],[2.137,.089],[1.804,-.042],[1.465,-.086],[-1.764,-.086],[-2.139,.02]]
 cut(cloth,0xa63054,roll,1.973,.028)
 // A second flat woven layer bridges both seat supports.
 panel(cloth,0x86244c,[[-1.636,-.832],[1.647,-.832],[1.647,.832],[-1.636,.832]],.047,.049)
 for(const s of sides){
  cut(cloth,gold,roll,.069,.014,0,.021,s*.908)
  box(cloth,gold,0,.078,s*.812,3.272,.02,.064)
  for(let i=-3;i<=3;i++){
   const mark=badge(cloth,i%2?0x64d7cf:cream,i*.418,.08,s*.651,.188,.143)
   mark.rotation.x=Math.PI/2
  }
  for(let j=-4;j<=4;j++){
   const tassel=group(root,s>0?2.174:-2.177,s>0?.232:.115,j*.211)
   const cord=group(tassel)
   if(s<0)cord.rotation.y=Math.PI
   cut(cord,gold,[[0,.041],[.121,.031],[.363,.085],[.347,-.057],[.111,-.033],[0,-.027]],.093,.009)
   box(cord,cream,.133,0,0,.051,.094,.099)
   animate.push(t=>{tassel.rotation.z=s*(.18*Math.sin(6*t+j*.59)-.28)})
  }
 }
}
