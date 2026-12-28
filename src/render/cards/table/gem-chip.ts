import * as T from 'three'
import {gemChip,gemTones} from '../art/gem-faces.ts'

// Round chips for the jewel workshop. The four colours share one picture, so a
// whole bank of them uses a single material.
export const chipThick=.3
const side=128
let made:T.MeshStandardMaterial|undefined
export function chipMaterial(){
 if(made)return made
 made=new T.MeshStandardMaterial({color:0xffffff,roughness:.38,metalness:.04})
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=side*4;canvas.height=side+32
  const c=canvas.getContext('2d')!
  for(let i=0;i<4;i++){
   c.fillStyle=gemTones[i]![1];c.fillRect(i*side,0,side,side+32);gemChip(c,i,(i+.5)*side,side/2,side/2)
   // The striped rim runs around the edge.
   for(let k=0;k<8;k++){c.fillStyle=k%2?'#fffaf0':gemTones[i]![1];c.fillRect(i*side+k*side/8,side,side/8,32)}
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;made.map=map
 }
 return made
}
const shapes=new Map<number,T.BufferGeometry>()
export function chipGeometry(color:number){
 const old=shapes.get(color);if(old)return old
 const g=new T.CylinderGeometry(1,1,chipThick,30),uv=g.attributes.uv!,normal=g.attributes.normal!,H=side+32
 for(let i=0;i<uv.count;i++){
  const flat=Math.abs(normal.getY(i))>.5,u=uv.getX(i),v=uv.getY(i)
  if(flat)uv.setXY(i,(color+.01+u*.98)/4,(32+(.01+v*.98)*side)/H);else uv.setXY(i,(color+.004+(u*2%1.0001)*.99)/4,(3+v*26)/H)
 }
 shapes.set(color,g);return g
}
