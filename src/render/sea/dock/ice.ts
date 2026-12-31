import type {Mason} from '../../sky/landmarks/mason.ts'
import {sides,tau,sin,cos} from '../../sky/landmarks/mason.ts'
import {bracing,edge,fittings,foot,free,planking,railing,sagging,stallFloor,type Dock,type Timber} from './frame.ts'

// 얼음섬: blue-stained timber under fresh snow, ice grown round the piles.
const wood:Timber={boards:[0x9fb9c9,0x8dabbf,0xb2c9d6],beam:0x3f5f7d,trim:0x4d7090,nail:0x2f4a63,cap:.12}
const snow=0xf3faff,pale=0xbfe6f8,ice=0x86cbeb,deep=0x5aa9da
export function icicles(k:Mason,x:number,y:number,z:number,n:number,step:number,long=.5){
 k.as({gloss:.85},()=>{for(let i=0;i<n;i++){const h=long*(.4+.8*k.roll());k.post(k.pick([pale,ice]),x,y-h,z+(i-(n-1)/2)*step*(.8+.4*k.roll()),.004,.03+.03*k.roll(),h,5)}})
}
/** Clear crystals in a tuft, leaning away from their middle. */
export function crystals(k:Mason,x:number,y:number,z:number,size:number,n=5){
 k.as({gloss:.85,glow:.12},()=>{for(let i=0;i<n;i++){
  const a=i*2.4,o=i?size*.24:0,h=size*(i?.45+.35*k.roll():1.15)
  k.prism(k.pick([pale,ice,deep]),x+o*sin(a),y,z+o*cos(a),size*.13,size*.1,h,6,{rx:i?.38*cos(a):.05,rz:i?-.38*sin(a):.04,ry:a},size*.05,size*.14)
 }})
}
export function iceDock(k:Mason,d:Dock){
 planking(k,d,wood);bracing(k,d,wood.beam)
 const pile=(x:number,z:number)=>{
  const low=foot(d,x,z);k.post(wood.beam,x,low,z,.15,.13,-low-.14,9)
  // The sea has frozen on in a ragged collar.
  if(low<-1.6)k.as({gloss:.8,cap:.5},()=>{for(let i=0;i<6;i++){const a=i*tau/6+.3*k.roll();k.prism(k.pick([pale,ice]),x+.15*sin(a),-2.3,z+.15*cos(a),.12,.05,.75+.45*k.roll(),5,{ry:a},.02,.05)}})
 }
 stallFloor(k,d,wood,pile)
 d.bays.forEach((z,i)=>{for(const s of sides){
  pile(s*1.62,z);if(!free(d,s,z))continue
  const last=i===d.bays.length-1,h=last?1.12:.92,x=s*edge
  k.block(wood.beam,x,-.5,z,.25,.5+h,.25,{},.04);k.block(0xdca94e,x,h-.27,z,.28,.06,.28,{},.02)
  if(last)lantern(k,x,h,z)
  else k.lathe(snow,x,h-.03,z,[[0,0],[.19,.01],[.21,.07],[.15,.17],[0,.21]],10)
  if(i%2===0&&!d.open(s,z))crystals(k,x+s*.42,foot(d,x+s*.4,z)+.35,z+.1,.72)
 }})
 railing(d,(s,a,b)=>{
  for(const [y,r] of [[.78,.036],[.42,.028]] as const)k.sweep(0xe4dcc6,sagging([s*edge,y,a],[s*edge,y,b],.1),()=>r,6,5)
 })
 // Snow lies against the edge where no boot has been, and drips below it.
 for(const s of sides)for(let z=.7;z<d.length-.5;z+=1.05+.5*k.roll()){
  if(s>0&&Math.abs(z-d.stall)<2)continue
  k.steady(.02,()=>k.orb(snow,s*1.73,-.03,z,[.15+.05*k.roll(),.09+.05*k.roll(),.42+.2*k.roll()],9));icicles(k,s*1.9,-.2,z,3,.16)
 }
 fittings(k,d,0x2f4a63,0xe4dcc6,wood.beam)
}
function lantern(k:Mason,x:number,y:number,z:number){
 k.block(wood.trim,x,y,z,.36,.06,.36,{},.02)
 k.as({glow:.9,gloss:.7},()=>k.prism(0xd8f4ff,x,y+.06,z,.13,.11,.34,6,{},.03))
 for(const a of sides)for(const b of sides)k.block(wood.beam,x+a*.145,y+.05,z+b*.145,.035,.38,.035)
 k.lathe(snow,x,y+.42,z,[[0,-.01],[.25,0],[.26,.06],[.16,.19],[.05,.25],[0,.26]],10)
}
