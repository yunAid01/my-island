// The stop on the moon.
import * as T from 'three'
import {box,group,shape} from '../toys.ts'
import {litGlass} from '../window-glow.ts'
import {once,metres,cut,PI,cos,tau,sin,round,tapered,globe} from './stone-kit.ts'

const moonHorn=once(()=>{
 const moon=new T.Shape()
 moon.absarc(0,0,1.7,-1.25,1.25,false);moon.absarc(-.95,0,1.42,.95,-.95,true);moon.closePath()
 return new T.ExtrudeGeometry(moon,{depth:.4,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:2,curveSegments:18})
})

// The lunar halt: a trussed tower carrying a crescent and two sweeps of rail.
export function lunarHalt(parent:T.Object3D){
 const g=metres(parent,'moon',0,0,0)
 const iron=0x4d4680,pale=0xcfcaf0,rail=0x9fe3ff,brass=0xffd27a,stone=0x8b84ba
 const drum=round(),taper=tapered()
 for(const [r,y,c] of [[5.2,.25,stone],[4.7,.6,pale],[4.2,.86,stone]] as const)shape(g,drum,c,0,y,0,r,.42,r)
 for(let i=0;i<16;i++){const a=i*tau/16;shape(g,cut(),i%2?pale:0xb3aee0,4.95*cos(a),.42,4.95*sin(a),1.7,.32,.5).rotation.y=-a+PI/2}
 for(let i=0;i<4;i++){
  const a=i*PI/2+PI/4,x=cos(a),z=sin(a)
  const leg=shape(g,taper,iron,x*2.25,4.5,z*2.25,.34,7.6,.34)
  leg.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-x*.2,1,-z*.2).normalize())
  shape(g,drum,brass,x*3,1.15,z*3,.52,.24,.52)
 }
 shape(g,drum,0x6f68ad,0,2.7,0,.5,3.8,.5)
 // The turn in the middle of the tower is a small lit waiting room.
 shape(g,drum,iron,0,4.55,0,2.15,.3,2.15);shape(g,drum,0x6f68ad,0,5.6,0,1.75,1.9,1.75);shape(g,drum,brass,0,6.62,0,2.02,.2,2.02)
 for(let i=0;i<8;i++){
  const a=i*tau/8+PI/8,w=group(g,1.74*cos(a),5.62,1.74*sin(a));w.rotation.y=-a+PI/2
  box(w,brass,0,0,0,.86,1.3,.1);litGlass(box(w,0xfff0a8,0,0,.05,.66,1.1,.1),0xfff0a8,.25,1.4)
  box(w,brass,0,0,.09,.05,1.1,.07)
 }
 shape(g,taper,iron,0,7.5,0,1.9,1.6,1.9);shape(g,drum,pale,0,8.36,0,1.45,.22,1.45)
 // Rails sweep over the tower on curved ties, as the old canopy did.
 const arc=(t:number)=>({x:t*7.6,y:9.1+1.7*(1-t*t)+.2})
 for(let i=0;i<22;i++){
  const a=arc(-1+i*2/22),b=arc(-1+(i+1)*2/22),mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2},turn=Math.atan2(b.y-a.y,b.x-a.x)
  for(const s of [-1,1])box(g,rail,mid.x,mid.y+.2,s*1.02,.8,.17,.17).rotation.z=turn
  box(g,i%2?0x7a72b8:0x8f88cc,mid.x,mid.y,0,.42,.16,2.9).rotation.z=turn
  box(g,iron,mid.x,mid.y-.22,0,.8,.2,.9).rotation.z=turn
 }
 for(const s of [-1,1]){
  const end=arc(s)
  shape(g,taper,iron,end.x,end.y/2+.1,0,.42,end.y-.3,.42);shape(g,drum,brass,end.x,.95,0,.75,.3,.75);shape(g,drum,stone,end.x,.2,0,1.2,1.3,1.2)
  litGlass(shape(g,globe(),0xfff2b8,end.x,end.y+.72,0,.42,.42,.42),0xfff2b8,.3,1.5)
 }
 shape(g,moonHorn(),brass,.1,13,-.2).rotation.z=.35
 box(g,brass,0,11.3,0,.16,1.1,.16)
 return g
}
