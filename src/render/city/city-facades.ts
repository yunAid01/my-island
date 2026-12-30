import * as T from 'three'
import {cells,type Style} from './city-walls.ts'

// Facade sheets, drawn in real bays: the wall with its brick, stone or panel
// courses, framed windows with curtains and sills, the lit panes alone for the
// night, and a height map, so the windows sit back into the wall in the light.
const px=128,side=px*cells
function rng(seed:number){return ()=>{seed=(seed*16807)%2147483647;return seed/2147483647}}
type Ink=CanvasRenderingContext2D
const sheet=(fill:string)=>{const c=document.createElement('canvas');c.width=c.height=side;const g=c.getContext('2d')!;g.fillStyle=fill;g.fillRect(0,0,side,side);return {c,g}}
const grey=(v:number)=>`rgb(${v},${v},${v})`

function courses(g:Ink,h:Ink,r:()=>number,wide:number,tall:number,tones:readonly string[],joint:string){
 g.fillStyle=joint;g.fillRect(0,0,side,side);h.fillStyle=grey(96);h.fillRect(0,0,side,side)
 for(let j=0;j*tall<side;j++)for(let i=-1;i*wide<side;i++){
  // Blocks that cross the edge are drawn twice, so the sheet still tiles.
  const x=i*wide+(j%2)*wide/2,y=j*tall,tone=tones[Math.floor(r()*tones.length)]!
  for(const o of x<0?[0,side]:[0]){
   g.fillStyle=tone;g.fillRect(x+o+1.5,y+1.5,wide-3,tall-3)
   g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x+o+1.5,y+1.5,wide-3,2);g.fillStyle='rgba(60,40,30,.13)';g.fillRect(x+o+1.5,y+tall-3.5,wide-3,2)
   h.fillStyle=grey(124);h.fillRect(x+o+1.5,y+1.5,wide-3,tall-3);h.fillStyle=grey(134);h.fillRect(x+o+4,y+4,wide-8,tall-8)
  }
 }
}
// Glass with the sky in it: deep at the foot, bright at the head, two streaks.
function glass(g:Ink,x:number,y:number,w:number,h:number,low:string,high:string){
 const sky=g.createLinearGradient(x,y,x+w*.25,y+h);sky?.addColorStop(0,high);sky?.addColorStop(1,low)
 g.fillStyle=sky;g.fillRect(x,y,w,h)
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='rgba(255,255,255,.2)'
 for(const [a,b] of [[.15,.17],[.4,.06]] as const){g.beginPath();g.moveTo(x+w*a,y+h);g.lineTo(x+w*(a+b),y+h);g.lineTo(x+w*(a+b+.38),y);g.lineTo(x+w*(a+.38),y);g.fill()}
 g.restore();g.fillStyle='rgba(20,40,60,.3)';g.fillRect(x,y,w,5);g.fillRect(x,y,4,h)
}
export function facade(style:Style){
 const r=rng(style.length*977+13),day=sheet('#f6f2ea'),lit=sheet('#000'),tall=sheet(grey(128)),g=day.g,h=tall.g
 if(style==='shutter')courses(g,h,r,32,16,['#f4e6da','#ead4c6','#f9efe6','#e2c8b8','#f1ddd0'],'#cdbfb2')
 else if(style==='grid')courses(g,h,r,64,32,['#f7f3ea','#f0eadf','#fbf8f1','#ebe4d8'],'#cfc7ba')
 else if(style==='ribbon')courses(g,h,r,128,64,['#f3f1ec','#e9e8e4','#f8f6f1'],'#b9bcbd')
 for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
  const x=i*px,y=j*px,on=r()<.24
  const pane=(u:number,v:number,w:number,t:number,low='#48718d',high='#a9d3e4')=>{
   if(on){const warm=g.createLinearGradient(u,v,u,v+t);warm?.addColorStop(0,'#fff0c4');warm?.addColorStop(1,'#f6cf8c');g.fillStyle=warm;g.fillRect(u,v,w,t);lit.g.fillStyle='#ffd99a';lit.g.fillRect(u,v,w,t)}else glass(g,u,v,w,t,low,high)
   h.fillStyle=grey(44);h.fillRect(u,v,w,t)
  }
  const bar=(u:number,v:number,w:number,t:number,c:string,up:number,night=true)=>{g.fillStyle=c;g.fillRect(u,v,w,t);h.fillStyle=grey(up);h.fillRect(u,v,w,t);if(night){lit.g.fillStyle='#000';lit.g.fillRect(u,v,w,t)}}
  if(style==='glass'){
   // Curtain wall: tall panes, a dark spandrel at each floor, slim mullions.
   const cool=r()<.5;pane(x,y,px,px-26,cool?'#5f94b4':'#6ea6bf',cool?'#b5dcea':'#cdeaf0')
   if(on){g.fillStyle='rgba(120,80,50,.4)';g.fillRect(x+18+r()*50,y+px-62,26,36)}
   bar(x,y+px-26,px,26,'#7d9db0',96);bar(x,y+px-26,px,4,'#eef5f6',200);bar(x,y+px-4,px,4,'#dfeaee',200)
   for(const u of [0,px/2])bar(x+u-(u?2:0),y,u?4:6,px,'#e6eff2',220)
   continue
  }
  if(style==='ribbon'){
   pane(x,y+26,px,62);if(r()<.45){g.fillStyle='rgba(247,243,232,.82)';const drop=12+r()*30;for(let q=0;q<drop;q+=5)g.fillRect(x+4,y+28+q,px-8,3.4)}
   bar(x+px-7,y+24,7,66,'#edf2f2',190);bar(x+px/2-2,y+26,4,62,'#dbe4e6',150);bar(x,y+20,px,7,'#e3e8e8',210);bar(x,y+86,px,9,'#fbfaf5',235);g.fillStyle='rgba(40,50,60,.24)';g.fillRect(x,y+95,px,5)
   continue
  }
  const w=68,t=74,u=x+(px-w)/2,v=y+22
  // Surround, recessed sash, curtains and a sill that throws a little shade.
  bar(u-9,v-9,w+18,t+18,style==='shutter'?'#fbf5e9':'#e9ecec',178);g.fillStyle='rgba(70,55,45,.18)';g.fillRect(u-9,v+t+9,w+18,3)
  pane(u,v,w,t)
  if(r()<.6){const c=['rgba(255,246,228,.88)','rgba(244,196,170,.85)','rgba(188,214,196,.85)'][Math.floor(r()*3)]!;for(const s of [0,1])for(let q=0;q<3;q++){g.fillStyle=c;g.fillRect(s?u+w-6-q*6:u+q*6,v+3,5,t-4)}}
  bar(u+w/2-3,v,6,t,'#f4f3ec',150,true);bar(u,v+t*.36,w,5,'#f4f3ec',150,true)
  bar(u-14,v+t+4,w+28,9,'#fffaf0',240)
  if(style==='shutter')for(const s of [-1,1]){
   const c=['#5aa09a','#d98a6a','#6d88b8'][Math.floor(r()*3)]!,a=s<0?u-27:u+w+9;bar(a,v-4,18,t+8,c,205)
   for(let q=0;q<9;q++){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(a+3,v+2+q*8,12,2.5);h.fillStyle=grey(165);h.fillRect(a+3,v+2+q*8,12,3)}
  }
 }
 const tex=(c:HTMLCanvasElement,color=true)=>{const m=new T.CanvasTexture(c);m.wrapS=m.wrapT=T.RepeatWrapping;if(color)m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m}
 return {map:tex(day.c),lit:tex(lit.c),height:tex(tall.c,false)}
}
