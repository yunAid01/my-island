import type {Mason} from '../../sky/landmarks/mason.ts'
import {sides,PI,tau,sin,cos} from '../../sky/landmarks/mason.ts'
import {leafShape} from '../../sky/landmarks/greenery.ts'
import {bracing,edge,fittings,foot,free,planking,railing,sagging,stallFloor,type Dock,type Timber} from './frame.ts'

// 다람쥐섬: red oak boards on bark logs, acorns on the posts, mushroom lamps
// at the water and garlands of autumn leaves on the ropes.
const wood:Timber={boards:[0xb5713f,0xa56336,0xc4824c,0x96582f],beam:0x6d452b,trim:0x7f5232,nail:0x4a2d1b,cap:.15}
const bark=0x7a5233,cut=0xe0bb85,rope=0xe0c48c,leaf=[0xd9622b,0xeb9a34,0xc2452b,0xf0bd4a]
export function squirrelDock(k:Mason,d:Dock){
 planking(k,d,wood);bracing(k,d,bark,.065)
 const pile=(x:number,z:number)=>{const low=foot(d,x,z);k.post(bark,x,low,z,.19,.16,-low-.14,9)}
 stallFloor(k,d,wood,pile)
 d.bays.forEach((z,i)=>{for(const s of sides){
  pile(s*1.6,z);if(!free(d,s,z))continue
  const last=i===d.bays.length-1,x=s*edge,h=last?.55:.72
  k.post(bark,x,-.5,z,.18,.155,.5+h,10);k.orb(cut,x,h,z,[.155,.03,.155],10)
  k.ring(rope,x,h-.16,z,.165,.032,{rx:PI/2},10);k.ring(rope,x,h-.22,z,.165,.032,{rx:PI/2},10)
  if(last)mushroom(k,x,h,z);else acorn(k,x,h+.01,z,1)
 }})
 railing(d,(s,a,b)=>{
  const line=sagging([s*edge,.54,a],[s*edge,.54,b],.17,8);k.sweep(rope,line,()=>.034,8,5)
  line.slice(1,-1).forEach((p,i)=>{for(const u of [0,1])k.put(leafShape(.27,.1,.35,2),k.pick(leaf),p[0],p[1]-.02,p[2]+u*.08,{ry:i*2.1+u*2.6,rx:.9})})
 })
 // The wind has left a few leaves on the boards.
 for(let i=0;i<9;i++)k.put(leafShape(.2,.075,.1,2),k.pick(leaf),(k.roll()-.5)*2.9,.015,.6+(d.length-1.4)*k.roll(),{ry:k.roll()*tau,rx:.42})
 fittings(k,d,0x4a2d1b,rope,wood.beam)
}
export function acorn(k:Mason,x:number,y:number,z:number,s:number){
 k.as({gloss:.55},()=>k.lathe(0xd8923f,x,y,z,[[0,0],[.05*s,.0],[.15*s,.09*s],[.19*s,.21*s],[.18*s,.3*s],[0,.31*s]],12))
 k.lathe(0x7d4a28,x,y+.27*s,z,[[0,.0],[.2*s,0],[.235*s,.05*s],[.21*s,.13*s],[.12*s,.2*s],[0,.22*s]],12)
 // Scales of the cup, two rows.
 for(const [r,h,n] of [[.225,.33,9],[.17,.42,7]] as const)for(let i=0;i<n;i++){const a=i*tau/n+h*9;k.orb(0x8f5932,x+r*s*sin(a),y+h*s,z+r*s*cos(a),[.05*s,.035*s,.05*s],5)}
 k.sweep(0x5f3a20,[[x,y+.46*s,z],[x+.01,y+.53*s,z],[x+.05*s,y+.6*s,z]],()=>.026*s,3,5)
}
function mushroom(k:Mason,x:number,y:number,z:number){
 k.lathe(0xfff1d6,x,y,z,[[0,0],[.12,0],[.08,.12],[.07,.42],[0,.44]],10)
 k.as({glow:.95},()=>k.lathe(0xffdf9c,x,y+.36,z,[[.07,0],[.27,.04],[.3,.09],[0,.1]],14))
 k.as({gloss:.5},()=>k.lathe(0xd6492f,x,y+.42,z,[[.31,0],[.345,.05],[.29,.18],[.17,.27],[0,.31]],16))
 for(let i=0;i<7;i++){const a=i*tau/6,r=i<6?.255:0;k.orb(0xfff6e4,x+r*sin(a),y+(i<6?.62:.73),z+r*cos(a),[.05,.03,.05],6)}
}
