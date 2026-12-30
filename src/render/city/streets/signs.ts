import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {type Kit} from '../city-kit.ts'
import {PI,sin,cos,pole} from './paint.ts'
import {arrowGlyph} from './road.ts'

// Every painted sign face shares one canvas: guide signs, name plates,
// speed limits, crossings, one-way and the bus stop plate.
type Face={draw:(g:CanvasRenderingContext2D,w:number,h:number)=>void,w:number,h:number}
const blue='#1f5fae'
function rounded(g:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number){g.beginPath();g.roundRect(x,y,w,h,r)}
export const faces:Record<string,Face>={
 guideEast:{w:1024,h:384,draw(g,w,h){
  g.fillStyle=blue;rounded(g,0,0,w,h,28);g.fill();g.strokeStyle='#fff';g.lineWidth=10;rounded(g,14,14,w-28,h-28,20);g.stroke()
  g.fillStyle='#fff';g.font='bold 92px Jua,sans-serif';g.textBaseline='middle'
  arrowGlyph(g,110,h/2,190,'up');g.textAlign='left';g.fillText('하늘 정원',190,h/2-40);g.font='bold 48px Jua,sans-serif';g.fillText('Sky Garden',192,h/2+52)
  g.fillRect(w/2+40,50,6,h-100)
  arrowGlyph(g,w/2+130,h/2,190,'upRight');g.font='bold 80px Jua,sans-serif';g.fillText('해변 · 기록관',w/2+210,h/2-36);g.font='bold 44px Jua,sans-serif';g.fillText('Beach · Archive',w/2+212,h/2+50)
 }},
 guideNorth:{w:1024,h:384,draw(g,w,h){
  g.fillStyle=blue;rounded(g,0,0,w,h,28);g.fill();g.strokeStyle='#fff';g.lineWidth=10;rounded(g,14,14,w-28,h-28,20);g.stroke()
  g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='center'
  const col=(x:number,ko:string,en:string)=>{g.font='bold 60px Jua,sans-serif';g.fillText(ko,x,h/2-10,215);g.font='bold 34px Jua,sans-serif';g.fillText(en,x,h/2+56,215)}
  arrowGlyph(g,70,h/2+4,120,'left');col(278,'시장 골목','Market')
  g.fillRect(w/2-120,60,5,h-120);g.fillRect(w/2+115,60,5,h-120)
  arrowGlyph(g,w/2,h/2-104,86,'up');col(w/2,'중앙역','Central Stn.')
  arrowGlyph(g,w-70,h/2+4,120,'right');col(w-278,'하늘 정원','Sky Garden')
 }},
 nameAvenue:{w:512,h:128,draw:(g,w,h)=>namePlate(g,w,h,'미래대로','Mirae-daero')},
 nameSpine:{w:512,h:128,draw:(g,w,h)=>namePlate(g,w,h,'중앙로','Jungang-ro')},
 nameStreet:{w:512,h:128,draw:(g,w,h)=>namePlate(g,w,h,'바닷길','Badat-gil')},
 limit50:{w:256,h:256,draw:(g,w,h)=>limit(g,w,h,'50')},
 limit30:{w:256,h:256,draw:(g,w,h)=>limit(g,w,h,'30')},
 crossing:{w:256,h:256,draw(g,w,h){
  g.fillStyle=blue;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.moveTo(w/2,26);g.lineTo(w-24,h-34);g.lineTo(24,h-34);g.closePath();g.fill()
  g.fillStyle='#111';for(let i=0;i<5;i++)g.fillRect(58+i*30,h-70,18,22)
  g.beginPath();g.arc(w/2+6,92,15,0,PI*2);g.fill();g.lineWidth=13;g.strokeStyle='#111';g.lineCap='round'
  g.beginPath();g.moveTo(w/2+2,110);g.lineTo(w/2-8,150);g.lineTo(w/2-26,174);g.moveTo(w/2-8,150);g.lineTo(w/2+14,176);g.moveTo(w/2,120);g.lineTo(w/2-22,138);g.moveTo(w/2,120);g.lineTo(w/2+22,140);g.stroke()
 }},
 oneWay:{w:512,h:160,draw(g,w,h){g.fillStyle=blue;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 58px Jua,sans-serif';g.textAlign='left';g.textBaseline='middle';g.fillText('일방통행',30,h/2);g.save();g.translate(w-130,h/2);g.rotate(PI/2);arrowGlyph(g,0,0,150,'up');g.restore()}},
 busStop:{w:256,h:512,draw(g,w,h){
  g.fillStyle='#1d8a5c';rounded(g,0,0,w,h,24);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle'
  g.font='bold 40px Jua,sans-serif';g.fillText('정류소',w/2,54);g.fillRect(28,90,w-56,4)
  g.font='bold 34px Jua,sans-serif';g.fillText('미래도시',w/2,140);g.fillText('중앙역',w/2,182)
  for(const [i,[n,c]] of ([['740','#2c64c6'],['1711','#4aa02c'],['05','#f2a12e']] as const).entries()){g.fillStyle=c;rounded(g,36,236+i*78,w-72,60,12);g.fill();g.fillStyle='#fff';g.font='bold 40px Jua,sans-serif';g.fillText(n,w/2,267+i*78)}
 }}
}
function namePlate(g:CanvasRenderingContext2D,w:number,h:number,ko:string,en:string){
 g.fillStyle=blue;g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(8,8,w-16,h-16)
 g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.font='bold 60px Jua,sans-serif';g.fillText(ko,30,h/2-6);g.font='bold 28px Jua,sans-serif';g.textAlign='right';g.fillText(en,w-26,h/2+28)
}
function limit(g:CanvasRenderingContext2D,w:number,h:number,n:string){
 g.fillStyle='#fff';g.beginPath();g.arc(w/2,h/2,w/2-2,0,PI*2);g.fill();g.strokeStyle='#d92b25';g.lineWidth=30;g.beginPath();g.arc(w/2,h/2,w/2-18,0,PI*2);g.stroke()
 g.fillStyle='#111';g.font='bold 108px Jua,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,w/2,h/2+6)
}
export class SignFaces{
 canvas=document.createElement('canvas');rects=new Map<string,[number,number,number,number]>();parts:T.BufferGeometry[]=[]
 constructor(){
  // Shelf-pack the faces into one 2048 x 1024 canvas.
  const c=this.canvas;c.width=2048;c.height=1024;const g=c.getContext('2d')!
  let x=0,y=0,row=0
  for(const [name,f] of Object.entries(faces)){
   if(x+f.w>c.width){x=0;y+=row;row=0}
   g.save();g.translate(x,y);g.beginPath();g.rect(0,0,f.w,f.h);g.clip();f.draw(g,f.w,f.h);g.restore()
   this.rects.set(name,[x,y,f.w,f.h]);x+=f.w+4;row=Math.max(row,f.h+4)
  }
 }
 // A face of width w (height from its aspect) centred at x,y,z facing yaw.
 add(name:string,x:number,y:number,z:number,w:number,yaw:number){
  const [rx,ry,rw,rh]=this.rects.get(name)!,h=w*rh/rw,g=new T.PlaneGeometry(w,h),uv=g.getAttribute('uv'),W=this.canvas.width,H=this.canvas.height
  for(let i=0;i<uv.count;i++)uv.setXY(i,(rx+uv.getX(i)*rw)/W,1-(ry+(1-uv.getY(i))*rh)/H)
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,yaw,0)),new T.Vector3(1,1,1)))
  this.parts.push(g);return h
 }
 mesh(){
  const t=new T.CanvasTexture(this.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  const m=new T.Mesh(mergeGeometries(this.parts,false)!,new T.MeshStandardMaterial({map:t,roughness:.55}))
  m.name='city-sign-faces';return m
 }
}
// Sign on its own post (or several stacked), with a metal back.
export function postSign(k:Kit,S:SignFaces,x:number,z:number,yaw:number,stack:[string,number][],top=2.9){
 k.cyl(pole,x,top/2,z,.045,top,8);k.box(0xb9b3a7,x,.15,z,.22,.1,.22)
 let y=top
 for(const [name,w] of stack){
  const h=S.add(name,x+sin(yaw)*.06,y-0,z+cos(yaw)*.06,w,yaw)
  k.box(0x9aa2a8,x+sin(yaw)*.035,y,z+cos(yaw)*.035,w+.04,h+.04,.03,yaw)
  y-=h+.12
 }
}
