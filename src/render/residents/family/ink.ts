import {plush} from '../../people/idle-life.ts'
import * as T from 'three'
import type {ClerkId} from '../../../world/residents/family/clerks.ts'
import type {Expressions} from '../../people/folk-rig.ts'

// The three family faces, line for line from the owner's drawings and in the
// drawings' own pixels. `turn` sets a tilted head straight again.
export type Sheet={cx:number,cy:number,k:number,turn:number,head:readonly [number,number],skin:string,tone:number}
export const sheets:Record<ClerkId,Sheet>={
 produce:{cx:525,cy:462,k:.8,turn:.35,head:[.9,1.1],skin:'#f9d49b',tone:0xf9d49b},
 orchard:{cx:405,cy:400,k:.8,turn:0,head:[1,1.03],skin:'#fef0de',tone:0xfef0de},
 fish:{cx:410,cy:480,k:.76,turn:.12,head:[.96,1.06],skin:'#fef0de',tone:0xfef0de}
}
// From the drawing to head space in metres, before the head is scaled.
export function onHead({cx,cy,k,turn,head}:Sheet,x:number,y:number){
 const u=x-cx,v=y-cy,c=Math.cos(turn),s=Math.sin(turn)
 return [(u*c-v*s)*k/366,-(u*s+v*c)*k*head[0]/head[1]/366] as const
}
export type Mood='open'|'shut'|'talk'
export type Pen=ReturnType<typeof pen>
const line='#0b0a0c',white='#fffefa'
function pen(p:CanvasRenderingContext2D){
 p.lineCap=p.lineJoin='round'
 return {
  stroke(d:string,w:number,c=line){p.strokeStyle=c;p.lineWidth=w;p.stroke(new Path2D(d))},
  fill(d:string,c=line){p.fillStyle=c;p.fill(new Path2D(d))},
  spot(x:number,y:number,w:number,h:number,r:number,c:string,edge=0){p.beginPath();p.ellipse(x,y,w,h,r,0,7);if(edge){p.strokeStyle=line;p.lineWidth=edge;p.stroke()}if(c){p.fillStyle=c;p.fill()}}
 }
}
const faces:Record<ClerkId,(p:Pen,mood:Mood)=>void>={
 produce(p,mood){
  p.fill('M302 368L474 350L484 402L303 420Z');p.fill('M520 344L655 250L708 264L558 376Z')
  if(mood==='shut')p.stroke('M322 494Q390 510 456 474M568 424Q640 424 696 372',14)
  else{p.stroke('M322 492Q390 442 455 450M568 418Q625 354 695 346',13);p.spot(414,485,42,25,-.2,line);p.spot(633,402,42,27,-.35,line);p.spot(413,483,25,12,-.3,white);p.spot(634,401,26,13,-.3,white)}
  p.stroke('M320 530L345 512M690 378L733 378M448 635L478 594M680 538L736 565',9)
  p.stroke('M520 420Q510 475 560 485L595 485Q640 490 638 520Q630 552 580 545M503 560L538 562',12)
  p.stroke('M548 610L553 580L563 608L572 578L583 600L592 574L598 592L608 572',4)
  p.spot(369,590,25,20,-.3,'#ff716b');p.spot(737,470,26,21,-.3,'#ff716b')
  if(mood==='talk'){p.fill('M478 640Q590 652 695 585Q735 670 660 740Q590 775 510 755Q460 710 478 640Z','#5a2226');p.fill('M490 645Q590 655 690 595L698 625Q600 682 492 676Z',white);p.stroke('M478 640Q590 652 695 585Q735 670 660 740Q590 775 510 755Q460 710 478 640Z',14)}
  else{const d='M478 640Q590 652 695 585Q728 650 660 705Q590 745 510 730Q465 700 478 640Z';p.fill(d,white);p.stroke(d,15);p.stroke('M508 688Q590 696 665 660',11);p.stroke('M545 674L548 718M600 668L602 706',9)}
 },
 orchard(p,mood){
  p.stroke('M275 362L320 357M480 358L530 355',28)
  if(mood==='shut')p.stroke('M240 452Q278 472 318 450M482 446Q522 466 562 442',12)
  else{p.spot(278,448,38,35,0,white,15);p.spot(522,440,38,38,0,white,15);p.stroke('M238 424Q222 414 234 400M482 416Q468 406 477 394',7)}
  for(const [x,y] of [[278,444],[535,437]] as const)p.spot(x,y,99,54,0,'',5)
  p.stroke('M376 437Q405 430 437 437M180 440L140 425M634 432L672 424',5)
  p.spot(215,527,38,23,-.1,'#f97c5d');p.spot(582,512,38,21,.05,'#f97c5d')
  p.stroke('M390 484Q378 495 392 507',6);p.stroke('M472 555L490 572',5)
  if(mood==='talk'){p.fill('M355 578Q405 596 462 572Q455 640 405 640Q362 636 355 578Z','#c4505a');p.stroke('M355 578Q405 596 462 572Q455 640 405 640Q362 636 355 578Z',9)}else p.stroke('M350 580Q400 626 466 570',9)
 },
 fish(p,mood){
  p.fill('M222 394L334 444L327 492L197 446Z');p.fill('M427 435L565 348L590 378L450 482Z')
  if(mood==='shut')p.stroke('M190 540Q258 556 326 520M450 512Q526 530 606 488',14)
  else for(const [x,y,w,h,r] of [[258,535,62,27,-.15],[526,500,72,29,-.1]] as const){p.spot(x,y,w,h,r,white,17);for(let i=0;i<3;i++)p.spot(x-4+i*4,y+i-1,w*(.88-i*.12),h*(.84-i*.1),r+i*.04,'',3)}
  p.stroke('M135 516L330 494M440 480Q560 455 668 452',10)
  p.stroke('M375 513Q350 605 370 622Q385 625 410 607',10)
  p.spot(222,606,21,15,-.2,'#f97c5d');p.spot(599,562,22,14,-.3,'#f97c5d')
  if(mood==='talk'){p.fill('M400 700Q480 660 560 652Q560 720 480 730Q415 735 400 700Z','#5a2226');p.stroke('M400 700Q480 660 560 652Q560 720 480 730Q415 735 400 700Z',11)}else{p.fill('M328 717L588 636L596 664L440 696Z');p.stroke('M582 622L606 659',11)}
 }
}
// One material per mood, drawn in the pixels of the original picture.
// Drawn once: a friend who arrives as somebody of the village wears the same face.
const inked=new Map<string,Expressions>()
export function drawnFace(sheet:Sheet,draw:(p:Pen,mood:Mood)=>void,name:string):Expressions{
 const known=inked.get(name)
 if(known)return known
 const make=(mood:Mood)=>{
  const mat=plush(new T.MeshStandardMaterial({name,roughness:.92}),'cloth')
  if(typeof document==='undefined'){mat.color.set(sheet.skin);return mat}
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512
  const p=canvas.getContext('2d')!
  p.fillStyle=sheet.skin;p.fillRect(0,0,512,512)
  p.translate(256,256);p.scale(sheet.k,sheet.k*sheet.head[0]/sheet.head[1]);p.rotate(sheet.turn);p.translate(-sheet.cx,-sheet.cy)
  draw(pen(p),mood)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;mat.map=map
  return mat
 }
 const made={open:make('open'),shut:make('shut'),talk:make('talk')}
 inked.set(name,made)
 return made
}
export const familyFace=(id:ClerkId)=>drawnFace(sheets[id],faces[id],'Family '+id)
