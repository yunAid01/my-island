import {T,strut,wood,brass} from './preview-geometry.ts'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {shape} from '../pets/toys.ts'
const straw=0xd6a463,reed=0xb9824a,strap=0x4e7878,cushion=0x6a99a6
const block=new RoundedBoxGeometry(1,1,1,2,.16),ball=new T.SphereGeometry(1,16,10)
const tub=new T.CylinderGeometry(1,.8,1,20),hoop=new T.TorusGeometry(1,.075,7,24).rotateX(Math.PI/2)
const sides=[-1,1] as const
type P=[number,number,number]
/** Shoulder strap laid on the bear's round body: a ring of the torso at one distance from the middle. */
function shoulderStrap(p:T.Group,x:number){
 const k=Math.sqrt(1-(x/.59)**2),at=(a:number):P=>[x,.22+.775*k*Math.cos(a),.31+.445*k*Math.sin(a)]
 for(let i=0;i<14;i++)strut(p,strap,at(-1.25+i*.27),at(-1.25+(i+1)*.27),.04)
}
/** Pack frame: the origin is .31 behind the middle of the torso. */
export function teddyPack(p:T.Group,realRider:boolean){
 const z=realRider?-.5:-.42
 shape(p,block,strap,0,.42,z+.36,.42,.5,.14)
 shape(p,tub,straw,0,.50,z,.40,.74,.40)
 for(let j=0;j<6;j++)shape(p,hoop,j%2?straw:reed,0,.17+j*.125,z,.335+j*.0135,.4,.335+j*.0135)
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6,c=Math.cos(a),s=Math.sin(a)
  strut(p,reed,[c*.325,.14,z+s*.325],[c*.402,.86,z+s*.402],.02)
 }
 shape(p,hoop,wood,0,.87,z,.41,.7,.41)
 shape(p,block,cushion,0,.945,z-.03,.60,.12,.56)
 for(const s of sides){
  shoulderStrap(p,s*.29)
  // Side pouches carry the rider's boots.
  shape(p,block,wood,s*.40,.67,z+.06,.22,.27,.27)
  shape(p,block,cushion,s*.40,.80,z+.06,.24,.06,.29)
  shape(p,ball,brass,s*.515,.72,z+.06,.02,.03,.03)
  if(realRider){
   // Bent-wood handles rise from the rim to the rider's mittens.
   strut(p,wood,[s*.27,.87,z+.30],[s*.33,1.12,z+.23],.036)
   strut(p,wood,[s*.33,1.12,z+.23],[s*.30,1.34,z+.03],.036)
   shape(p,ball,wood,s*.33,1.12,z+.23,.037,.037,.037)
   shape(p,ball,strap,s*.30,1.34,z+.03,.065,.05,.065)
  }
 }
 // Chest strap across the tummy patch.
 const chest:P[]=[[-.30,.19,.72],[-.16,.175,.785],[0,.17,.80],[.16,.175,.785],[.30,.19,.72]]
 for(let i=0;i<4;i++)strut(p,strap,chest[i]!,chest[i+1]!,.032)
 shape(p,block,brass,0,.17,.82,.12,.10,.05)
}
