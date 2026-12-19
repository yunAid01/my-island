import * as T from 'three'
import {forms} from './forms.ts'
import {harness} from './rider.ts'
import {batch,group,box,oval,shape} from './toys.ts'
import type {Region} from '../world/terrain.ts'

const gold=0xffbc4c,wood=0x914934,cream=0xffedd0,ink=0x352635
const sides=[-1,1]
type Motion=(seconds:number)=>void

// +X faces the bow. All hinges are local so the seats share the bank.
export function ride(scene:T.Scene,id:Region){
 const root=group(scene)
 root.rotation.order='YXZ'
 harness(root,id)
 const fixed=group(root),animate:Motion[]=[]
 if(id==='sky'||id==='amazon')vessel(root,fixed,id,animate)
 else if(id==='deep')submarine(root,fixed,animate)
 else if(id==='desert')carpet(root,fixed,animate)
 else creature(root,fixed,id,animate)
 batch(fixed)
 return {root,flap(t:number){for(const move of animate)move(t)}}
}

function vessel(root:T.Group,hull:T.Group,id:Region,animate:Motion[]){
 const flying=id==='sky'
 if(flying){
  oval(hull,wood,0,-.43,0,2.48,.74,1.05)
  oval(hull,gold,0,-.27,0,2.43,.53,1.06)
  oval(hull,0x375586,0,-.24,0,2.45,.42,1.07)
  box(hull,wood,-2.29,1,0,.13,3.52,.13)
  for(const y of [.28,2.34])box(hull,gold,-2.29,y,0,.14,.1,1.98)
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/7
   box(hull,i%2?cream:0xe75a50,-2.29+.18*Math.sin(angle),2.23-i*.26,0,.105,.286,1.76).rotation.z=.29*Math.cos(angle)
  }
  const flag=group(root,-2.29,2.65,0)
  box(flag,0xff5a50,-.34,0,0,.72,.33,.065)
  oval(flag,gold,-.25,0,0,.093,.093,.05)
  animate.push(t=>{flag.rotation.y=.21*Math.sin(t*6)})
  for(const s of sides)wing(root,id,s,animate)
 }else{
  for(let i=-2;i<=2;i++){
   oval(hull,wood,0,-.16,i*.4,2.37,.26,.24)
   oval(hull,0xe5ad63,2.29,-.16,i*.4,.086,.13,.123)
  }
  for(const s of sides){
   const wheel=group(root,-1.22,-.04,s*1.12)
   oval(wheel,gold,0,0,0,.22,.22,.31)
   for(let j=0;j<6;j++){
    const arm=group(wheel)
    arm.rotation.z=j*Math.PI/3
    box(arm,wood,0,.22,0,.068,.44,.08)
    box(arm,0x24896f,0,.38,0,.083,.19,.45)
   }
   batch(wheel)
   animate.push(t=>{wheel.rotation.z=-7*t})
  }
 }
 for(let i=-4;i<=4;i++)box(hull,i%2?0xe4a260:0xc98149,0,.008,i*.2,4.48,.144,.196)
 for(const s of sides){
  box(hull,wood,1.41,.13,.82*s,1.58,.11,.1)
  for(const x of [.7,2.1])box(hull,gold,x,.15,.82*s,.13,.3,.13)
 }
}

function submarine(root:T.Group,hull:T.Group,animate:Motion[]){
 oval(hull,0x087ea5,0,-.4,0,2,.85,1.12)
 oval(hull,0x7bdbcc,0,-.72,0,1.82,.58,1)
 for(const s of sides){
  for(let i=-1;i<=1;i++){
   const z=s*(1.1-.11*Math.abs(i))
   oval(hull,gold,i*.84,-.38,z,.334,.334,.112)
   oval(hull,0x18436b,i*.84,-.38,z+s*.071,.26,.26,.08)
   oval(hull,0x9beeff,i*.84+.074,-.3,z+s*.14,.112,.08,.03)
  }
  oval(hull,gold,1.79,-.34,s*.43,.21,.22,.19)
  oval(hull,0xfff7bf,1.91,-.34,s*.43,.14)
  oval(hull,0x35aab5,-1.34,-.55,s*.92,.46,.085,.61)
 }
 oval(hull,ink,-1.99,-.4,0,.39,.2,.2)
 const screw=group(root,-2.25,-.4,0)
 for(let i=0;i<3;i++){
  const spoke=group(screw)
  spoke.rotation.x=i*Math.PI*2/3
  oval(spoke,gold,0,.39,0,.082,.37,.175).rotation.y=.48
 }
 animate.push(t=>{screw.rotation.x=t*13})
}

function carpet(root:T.Group,cloth:T.Group,animate:Motion[]){
 box(cloth,0xaa3158,0,0,0,3.91,.12,2)
 for(const s of sides){
  box(cloth,gold,0,.064,s*.86,3.82,.032,.084)
  box(cloth,gold,s*1.64,.064,0,.12,.032,1.8)
  for(let i=-3;i<=3;i++)box(cloth,0x66d4ca,.432*i,.073,s*.71,.151,.027,.151).rotation.y=.785
  for(let j=-4;j<=4;j++){
   const tassel=group(root,s*1.91,0,j*.21)
   oval(tassel,gold,s*.17,0,0,.21,.046,.05)
   oval(tassel,cream,s*.32,0,0,.078,.061,.061)
   animate.push(t=>{tassel.rotation.z=s*(.18*Math.sin(6*t+j*.59)-.25)})
  }
 }
}

