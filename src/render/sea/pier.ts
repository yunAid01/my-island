import {portStall} from '../shops/port-stall.ts'
import {waterparkView} from '../waterpark/waterpark.ts'
import {approachHeight} from '../../world/travel/rail-profile.ts'
import {islandBanner} from '../land/island-banner.ts'
import {promenade} from '../land/promenade.ts'
import {berths} from '../../world/harbor/marina.ts'
import {berthRow} from '../shops/berth-row.ts'
import {carve} from '../parts/carvings.ts'
import {rails} from '../vehicles/lunar-train.ts'
import type {dock} from './dock/index.ts'
import * as T from 'three'
import {harbor,rise,span} from '../../world/harbor/harbor.ts'
import {type Region} from '../../world/land/terrain.ts'
import {group,batch,box,oval} from '../pets/toys.ts'

// Only a travel island hands in its own dock, so home need not fetch them.
export function pier(parent:T.Object3D,id:Region,seed:number,build?:typeof dock){
 const {x,y,start,end}=harbor(id,seed)
 const g=group(parent)
 const port=group(g,x/span,y/rise,start/span)
 port.scale.set(1/span,1/rise,1/span)
 const length=end-start
 if(id==='home'){
  homeDeck(port,length,y)
  promenade(port,length)
  berthRow(port,start,trim)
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
  batch(supports,true)
  if(id==='home'){
   const b=berths.find(b=>b.id==='moon')!
   const siding=group(base,b.x,0,b.z-start+7);siding.rotation.y=-Math.PI/2
   rails(siding,21.45,x=>approachHeight(Math.max(0,x+7)))
   starGate(siding,10.725,approachHeight(17.725))
  }
 }
 const flagBase=group(parent,x/span,y/rise,start/span)
 flagBase.scale.set(1/span,1/rise,1/span)
 const burn=id==='home'?undefined:build?.(flagBase,id,seed),wave=islandBanner(flagBase,id,length)
 return (t:number)=>{wave(t);burn?.(t)}
}

function homeDeck(port:T.Group,length:number,y:number){
 const [wood,grain,beam]=[0xfff7e8,0xe6efeb,0x89acb4],color=trim.home,low=-3.4-y
 const count=Math.ceil(length/.46),step=length/count
 for(let i=0;i<count;i++){
  box(port,i%3?wood:grain,0,-.117,(i+.5)*step,3.62,.23,step-.014)
  // Two nail heads where each plank crosses a stringer.
  for(const s of [-1,1])for(const n of [-.11,.11])
   box(port,beam,s*1.37,-.0,(i+.5)*step+n*step*1.6,.05,.012,.05)
 }
 for(const s of [-1,1]){
  // Edge boards hide the plank ends; a rubbing strake takes boat contact.
  box(port,grain,s*1.84,-.12,length/2,.07,.27,length)
  box(port,beam,s*1.89,-.2,length/2,.05,.06,length)
  box(port,beam,s*1.37,-.31,length/2,.24,.32,length)
  for(let i=0;i<5;i++){
   const z=.29+(length-.58)*i/4
   box(port,beam,s*1.68,(low+.78)/2,z,.27,.78-low,.27)
   box(port,color,s*1.68,.78,z,.36,.2,.36)
   // Iron hoops near the deck and at the waterline, plus a mooring cleat.
   for(const y of [-.42,-.95])box(port,color,s*1.68,y,z,.31,.05,.31)
   box(port,beam,s*1.9,.03,z+.42,.08,.07,.36)
   for(const e of [-1,1])box(port,beam,s*1.9,-.02,z+.42+e*.12,.07,.08,.07)
   // Diagonal cross bracing to the next pile keeps the bent from racking.
   if(i<4){
    const next=.29+(length-.58)*(i+1)/4,gap=next-z,top=-.42,bottom=Math.max(low+.4,-1.9)
    const run=Math.hypot(gap,top-bottom),pitch=Math.atan2(top-bottom,gap)
    for(const dir of [-1,1])box(port,beam,s*1.83,(top+bottom)/2,(z+next)/2,.07,.12,run).rotation.x=dir*pitch
   }else oval(port,0xffed98,s*1.68,1.07,z,.18,.29,.18)
   if(i%2===0)box(port,0xf7d183,s*1.72,.56,z,.303,.115,.3)
  }
 }
}

const trim={home:0x3678b6,lava:0xe24729,sky:0x60c7df,ice:0x478ad9,amazon:0x61a23e,deep:0x7057ae,desert:0xe99332,squirrel:0xb65733,moon:0x6f5ec5}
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
