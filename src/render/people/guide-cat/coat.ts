import * as T from 'three'
import {textured} from '../../parts/material-grain.ts'
import type {Fur} from '../../../world/quests/island-guide.ts'

// A round loaf cat from the owner's sketch (references/characters/guide-cat-sketch.webp):
// head and body are one soft loaf, ears on top, stubby paws and an upright tail.
export const furs={
 calico:{base:'#fbf6ea',patch:'#e39a4c',belly:'#ffffff',ink:'#2a2226',ear:'#f3b2b6'},
 black:{base:'#3a3538',patch:'#2a2629',belly:'#5b5458',ink:'#f6efe4',ear:'#c98a8f'},
 white:{base:'#fbf8f2',patch:'#ece6dc',belly:'#ffffff',ink:'#2a2226',ear:'#f3b2b6'},
 grey:{base:'#a7a8ad',patch:'#8d8e94',belly:'#e8e6e2',ink:'#2a2226',ear:'#e7a6ab'},
 orange:{base:'#f2a65a',patch:'#d9823a',belly:'#fff1dc',ink:'#2a2226',ear:'#f3a7a0'},
 tuxedo:{base:'#2f2b2e',patch:'#2f2b2e',belly:'#fbf8f2',ink:'#2a2226',ear:'#d9959a'},
 cream:{base:'#f4e3c3',patch:'#a98463',belly:'#fff6e6',ink:'#2a2226',ear:'#eeb0a6'},
 blue:{base:'#8d9bb0',patch:'#7a879b',belly:'#c9d1dc',ink:'#2a2226',ear:'#d9a0aa'},
 tabby:{base:'#b48a62',patch:'#7d5a3c',belly:'#f1e2cc',ink:'#2a2226',ear:'#e7a6a0'}
} as const

// Coats are kept between visits, so returning to an island paints nothing new.
const coats=new Map<string,T.MeshStandardMaterial>()
export function coat(fur:Fur,blink:boolean){
 const key=fur+(blink?'-blink':''),made=coats.get(key)??textured(paintCoat(fur,blink),'fur')
 coats.set(key,made)
 return made
}
function paintCoat(fur:Fur,blink:boolean){
 const c=furs[fur]
 if(typeof document==='undefined')return new T.MeshStandardMaterial({color:new T.Color(c.base),roughness:.95})
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const p=canvas.getContext('2d')!
 p.fillStyle=c.base;p.fillRect(0,0,512,512)
 const blob=(x:number,y:number,w:number,h:number,col:string,r=0)=>{p.fillStyle=col;p.beginPath();p.ellipse(x,y,w,h,r,0,Math.PI*2);p.fill()}
 // UV: x = 256 + 366·x, y = 256 − 366·y in the loaf's own units (face centre ≈ (0, 0.1)).
 if(fur==='tabby'||fur==='orange'||fur==='grey'||fur==='blue')for(let i=0;i<5;i++){
  p.strokeStyle=c.patch;p.lineWidth=13;p.lineCap='round'
  p.beginPath();p.moveTo(40+i*12,120+i*64);p.quadraticCurveTo(80,150+i*64,60+i*8,190+i*64);p.stroke()
  p.beginPath();p.moveTo(472-i*12,120+i*64);p.quadraticCurveTo(432,150+i*64,452-i*8,190+i*64);p.stroke()
 }
 if(fur==='tabby'||fur==='orange')for(const x of [-30,0,30]){p.strokeStyle=c.patch;p.lineWidth=11;p.beginPath();p.moveTo(256+x,90);p.lineTo(256+x*.7,135);p.stroke()}
 if(fur==='cream'){blob(256,212,120,70,c.patch);blob(160,150,40,50,c.patch);blob(352,150,40,50,c.patch)}
 // The sketch marks a round patch under each ear.
 if(fur==='calico'){blob(140,120,84,74,c.patch,.4);blob(384,116,92,66,'#4a4045',-.3)}
 if(fur==='white'){blob(150,330,60,40,c.patch);blob(380,360,50,34,c.patch)}
 // Light muzzle and chest; the tuxedo gets a white bib.
 blob(256,262,fur==='tuxedo'?150:120,fur==='tuxedo'?170:80,c.belly)
 blob(256,232,92,56,c.belly)
 const ink=fur==='black'||fur==='tuxedo'?'#1d1a1c':c.ink
 const stroke=(d:string,w:number,col=ink)=>{p.strokeStyle=col;p.lineWidth=w;p.lineCap='round';p.lineJoin='round';p.stroke(new Path2D(d))}
 // Small dot eyes, a tiny nose, puffed cheeks and a pouty little mouth.
 if(blink)for(const s of [-1,1])stroke(`M${256+s*48} 196q${s*12} 8 ${s*24} 0`,6,fur==='black'?'#f1e7da':ink)
 else for(const s of [-1,1]){blob(256+s*60,196,9,11,fur==='black'?'#f1e7da':ink);blob(256+s*57,192,3,3,'#fff')}
 blob(256,214,7,5,'#d7838a')
 stroke('M228 238q-14 -10 -26 4q14 16 30 6M284 238q14 -10 26 4q-14 16 -30 6',5)
 stroke('M236 246q20 10 40 0',5)
 for(const s of [-1,1])for(const k of [0,1,2])stroke(`M${256+s*104} ${218+k*14}l${s*52} ${k*8-8}`,3,fur==='black'?'#d9d0c6':'#6b5e5a')
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.95})
}
/** The face is painted straight on from the front; keep it from smearing under the belly. */
export function plainBelly(mesh:T.Mesh){
 const g=mesh.geometry.toNonIndexed(),pos=g.getAttribute('position'),uv=g.getAttribute('uv')
 for(let i=0;i<pos.count;i+=3){
  const three=[i,i+1,i+2]
  if(three.every(k=>pos.getY(k)<-.24)&&three.some(k=>pos.getZ(k)<-.15))for(const k of three)uv.setY(k,.98)
 }
 mesh.geometry.dispose();mesh.geometry=g
}
