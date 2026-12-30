import * as T from 'three'
import {spray,ribbon,waterSheet} from '../draw/vfx.ts'
import {sin,PI,signs,honey,lemon,wood,umber,coral,jade,lime,gem,platform,arch,lantern,wheel,palm,liquid,type XYZ,type Part,type Builder,type Stop} from './geometry.ts'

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

export const amazonStops:[Stop,Stop,Stop]=[['moss wheel',watermill],['canopy pavilion',canopy],['water temple',cascade]]
