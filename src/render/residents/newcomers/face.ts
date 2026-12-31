import {plush} from '../../people/idle-life.ts'
import * as T from 'three'
import type {Expressions} from '../../people/folk-rig.ts'

// Newcomers' faces in the hand of the owner's sketch sheets: round black
// strokes, wide-set eyes, a very short nose, one plain blush. Each face is put
// together from a few drawn eyes, brows and mouths, never copied from the
// sixteen originals. Same UV space as those: eyes near (±96, 5), mouth near 84.
export type Face={
 eyes:'dots'|'bars'|'big'|'lids'|'squeeze'|'smile'|'lash'|'tired'|'aside'|'wide'|'jewel',
 brows?:'angry'|'worry'|'up'|'thick'|'cocked'|'white',
 mouth:'grit'|'grin'|'cheer'|'flat'|'pout'|'frown'|'lips'|'tongue'|'cat'|'fang'|'wavy'|'oh'|'smirk'|'curl'|'sweet'|'none',
 blush?:string,iris?:string,lips?:string,hair?:string,
 mark?:'mole'|'freckles'|'scar'|'plaster'|'soot'|'glasses'|'tear'|'star'}
const ink='#22181d',light='#fffdf8',teeth='#fffaf0'

function draw(p:CanvasRenderingContext2D,f:Face,blink:boolean,talk:boolean){
 const stroke=(d:string,w:number,c=ink)=>{p.strokeStyle=c;p.lineWidth=w;p.stroke(new Path2D(d))}
 const fill=(d:string,c=ink)=>{p.fillStyle=c;p.fill(new Path2D(d))}
 const dot=(x:number,y:number,w:number,h:number,c=ink,r=0)=>{p.fillStyle=c;p.beginPath();p.ellipse(x,y,w,h,r,0,7);p.fill()}
 const both=(d:(side:number)=>void)=>{for(const s of [-1,1]){p.save();p.scale(s,1);d(s);p.restore()}}
 p.lineCap=p.lineJoin='round'
 both(side=>{
  if(f.blush)dot(126,48,21,13,f.blush)
  switch(f.brows){
   case 'angry':stroke('M44 -26L112 -50',9);break
   case 'worry':stroke('M54 -52Q84 -48 114 -30',7);break
   case 'up':stroke('M70 -48Q96 -62 124 -48',6);break
   case 'thick':stroke('M56 -40Q90 -52 124 -38',17,f.hair);break
   case 'cocked':stroke(side<0?'M58 -34L118 -38':'M62 -48Q92 -66 122 -48',8);break
   case 'white':stroke('M58 -34Q92 -50 126 -30',14,'#f1ece1');break
  }
  if(blink&&f.eyes!=='bars'&&f.eyes!=='squeeze'&&f.eyes!=='smile'){stroke('M68 5Q93 17 118 5',7);return}
  switch(f.eyes){
   case 'dots':dot(94,4,13,15);dot(90,-1,4,4,light);break
   case 'wide':dot(110,4,11,13);dot(107,0,3,3,light);break
   case 'bars':for(const [i,y] of [-8,4,16].entries())stroke(`M${62+i*3} ${y}L${122-i*4} ${y-3}`,6);break
   case 'squeeze':stroke('M66 -12L112 4L68 20',8);break
   case 'smile':stroke('M62 12Q93 -22 124 12',8);break
   case 'big':
    dot(93,3,31,38);dot(93,11,23,27,f.iris??'#6b4a34');dot(93,14,11,14)
    dot(82,-13,11,12,light);dot(104,18,6,7,light);stroke('M58 -18Q92 -52 128 -18',6);break
   // Clear, shining eyes with a sweep of lashes, for the island's beauties.
   case 'jewel':{
    const c=f.iris??'#7a5a44'
    dot(92,4,34,42);dot(92,8,28,35,c);p.globalAlpha=.55;dot(92,24,20,17,'#fff3dc');p.globalAlpha=1;dot(92,6,13,17)
    dot(80,-14,12,14,light);dot(105,20,7,8,light);dot(83,22,4,4,light)
    stroke('M54 -14Q88 -58 130 -20',8);stroke('M128 -21l17 -9M120 -32l14 -13M107 -39l8 -15',5);stroke('M74 45Q92 51 110 43',3,'#8a6a66');break
   }
   case 'lids':
    fill('M66 0L122 0Q122 22 94 22Q66 22 66 0Z');dot(86,8,4,4,light);stroke('M58 -2L130 -4',8);break
   case 'lash':
    dot(92,4,16,20);dot(87,-3,5,6,light);stroke('M66 -12Q92 -30 120 -12M120 -12l14 -8M112 -20l10 -12',6);break
   case 'tired':
    dot(94,4,12,12);stroke('M70 -8L120 -4',7);stroke('M74 26Q94 34 114 26M80 36Q94 42 108 36',4,'#a58791');break
   case 'aside':
    p.save();if(side<0)p.scale(-1,1);{const x=side<0?-94:94;dot(x,3,24,24,light);p.strokeStyle=ink;p.lineWidth=6;p.beginPath();p.arc(x,3,24,0,7);p.stroke();dot(x+10,6,10,12)}p.restore();break
  }
 })
 const mouth=talk&&f.mouth!=='none'?'oh':f.mouth
 switch(mouth){
  case 'oh':dot(0,84,talk?25:15,talk?19:17);dot(0,talk?90:89,talk?17:9,8,'#ff9697');break
  case 'cheer':{const d='M-36 62Q0 56 36 62Q30 116 0 116Q-30 116 -36 62Z';fill(d,'#4a2226');dot(0,103,16,9,'#ff8f8a');stroke(d,6);break}
  case 'tongue':stroke('M-40 72Q0 98 40 72',7);{const d='M4 88Q6 122 24 118Q38 112 30 82';fill(d,'#ff8f8a');stroke(d,5)}break
  case 'grit':case 'grin':{
   const d=mouth==='grit'?'M-54 82Q-54 62 0 62Q54 62 54 82Q54 104 0 104Q-54 104 -54 82Z':'M-62 62Q0 78 62 62Q54 112 0 114Q-54 112 -62 62Z'
   fill(d,teeth);stroke(d,6);stroke('M-50 86Q0 94 50 86',4);for(const x of [-26,0,26])stroke(`M${x} 70L${x} 105`,4);break}
  case 'fang':fill('M20 76L31 100L41 73Z',teeth);stroke('M-44 74Q0 92 46 70',7);stroke('M20 77L31 100L41 73',4);break
  case 'flat':stroke('M-32 86L32 84',7);break
  case 'smirk':stroke('M-30 88Q10 96 38 68',7);break
  case 'curl':stroke('M-34 74Q0 102 34 74',7);break
  case 'frown':stroke('M-28 98Q0 76 28 98',7);break
  case 'wavy':stroke('M-46 86Q-34 70 -22 86T2 86T26 86T48 84',7);break
  case 'pout':stroke('M-8 64Q20 62 10 78Q22 86 -6 98',6);break
  case 'sweet':stroke('M-24 78Q0 98 24 78',6,'#8c3f4c');p.globalAlpha=.75;dot(0,95,11,4,f.lips??'#ef8f97');p.globalAlpha=1;break
  case 'cat':stroke('M-34 74Q-32 94 -14 92Q0 90 0 74Q0 90 14 92Q32 94 34 74',7);break
  case 'lips':fill('M-28 82Q-12 70 0 77Q12 70 28 82Q12 98 0 96Q-12 98 -28 82Z',f.lips??'#d4566a');stroke('M-26 82Q0 90 26 82',3,'#7d2a3c');break
 }
 switch(f.mark){
  case 'mole':dot(48,64,5,5);break
  case 'freckles':both(()=>{for(const [x,y] of [[112,34],[128,42],[118,52]])dot(x!,y!,4,4,'#c98a5f')});break
  case 'scar':stroke('M-122 18L-92 52M-116 40L-102 26',5,'#a8604f');break
  case 'plaster':p.save();p.translate(-118,44);p.rotate(-.5);fill('M-26 -9H26V9H-26Z','#e9b483');stroke('M-6 -5V5M6 -5V5',3,'#b67d4f');p.restore();break
  case 'soot':p.globalAlpha=.4;dot(-104,54,28,13,'#3a3034',.3);dot(116,-46,20,10,'#3a3034',-.4);p.globalAlpha=1;break
  case 'glasses':both(()=>{p.strokeStyle='#4a3a34';p.lineWidth=8;p.beginPath();p.arc(94,4,47,0,7);p.stroke();stroke('M142 0L190 -8',7,'#4a3a34')});stroke('M-47 0Q0 -14 47 0',7,'#4a3a34');break
  case 'tear':fill('M120 24Q136 48 122 54Q106 50 120 24Z','#8fd0ee');break
  case 'star':fill('M-120 28l6 13l14 2l-10 10l2 14l-12 -7l-12 7l2 -14l-10 -10l14 -2Z','#f4c64a');break
 }
 // The short nose that every sketch leaves almost blank.
 if(f.mouth!=='none')stroke('M-5 42Q1 34 7 42',4)
}

// Every newcomer paints own pictures and gives all of them back to the
// graphics card when the island is left behind.
export function newFace(f:Face,skin='#ffe6c7'):Expressions&{release:()=>void}{
 const make=(blink:boolean,talk:boolean)=>{
  const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.91});plush(mat,'cloth')
  if(typeof document==='undefined')return mat
  const canvas=document.createElement('canvas');canvas.width=canvas.height=384
  const pen=canvas.getContext('2d')!
  pen.fillStyle=skin;pen.fillRect(0,0,384,384);pen.scale(.75,.75);pen.translate(256,256)
  draw(pen,f,blink,talk)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;mat.map=map
  return mat
 }
 const set={open:make(false,false),shut:make(true,false),talk:make(false,true)},all=Object.values(set)
 let gone=false
 const release=()=>{if(gone)return;gone=true;for(const m of all){m.map?.dispose();m.dispose()}}
 for(const m of all)m.addEventListener('dispose',release)
 return {...set,release}
}
