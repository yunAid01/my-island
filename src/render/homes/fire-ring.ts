import * as T from 'three'
import {railJoiner,turned} from '../island-rail/parts.ts'
import {firedStone} from '../parts/material-grain.ts'
import {bead,pebble,rock} from '../parts/soft-shapes.ts'

// The stone fireplace of a yard: round field stones, a bed of ash and logs
// leaning on each other, charred where the flames of hearth.ts reach them.
const {sin,cos,PI}=Math,logs=5,lean=.62,length=.74
let made:{geometry:T.BufferGeometry,material:T.Material}|undefined
function build(){
 const k=railJoiner(977),tones=[0xbdb6ad,0xa8a5a3,0xcfc7ba,0x9b9aa0,0xc4beb4]
 pebble(k,0x6a5d52,0,0,1.18,1.18,.035,20);pebble(k,0x3d3632,0,0,.8,.8,.055,16)
 for(let i=0;i<11;i++){
  const a=i/11*2*PI+.09*sin(i*3),r=.555+.02*sin(i*5),h=.23+.055*sin(i*2.3)
  rock(k,tones[(i*3)%5]!,r*sin(a),h*.36,r*cos(a),.31+.035*sin(i*1.7),h,.25+.03*cos(i*2.9),{turn:{ry:a+.15*sin(i*4),rz:.12*sin(i*6)},cuts:3,power:2.9,rough:.07})
 }
 for(let i=0;i<logs;i++){
  // Each log stands on the ash and meets the others over the middle.
  const a=i/logs*2*PI+.2,r=.055+.008*(i%3)
  k.within(.4*sin(a),.03,.4*cos(a),{ry:a},()=>k.within(0,0,0,{rx:-lean},()=>{
   turned(k,[0x8d5b3a,0x9c6642,0x7f5135][i%3]!,0,0,0,[[r*1.08,-.04],[r*1.03,length*.35],[r*.98,length*.56]],8)
   turned(k,0x4a3128,0,0,0,[[r*.99,length*.56],[r*.9,length*.82],[r*.78,length]],8)
   turned(k,0x2f2522,0,0,0,[[r*.78,length],[0,length+.015]],8)
   k.pole(0x8d5b3a,r*.9,length*.3,0,.018,.09,{rz:-1});bead(k,0xe3b780,r*.9+.04,length*.3+.026,0,.018,.012,.018,0)
  }))
 }
 for(let i=0;i<9;i++){const a=i*2.4,q=.09+.028*i;bead(k,i%3?0x2f2825:0xff8a3c,q*sin(a),.066,q*cos(a),.045,.026,.038,0,{ry:a})}
 const mesh=k.bake('fire-ring');mesh.material=firedStone
 // It may stand on a paved floor, so nothing of it reaches below.
 const at=mesh.geometry.getAttribute('position');for(let i=0;i<at.count;i++)if(at.getY(i)<0)at.setY(i,0)
 mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere()
 return {geometry:mesh.geometry,material:mesh.material as T.Material}
}
export function fireRing(){
 const {geometry,material}=made??=build(),mesh=new T.InstancedMesh(geometry,material,1)
 mesh.setMatrixAt(0,new T.Matrix4());mesh.castShadow=mesh.receiveShadow=true;mesh.name='atelier-brazier'
 return mesh
}