function creature(root:T.Group,body:T.Group,id:Region,animate:Motion[]){
 const bird=id==='ice',dragon=id==='lava'
 const coat=bird?0x44bce6:dragon?0xe85438:0xb46739
 const pale=bird?0xd5fcff:dragon?0xffbb61:cream
 oval(body,coat,0,-.43,0,2.13,.83,.94)
 oval(body,pale,.24,-.69,0,1.77,.62,.8)
 oval(body,coat,1.64,-.08,0,.94,.65,.7).rotation.z=.51
 const head=group(root,1.79,.04,0)
 oval(head,coat,.53,.34,0,.79,.76,.76)
 oval(head,pale,.92,.12,0,.49,.4,.635)
 if(bird){
  oval(head,gold,1.31,.19,0,.47,.18,.307).rotation.z=-.21
  oval(head,0xeb8034,1.28,.057,0,.32,.086,.24)
  for(let i=-1;i<=1;i++)
   shape(head,forms.feather,i?pale:0x2c79bc,.43,.91,i*.23,.65,i?.46:.67,.64).rotation.z=.53
 }else{
  oval(head,pale,1.22,.18,0,.46,.26,.51)
  if(!dragon)oval(head,ink,1.623,.26,0,.088,.105,.13)
 }
 const eyes=group(head,.94,.474,0)
 for(const s of sides){
  oval(eyes,ink,0,0,s*.621,.104,.137,.087)
  oval(eyes,0xffffff,.033,.048,s*.69,.036)
  oval(head,0xff9382,.779,.247,s*.735,.125,.064,.027)
  if(dragon){
   shape(head,forms.feather,cream,.476,.814,s*.412,.95,.68,1.1).rotation.z=.46
   oval(head,ink,1.544,.321,s*.2,.054,.032,.046)
  }else if(!bird){
   oval(head,coat,.366,.966,s*.461,.197,.35,.18)
   oval(head,0xffb492,.477,1,s*.486,.115,.245,.137)
  }
  // Tucked hind paws, behind the shoulder pivot.
  oval(body,coat,-1.16,-.814,s*.53,.51,.355,.292)
  oval(body,pale,-1.528,-.977,s*.56,.312,.188,.208)
  wing(root,id,s,animate)
 }
 const tail=group(root,-1.61,-.39,0)
 if(bird){
  for(let i=-2;i<=2;i++){
   const plume=shape(tail,forms.feather,i%2?pale:0x459bea,0,0,i*.095,1.58,2.23-Math.abs(i)*.32,.76)
   plume.rotation.set(0,.219*i,1.56)
  }
 }else if(dragon){
  oval(tail,coat,-.63,0,0,1,.34,.34)
  for(let i=0;i<3;i++)shape(tail,forms.feather,0x993444,-.44-i*.33,.175,0,.81,.4,.88).rotation.z=.42
  shape(tail,forms.leaf,gold,-1.38,0,0,1.52,.71,2.16).rotation.z=1.29
 }else{
  oval(tail,coat,-.934,.53,0,1.23,.708,.49).rotation.z=-.7
  oval(tail,cream,-1.25,1.24,0,.63,.49,.426)
 }
 batch(tail)
 animate.push(t=>{
  head.rotation.z=.046*Math.sin(t*3.1)
  eyes.scale.y=t%4.3<.12?.085:1
  tail.rotation.y=.18*Math.sin(t*3.4)
  tail.rotation.z=.092*Math.sin(t*4.8-.9)
 })
}

function wing(root:T.Group,id:Region,s:number,animate:Motion[]){
 const dragon=id==='lava',glider=id==='squirrel',ship=id==='sky'
 const edge=dragon?0x9c3040:glider?0x995333:ship?gold:0x328bc8
 const down=dragon?0xff9a4a:glider?0xf2b276:ship?cream:0xddfaff
 const shoulder=group(root,.12,-.33,.66*s)
 oval(shoulder,edge,0,0,.494*s,.812,.18,.797)
 oval(shoulder,down,-.25,.072,.526*s,.727,.13,.73)
 const tip=group(shoulder,0,0,s*1.05)
 if(dragon||glider){
  oval(tip,down,-.182,0,.45*s,1.04,.087,.91)
  for(let i=0;i<4;i++){
   const rib=group(tip,.54,0,.01*s)
   rib.rotation.y=-s*i*.482
   oval(rib,edge,0,.054,s*.76,.057,.067,.82)
   oval(rib,down,-.16,0,s*.78,.285,.072,.736)
  }
 }else{
  for(let j=0;j<6;j++){
   const plume=shape(tip,forms.feather,j%2?down:edge,.661-j*.32,0,-s*.35,1.21,2.07-j*.158,1.1)
   plume.rotation.x=s*Math.PI/2
   oval(tip,down,.57-j*.28,.068,s*.248,.228,.123,.71-j*.051)
  }
 }
 batch(tip)
 animate.push(t=>{
  const phase=t*(dragon?4.96:ship?3.4:glider?2.13:6.15)
  // The wrist trails the shoulder and folds slightly on recovery.
  const amplitude=glider?.066:ship?.19:.398
  shoulder.rotation.x=-s*(.11+amplitude*Math.sin(phase))
  tip.rotation.x=-s*amplitude*.77*Math.sin(phase-.78)
  tip.rotation.y=-s*(.114+.084*Math.cos(phase))
 })
}
