import * as T from 'three'
import {drawingSpace} from './trace.ts'

export const cream='#fff1cf'
const line='#17131a'
export type Mood='calm'|'blink'|'speech'
// Her face, line for line from the drawing and in its own pixel positions.
export function drawSister(p:CanvasRenderingContext2D,mood:Mood){
 const stroke=(path:string,w:number,c=line)=>{p.strokeStyle=c;p.lineWidth=w;p.stroke(new Path2D(path))}
 const spot=(x:number,y:number,w:number,h:number,turn:number,c:string)=>{p.fillStyle=c;p.beginPath();p.ellipse(x,y,w,h,turn,0,Math.PI*2);p.fill()}
 const lift=mood==='speech'?-9:0
 p.lineCap='round';p.lineJoin='round'
 // One brow lies flat, the other knows better.
 stroke(`M253 ${828+lift}Q300 ${820+lift} 363 ${835+lift}`,17)
 stroke(`M519 ${826+lift}Q562 ${800+lift} 627 ${794+lift}`,17)
 if(mood==='blink'){
  stroke('M250 915Q305 938 368 912M518 893Q572 908 640 870',14)
 }else{
  // Double lids, then a heavy lash line that cuts the pupils flat.
  stroke('M243 866Q236 880 250 876Q305 870 361 886',10)
  stroke('M250 893Q305 882 371 906',13)
  stroke('M515 868Q565 835 625 835',10)
  stroke('M515 885Q570 851 655 851M640 850L654 830',11)
  p.save();p.beginPath();p.rect(230,893,160,90);p.clip();spot(306,922,51,40,-.05,line);p.restore()
  p.save();p.beginPath();p.moveTo(500,888);p.lineTo(640,846);p.lineTo(660,960);p.lineTo(500,960);p.closePath();p.clip();spot(578,885,48,37,-.25,line);p.restore()
  spot(311,927,21,11,-.12,'#fffefa');spot(574,890,18,12,-.55,'#fffefa')
 }
 stroke('M426 968Q438 1005 430 1037',12)
 stroke('M254 1018L294 1010M599 973L654 966',12,'#f5a78c')
 if(mood==='speech'){
  const open='M385 1098Q465 1118 552 1086Q545 1168 468 1174Q398 1168 385 1098Z'
  p.fillStyle='#ff9fb4';p.fill(new Path2D(open));stroke(open,13)
 }else stroke('M381 1115Q460 1150 548 1105',13)
}
const drawn=new Map<Mood,T.MeshStandardMaterial>()
export function sisterFace(mood:Mood){
 const known=drawn.get(mood)
 if(known)return known
 const finish=new T.MeshStandardMaterial({name:'Sister '+mood,roughness:.92})
 if(typeof document==='undefined')finish.color.set(cream)
 else{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512
  const pen=canvas.getContext('2d')!
  pen.fillStyle=cream;pen.fillRect(0,0,512,512)
  drawingSpace(pen,512);drawSister(pen,mood)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  finish.map=map
 }
 drawn.set(mood,finish)
 return finish
}
