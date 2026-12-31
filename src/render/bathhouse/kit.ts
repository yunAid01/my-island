import * as T from 'three'
import {railJoiner,turned,type Panes} from '../island-rail/parts.ts'
import type {Joiner} from '../parts/house-kit.ts'

// The few materials the whole bath house is made of: dark cedar, cream plaster,
// slate-blue tiles, bamboo, river stone and indigo cloth.
export const cedar=0x5f4132,cedarLight=0x8a5f41,cypress=0xe0b87d,plaster=0xfaf0dc,indigo=0x34507f,lantern=0xe2563f
export const slate=[0x51657d,0x475a72,0x5d7189] as const,river=[0xaaa59b,0x989388,0xbdb7ab,0x8d8a84] as const,cane=[0xc3c070,0xb1b35f,0xd0c980] as const
export {railJoiner,turned}
/** A river boulder, with moss on its back when asked. */
export function boulder(k:Joiner,x:number,y:number,z:number,w:number,h=w*.72,d=w*.86,moss=false,ry=k.roll()*6){
 const g=new T.IcosahedronGeometry(1,1);g.scale(w,h,d)
 k.put(g,river[Math.floor(k.roll()*4)]!,x,y,z,{ry,rz:(k.roll()-.5)*.22},.05,(p,n)=>.84+.2*Math.max(0,n.y)+.05*Math.sin(p.x*9+p.z*7));g.dispose()
 if(moss)k.ball(0x86ad5c,x+.1*w,y+h*.86,z,w*.55,h*.2,d*.5,{ry})
}
/** A ribbed paper lantern on its cord; the paper itself is lit with the other panes. */
export function paperLantern(k:Joiner,glow:Panes,x:number,y:number,z:number,s=1){
 k.pole(cedar,x,y+.44*s,z,.012,.3*s)
 for(const e of [-1,1])turned(k,0x3a2c28,x,y+e*.29*s-.03*s,z,[[0,0],[.13*s,0],[.13*s,.06*s],[0,.06*s]],14)
 for(let i=-2;i<=2;i++){const r=.215*s*Math.sqrt(1-(i*.17)**2)+.006;const g=new T.TorusGeometry(r,.009*s,4,18);k.put(g,0x9c3a2c,x,y+i*.092*s,z,{rx:Math.PI/2},0);g.dispose()}
 const g=new T.SphereGeometry(.215*s,14,10);g.scale(1,1.25,1);glow.add(g,x,y,z);g.dispose()
}
/** A window or door of thin laths over paper. */
export function shoji(k:Joiner,glow:Panes,x:number,y:number,z:number,w:number,h:number,cols:number,rows:number){
 glow.box(x,y,z,w,h,.03)
 for(const s of [-1,1]){k.box(cedar,x+s*w/2,y,z+.02,.09,h+.1,.1);k.box(cedar,x,y+s*h/2,z+.02,w+.1,.09,.1)}
 for(let i=1;i<cols;i++)k.box(cedarLight,x-w/2+i*w/cols,y,z+.025,.032,h,.03)
 for(let i=1;i<rows;i++)k.box(cedarLight,x,y-h/2+i*h/rows,z+.025,w,.032,.03)
}
const cloths=new Map<string,T.MeshBasicMaterial|T.MeshStandardMaterial>()
/** Indigo cloth over a doorway, cut into strips, with the hot-spring mark and a word. */
export function noren(parent:T.Object3D,text:string,w:number,h:number,x:number,y:number,z:number,strips=4){
 const key=text+strips
 let m=cloths.get(key)
 if(!m){
  m=new T.MeshStandardMaterial({color:0xffffff,roughness:.92,side:T.DoubleSide,alphaTest:.5});m.name='noren'
  if(typeof document!=='undefined'){
   const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const p=c.getContext('2d')!
   p.fillStyle='#34507f';p.fillRect(0,0,512,c.height);p.fillStyle='#fff6e2';p.fillRect(0,c.height*.075,512,4)
   p.strokeStyle='#fff6e2';p.lineCap='round';p.lineWidth=9
   const cy=c.height*.56,r=c.height*.23
   p.beginPath();p.arc(256,cy,r,-.42,Math.PI+.42);p.stroke()
   for(const i of [-1,0,1]){const a=256+i*r*.5,b=cy+r*.25-(i?0:4);p.beginPath();p.moveTo(a,b);p.bezierCurveTo(a-14,b-r*.45,a+14,b-r*.8,a,b-r*1.3);p.stroke()}
   p.fillStyle='#fff6e2';p.font='bold '+Math.round(c.height*.36)+'px Jua,sans-serif';p.textAlign='center';p.textBaseline='middle'
   ;[...text].forEach((ch,i,all)=>p.fillText(ch,i<all.length/2?512*(.05+.26*(i+.5)/(all.length/2)):512*(.69+.26*(i-all.length/2+.5)/(all.length/2)),cy+3))
   for(let i=1;i<strips;i++)p.clearRect(512*i/strips-3,c.height*.2,6,c.height)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;m.map=map
  }else m.color.set(indigo)
  cloths.set(key,m)
 }
 const g=new T.PlaneGeometry(w,h,strips*4,3),at=g.getAttribute('position')
 // Each strip bellies out a little on its own.
 for(let i=0;i<at.count;i++){const u=(at.getX(i)/w+.5)*strips,down=.5-at.getY(i)/h;at.setZ(i,.07*down*Math.sin(u*Math.PI*2+.6)+.05*down)}
 g.computeVertexNormals();const mesh=new T.Mesh(g,m);mesh.position.set(x,y-h/2,z);mesh.castShadow=true;mesh.name='noren';parent.add(mesh)
 return mesh
}
/** A board lettered from top to bottom, or across, in the same hand as every sign on the island. */
export function uprightSign(parent:T.Object3D,text:string,w:number,h:number,x:number,y:number,z:number,ground:string,ink:string,across=false){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.8});m.name='bath-sign'
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas'),tall=across?96:Math.round(128*h/w),wide=across?Math.round(96*w/h):128;c.width=wide;c.height=tall;const p=c.getContext('2d')!,step=((across?wide:tall)-24)/text.length
  p.fillStyle=ground;p.fillRect(0,0,wide,tall);p.strokeStyle=ink;p.lineWidth=4;p.strokeRect(6,6,wide-12,tall-12)
  p.fillStyle=ink;p.font=Math.min(across?66:96,step*.92)+'px Jua,sans-serif';p.textAlign='center';p.textBaseline='middle'
  ;[...text].forEach((ch,i)=>across?p.fillText(ch,12+step*(i+.5),tall/2+4):p.fillText(ch,64,12+step*(i+.5)+4))
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;m.map=map
 }else m.color.set(ground)
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),m);mesh.position.set(x,y,z);mesh.name='bath-sign';parent.add(mesh);return mesh
}
