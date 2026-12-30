import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {brass,hoop,iron,steel,turned,railJoiner} from './parts.ts'
import {gauge} from './track.ts'

const across={rz:Math.PI/2} as const
// A spoked wheel lying in the yz plane with its flange on the inner side.
export function wheel(k:Joiner,x:number,r:number,color:number,spokes=9,weight=false){
 const s=Math.sign(x)
 turned(k,steel,x,0,0,[[r-.075,-.055],[r,-.055],[r,.05],[r-.075,.05]],28,across)
 turned(k,iron,x-s*.065,0,0,[[r-.05,-.018],[r+.035,-.018],[r+.035,.018],[r-.05,.018]],28,across)
 hoop(k,color,x,0,0,r-.1,.036,{ry:Math.PI/2})
 for(let i=0;i<spokes;i++)k.within(x,0,0,{rx:i*Math.PI*2/spokes},()=>k.box(color,0,r*.45,0,.05,r*.86,.052))
 k.pole(color,x,0,0,.105,.13,across);k.pole(brass,x+s*.07,0,0,.05,.03,across)
 if(weight){const g=new T.TorusGeometry(r-.15,.055,5,10,1.7);g.rotateY(Math.PI/2);g.rotateX(-.85);k.put(g,color,x,0,0);g.dispose()}
}
export function axle(r:number,color:number,spokes=9,weight=false){
 const k=railJoiner(Math.round(r*100));for(const s of [-1,1])wheel(k,s*gauge,r,color,spokes,weight)
 k.pole(iron,0,0,0,.05,gauge*2,across);return k.bake('rail-axle')
}
const crankR=.2,side=gauge+.15
function rod(length:number,color:number,thick=.085){
 const k=railJoiner(9)
 k.box(color,0,0,0,.05,thick,length-.1);for(const e of [-1,1]){k.pole(color,0,0,e*length/2,.095,.07,across);k.pole(brass,0,0,e*length/2,.045,.095,across)}
 return k.bake('drive-rod')
}
// Two coupled driving axles and their rods. `turn` is the wheel angle.
export function driveGear(front:number,back:number,r:number,cylinder:number,color:number){
 const root=new T.Group(),model=axle(r,color,10,true),wheels=[front,back].map(z=>{const m=new T.Mesh(model.geometry,model.material);m.castShadow=true;m.position.set(0,r,z);root.add(m);return m})
 const couple=rod(front-back,steel),drive=rod(1.15,steel,.07),slide=railJoiner(11)
 slide.pole(steel,0,0,.36,.028,.72,{rx:Math.PI/2});slide.box(iron,0,0,-.02,.1,.14,.16)
 const head=slide.bake('piston-rod')
 const sides=[-1,1].map(s=>{const make=(m:T.Mesh)=>{const c=new T.Mesh(m.geometry,m.material);c.castShadow=true;root.add(c);return c};return {s,couple:make(couple),drive:make(drive),head:make(head)}})
 return {root,turn(angle:number){
  for(const w of wheels)w.rotation.x=angle
  for(const {s,couple,drive,head} of sides){
   // The two sides sit a quarter turn apart, as on a real engine.
   const a=angle+(s>0?Math.PI/2:0),y=r+crankR*Math.cos(a),z=crankR*Math.sin(a)
   couple.position.set(s*side,y,(front+back)/2+z)
   const pin=front+z,lift=y-(r+.03),reach=Math.sqrt(1.15**2-lift*lift)
   drive.position.set(s*(side+.075),r+.03+lift/2,pin+reach/2);drive.rotation.x=Math.atan2(lift,reach)
   head.position.set(s*(side+.075),r+.03,pin+reach)
  }
 },cylinder}
}
