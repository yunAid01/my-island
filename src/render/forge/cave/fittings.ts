import * as T from 'three'
import type {Joiner} from '../../parts/house-kit.ts'
import {onWall} from './shell.ts'
import {track,tunnel} from './plan.ts'

const wood=0x6f5140,old=0x5a4336,iron=0x3b3a42
function spike(k:Joiner,x:number,y:number,z:number,r:number,h:number,color:number,phase:number,down=false){
 // Dripstone: ringed and a little crooked, with a blunt wet tip.
 const rows=9,n=10,at:number[]=[],faces:number[]=[]
 for(let j=0;j<=rows;j++){
  const t=j/rows,w=r*((1-t)**1.25*.93+.07)*(1+.1*Math.sin(t*19+phase))*(down?Math.sqrt(Math.min(1,.02+t/.17)):1),bend=.16*r*Math.sin(t*3+phase)
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,q=w*(1+.13*Math.sin(a*3+phase+t*2));at.push(bend+Math.cos(a)*q,(down?-1:1)*t*h,Math.sin(a)*q)}
  if(j)for(let i=0;i<n;i++){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;if(down)faces.push(a,b,a+n,b,b+n,a+n);else faces.push(a,a+n,b,b,a+n,b+n)}
 }
 const tip=rows*n;for(let i=1;i<n-1;i++)faces.push(tip,...(down?[tip+i,tip+i+1]:[tip+i+1,tip+i]))
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(faces);g.computeVertexNormals()
 k.put(g,color,x,y,z,undefined,.06,p=>.78+.36*Math.min(1,Math.abs(p.y)/h)+.09*Math.sin(p.y*23));g.dispose()
}
export const lanternAt=(x:number,z:number)=>new T.Vector3(x+.56,1.66,z+.1)
export function lantern(k:Joiner,x:number,y:number,z:number,chain=.3){
 k.pole(iron,x,y+.2+chain/2,z,.013,chain);k.cone(iron,x,y+.17,z,.17,.14);k.pole(iron,x,y-.12,z,.12,.04)
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.6;k.pole(iron,x+.095*Math.cos(a),y,z+.095*Math.sin(a),.009,.24)}
}
// A squat lamp post, wedged in stones, its lantern on a braced arm.
export function lampPost(k:Joiner,x:number,z:number){
 k.pole(wood,x,1.13,z,.11,2.26,{rz:.02},.05);k.box(old,x+.24,2.12,z+.1,.92,.13,.13);k.box(old,x+.2,1.86,z+.1,.09,.56,.09,{rz:-.75})
 for(const y of [.62,1.92])k.pole(iron,x,y,z,.122,.07)
 k.stones(0x6b6877,x,0,z,.5,.22,.5,1,.26,0x35323c);const p=lanternAt(x,z);lantern(k,p.x,p.y,p.z,.2)
}
export function rails(k:Joiner){
 for(const [i,p] of track.entries()){
  k.box(0x54402f,p.x,.012,p.z,1.12+.08*Math.sin(i*3),.07,.17,{ry:p.yaw+.04*Math.sin(i*2)},.14)
 }
 for(const s of [-1,1])k.tube(0x8a929b,.034,track.map(p=>[p.x+s*.36*Math.cos(p.yaw),.08,p.z-s*.36*Math.sin(p.yaw)] as const),5)
}
// Timber sets hold up the mouth of the tunnel; the second one stands deeper in.
export function tunnelFrame(k:Joiner,z:number){
 for(const [dz,scale] of [[.12,1],[-1.15,.9]] as const){
  const at=-z+dz,w=(tunnel.half+.02)*scale,h=(tunnel.high+.12)*scale
  for(const s of [-1,1]){k.box(wood,tunnel.x+s*w,h/2-.06,at,.27,h,.27,{rz:s*.035},.08);k.box(old,tunnel.x+s*(w-.3),h-.3,at,.13,.72,.13,{rz:s*.8});k.box(iron,tunnel.x+s*w,h-.42,at+.02,.31,.07,.31)}
  k.box(wood,tunnel.x,h,at,w*2+.62,.29,.31,{rz:.012},.08)
 }
 for(let i=0;i<5;i++)k.box(wood,tunnel.x-1.2+i*.6,tunnel.high+.29,-z-.42,.57,.07,1.42,undefined,.16)
}
// Dripstone hangs from the brow of the wall and grows up where nobody walks.
export function dripstone(k:Joiner,wall:T.Mesh){
 const tone=[0x5d6070,0x6c6a77,0x565b6b]
 for(const [i,[x,z,r,h]] of ([[-8.2,-5.2,.3,1.5],[-7.3,-6,.36,1.9],[-6.1,-6,.24,1.1],[-4.6,-6,.36,1.7],[-3.7,-6,.22,1],[-2.5,-6,.3,1.25],[1.5,-6,.28,1.15],[2.6,-6,.38,1.8],[3.6,-6,.23,1],[4.9,-6,.33,1.55],[6.1,-6,.25,1.2],[7.2,-6,.38,1.9],[8.3,-5.1,.29,1.4],[-9,-2.4,.3,1.2],[-9,.6,.24,.9],[9,-2.7,.32,1.3],[9,.3,.22,.9]] as const).entries()){
  const p=onWall(wall,x,4.1,z),l=Math.hypot(p.x*.35,p.z)||1
  spike(k,p.x+.35*Math.sign(p.x)*Number(Math.abs(x)>8),p.y+.42,p.z+.3*p.z/l*Number(Math.abs(x)<=8),r,h+.3,tone[i%3]!,i*1.7,true)
 }
 for(const [i,[x,z,r,h]] of ([[-9.05,-5.5,.34,1.75],[-8.4,-6.15,.27,1.05],[-9.1,-4.7,.2,.7],[9.05,-5.45,.36,1.9],[8.35,-6.15,.25,.95],[9.15,-4.6,.2,.65],[-6.35,-6.3,.24,.9],[6.15,-6.25,.28,1.15],[3.6,-6.35,.22,.75],[-9.15,.85,.24,.85],[9.15,4.1,.28,1],[9.2,3.4,.17,.5]] as const).entries())spike(k,x,-.08,z,r,h,tone[(i+1)%3]!,i*2.3)
}
