import * as T from 'three'
import {cardAtlas,cellBounds,faceCell,cell,type Deck} from '../art/card-atlas.ts'
import {cardSize} from './card-layout.ts'

export const thick=cardSize.thick
function rounded(w:number,h:number,r:number){
 const s=new T.Shape(),x=w/2,y=h/2
 s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0,false);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2,false)
 s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI,false);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5,false)
 return s
}
const outline=rounded(cardSize.w,cardSize.h,.052).getPoints(5)
const shapes=new Map<string,T.BufferGeometry>()
// Local +z is the face, -z the back and the edge samples the paper margin.
export function cardGeometry(deck:Deck,face?:string){
 const n=faceCell(deck,face),key=deck+n,old=shapes.get(key);if(old)return old
 const position:number[]=[],normal:number[]=[],uv:number[]=[],index:number[]=[],m=outline.length-1
 const side=(z:number,c:number)=>{
  const {u0,u1,v0,v1}=cellBounds(c),base=position.length/3
  for(const p of [new T.Vector2(),...outline.slice(0,m)]){
   position.push(p.x,p.y,z);normal.push(0,0,Math.sign(z))
   const u=p.x/cardSize.w+.5,v=p.y/cardSize.h+.5;uv.push(u0+(z>0?u:1-u)*(u1-u0),v0+v*(v1-v0))
  }
  for(let i=0;i<m;i++){const a=base+1+i,b=base+1+(i+1)%m;index.push(base,...(z>0?[a,b]:[b,a]))}
 }
 side(thick/2,n);side(-thick/2,0)
 const paper=(cell.size-6)/cell.size,base=position.length/3
 for(let i=0;i<=m;i++){const p=outline[i%m]!,l=Math.hypot(p.x,p.y);for(const z of [thick/2,-thick/2]){position.push(p.x,p.y,z);normal.push(p.x/l,p.y/l,0);uv.push(paper,1-paper)}}
 for(let i=0;i<m;i++){const a=base+i*2;index.push(a,a+1,a+2,a+1,a+3,a+2)}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
 shapes.set(key,g);return g
}
// A soft light-green light around whatever may be played right now: bright at
// the paper's edge, gone a finger's width further out.
export const halo=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,depthWrite:false})
const ringShape=(hue:number,rings:readonly (readonly [number,number])[])=>{
 const position:number[]=[],color:number[]=[],index:number[]=[],loops=rings.map(([d])=>rounded(cardSize.w+d*2,cardSize.h+d*2,.052+Math.max(0,d)).getPoints(5)),n=loops[0]!.length
 const tint=new T.Color(hue)
 loops.forEach((loop,r)=>loop.forEach(p=>{position.push(p.x,p.y,0);color.push(tint.r,tint.g,tint.b,rings[r]![1])}))
 for(let r=0;r<rings.length-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n;index.push(a,a+n,b,b,a+n,b+n)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('color',new T.Float32BufferAttribute(color,4));g.setIndex(index);return g
}
export const haloShape=ringShape(0xa6f58a,[[-.03,0],[.012,1],[.034,.92],[.115,0]])
// The top card of a pile: a firm red line that covers none of the print.
export const crownShape=ringShape(0xe8382f,[[-.012,0],[-.004,1],[.034,1],[.05,0]])
halo.side=T.DoubleSide
// Cards that cannot be played now step back into the shade.
const shades=new Map<Deck,T.MeshStandardMaterial>()
export function shaded(deck:Deck){
 let m=shades.get(deck)
 if(!m){const lit=cardAtlas(deck).material;m=lit.clone();m.map=lit.map;m.color.set(0xa9a39c);shades.set(deck,m)}
 return m
}
