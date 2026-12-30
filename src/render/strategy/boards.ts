import {rolled} from '../../world/land/chance.ts'
import * as T from 'three'
import type {Kind} from '../../world/strategy/types.ts'

// The board lies on the parlour's cloth. `x` and `z` are the steps between two
// places; pieces are made one place wide and scaled by `piece`.
export type Ground={x:number,z:number,w:number,h:number,piece:number,top:number,wide:number,deep:number}
export const grounds:Record<Kind,Ground>={
 chess:{x:.31,z:.31,w:8,h:8,piece:.31,top:.13,wide:2.48,deep:2.48},
 janggi:{x:.3,z:.268,w:9,h:10,piece:.3,top:.13,wide:2.7,deep:2.68}
}
export const spot=(g:Ground,i:number)=>({x:(i%g.w-(g.w-1)/2)*g.x,z:(Math.floor(i/g.w)-(g.h-1)/2)*g.z})
export function nearest(g:Ground,x:number,z:number){
 const c=Math.round(x/g.x+(g.w-1)/2),r=Math.round(z/g.z+(g.h-1)/2)
 return c>=0&&r>=0&&c<g.w&&r<g.h?r*g.w+c:-1
}
function grain(x:CanvasRenderingContext2D,a:number,b:number,w:number,h:number,seed:number,dark:string){
 const rand=rolled(seed*7919+13)
 x.save();x.beginPath();x.rect(a,b,w,h);x.clip();x.strokeStyle=dark
 for(let i=0;i<w/9;i++){x.lineWidth=1+rand()*2;const u=a+rand()*w,k=(rand()-.5)*14;x.beginPath();x.moveTo(u,b);x.bezierCurveTo(u+k,b+h*.3,u-k,b+h*.7,u+k*.4,b+h);x.stroke()}
 x.restore()
}
function chessTop(x:CanvasRenderingContext2D,n:number){
 const s=n/8
 for(let i=0;i<64;i++){const c=i%8,r=i>>3,dark=(c+r)%2===1;x.fillStyle=dark?'#a8744f':'#fbe6be';x.fillRect(c*s,r*s,s,s);grain(x,c*s,r*s,s,s,i+3,dark?'#7d4f3222':'#d9ad7030')}
}
function janggiTop(x:CanvasRenderingContext2D,w:number,h:number){
 x.fillStyle='#f0c070';x.fillRect(0,0,w,h);grain(x,0,0,w,h,5,'#b9783526')
 const X=(c:number)=>(c+.5)*w/9,Y=(r:number)=>(r+.5)*h/10,line=(a:number,b:number,c:number,d:number)=>{x.beginPath();x.moveTo(X(a),Y(b));x.lineTo(X(c),Y(d));x.stroke()}
 x.strokeStyle='#5f3a22';x.lineCap='round';x.lineWidth=5
 for(let c=0;c<9;c++)line(c,0,c,9);for(let r=0;r<10;r++)line(0,r,8,r)
 for(const r of [0,7]){line(3,r,5,r+2);line(5,r,3,r+2)}
 // Little ticks where soldiers and cannons start.
 x.lineWidth=3
 for(const [c,r] of [[1,2],[7,2],[1,7],[7,7],...[0,2,4,6,8].flatMap(k=>[[k,3],[k,6]])] as [number,number][])for(const a of [-1,1])for(const b of [-1,1]){
  if(c+a<0||c+a>8)continue
  const u=X(c)+a*11,v=Y(r)+b*11;x.beginPath();x.moveTo(u+a*15,v);x.lineTo(u,v);x.lineTo(u,v+b*15);x.stroke()
 }
}
export function boardModel(kind:Kind){
 const g=grounds[kind],root=new T.Group();root.name='strategy-board'
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=Math.round(1024*g.deep/g.wide)
 const x=canvas.getContext('2d')!;if(kind==='chess')chessTop(x,1024);else janggiTop(x,canvas.width,canvas.height)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const edge=.085,r=.09,w=g.wide/2+edge,d=g.deep/2+edge,s=new T.Shape()
 s.moveTo(-w+r,-d);s.lineTo(w-r,-d);s.absarc(w-r,-d+r,r,-Math.PI/2,0,false);s.lineTo(w,d-r);s.absarc(w-r,d-r,r,0,Math.PI/2,false);s.lineTo(-w+r,d);s.absarc(-w+r,d-r,r,Math.PI/2,Math.PI,false);s.lineTo(-w,-d+r);s.absarc(-w+r,-d+r,r,Math.PI,Math.PI*1.5,false)
 const mats=[new T.MeshStandardMaterial({color:kind==='chess'?0x7a4a5c:0xb97a3f,roughness:.5}),new T.MeshStandardMaterial({map,roughness:.62}),new T.MeshStandardMaterial({color:0xf0c882,roughness:.5})]
 const frame=new T.Mesh(new T.ExtrudeGeometry(s,{depth:g.top-.045,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:3,curveSegments:8}).rotateX(-Math.PI/2),mats[0]);frame.position.y=.024
 const inlay=new T.Mesh(new T.PlaneGeometry(g.wide+.036,g.deep+.036).rotateX(-Math.PI/2),mats[2]);inlay.position.y=g.top-.0015
 const top=new T.Mesh(new T.PlaneGeometry(g.wide,g.deep).rotateX(-Math.PI/2),mats[1]);top.position.y=g.top
 frame.castShadow=true;for(const m of [frame,inlay,top]){m.receiveShadow=true;root.add(m)}
 return {root,ground:g,free(){map.dispose();for(const m of mats)m.dispose()}}
}
