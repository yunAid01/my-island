import {plush} from '../../people/idle-life.ts'
import * as T from 'three'
import {drawingSpace} from './trace.ts'

export const cream='#ffebce'
const line='#1b1313'
export type Mood='calm'|'blink'|'speech'
// Her face, line for line from the drawing and in its own pixel positions.
export function drawSister(p:CanvasRenderingContext2D,mood:Mood){
 const stroke=(path:string,w:number,c=line)=>{p.strokeStyle=c;p.lineWidth=w;p.stroke(new Path2D(path))}
 const spot=(x:number,y:number,w:number,h:number,turn:number,c:string)=>{p.fillStyle=c;p.beginPath();p.ellipse(x,y,w,h,turn,0,Math.PI*2);p.fill()}
 p.lineCap='round';p.lineJoin='round'
 const lift=mood==='speech'?-5:0
 p.save();p.translate(0,lift)
 stroke('M441 611 Q469 582 503 603 M604 605 Q637 578 677 604',4.8,'#38291f')
 p.restore()
 spot(451,693,13.5,9,-.39,'#e79b92');spot(669,693,13.5,9,-.39,'#e79b92')
 if(mood==='blink'){
  stroke('M450 659 Q476 679 502 661 M610 659 Q637 679 663 659',5)
 }else{
  for(const x of [479,631]){
   spot(x,662,18.5,22.8,.14,'#120f13')
   spot(x-6,668,6.7,7.2,.55,'#fffefd')
  }
  stroke('M429 640 L508 635 M607 639 L686 634',5.2)
  stroke('M443 638 L440 627 Q462 627 487 623 M433 639 L431 627 M616 628 Q647 622 680 622 L681 633 M671 634 L669 622',4.5)
 }
 stroke('M535 651 L537 673 L526 684 L538 690',4.7)
 if(mood==='speech'){
  const open='M521 711 Q546 727 574 706 Q561 739 545 738 Q529 736 521 711Z'
  p.fillStyle='#ef8980';p.fill(new Path2D(open));stroke(open,4.5)
 }else{
  spot(551,731,9,4.7,-.3,'#e79b92')
  stroke('M521 713 Q540 737 573 706',5.2)
 }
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
 drawn.set(mood,plush(finish,'cloth'))
 return finish
}
