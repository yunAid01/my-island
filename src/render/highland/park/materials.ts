import * as T from 'three'
import type {Joiner} from '../../parts/house-kit.ts'

// Two small tiles made in code: clipped leaves and fine granite. They only
// lighten or darken the painted colours, and double as relief.
const n=256
function tile(name:string,paint:(at:Float32Array,roll:()=>number)=>void){
 let seed=name.length*7919+31
 const at=new Float32Array(n*n);paint(at,()=>(seed=seed*16807%2147483647)/2147483647)
 const pixels=new Uint8Array(n*n*4)
 at.forEach((v,i)=>{const b=Math.round(Math.max(0,Math.min(1,v))*255);pixels.set([b,b,b,255],i*4)})
 const t=new T.DataTexture(pixels,n,n);t.name=name;t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true
 return t
}
function leaves(at:Float32Array,roll:()=>number){
 at.fill(.42)
 for(let k=0;k<1500;k++){
  const x=roll()*n,y=roll()*n,a=roll()*Math.PI,long=8+roll()*5,wide=long*.46,tone=.68+.32*roll(),c=Math.cos(a),s=Math.sin(a)
  for(let j=-13;j<=13;j++)for(let i=-13;i<=13;i++){
   const u=(i*c+j*s)/long,v=(j*c-i*s)/(wide*(1-.55*Math.abs(u))),e=u*u+v*v
   if(e>=1||Math.abs(u)>1)continue
   at[((Math.floor(y)+j+n)&255)*n+((Math.floor(x)+i+n)&255)]=tone*(1-.3*e)*(Math.abs(v)<.16?.86:1)
  }
 }
}
function granite(at:Float32Array,roll:()=>number){
 const wave=(x:number,y:number)=>Math.sin(x*Math.PI*2/n)*Math.cos(y*Math.PI*2/n)
 for(let i=0;i<at.length;i++){const x=i%n,y=i/n|0;at[i]=.86+.035*wave(x*2+9*wave(y,x),y*3)+.03*wave(x*5,y*4+12*wave(x,y))+(roll()-.5)*.1}
 for(let k=0;k<1500;k++){
  const x=roll()*n|0,y=roll()*n|0,r=1+roll()*1.7,d=roll()<.6?-.2-.12*roll():.12
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<r*r)at[((y+j+n)&255)*n+((x+i+n)&255)]!+=d*(1-Math.hypot(i,j)/3)
 }
}
// Rough bark: broken ridges along the log, deep between them.
function bark(at:Float32Array,roll:()=>number){
 const phase=Array.from({length:12},()=>roll()*6.28)
 for(let i=0;i<at.length;i++){
  const x=i%n/n*Math.PI*2,y=(i/n|0)/n*Math.PI*2,bend=y*13+1.3*Math.sin(x*2+phase[0]!)+.8*Math.sin(x*5+y+phase[1]!)
  const ridge=Math.abs(Math.sin(bend+.6*Math.sin(x*9+phase[2]!+y*3))),split=Math.sin(x*7+phase[Math.floor((bend/3.14)%12+12)%12]!*2)>.88?-.22:0
  at[i]=.5+.42*Math.sqrt(ridge)+split+(roll()-.5)*.1
 }
}
const finish=(name:string,paint:typeof leaves,bump:number,roughness:number)=>{
 const map=tile(name,paint),m=new T.MeshStandardMaterial({vertexColors:true,map,bumpMap:map,bumpScale:bump,roughness});m.name=name;return m
}
type Paints=Record<'leaf'|'stone'|'bark',T.MeshStandardMaterial>
let made:Paints|undefined
export const parkPaint=()=>made??={leaf:finish('park-leaf',leaves,2.2,.86),stone:finish('park-granite',granite,.8,.9),bark:finish('park-bark',bark,2.4,.92)}
// Project the tile on each flat triangle from the side it faces.
export function boxed(g:T.BufferGeometry,size:number){
 const p=g.getAttribute('position'),normal=g.getAttribute('normal'),uv=new Float32Array(p.count*2)
 for(let i=0;i<p.count;i+=3){
  let a=0,b=0,c=0
  for(let j=i;j<i+3;j++){a+=normal.getX(j);b+=normal.getY(j);c+=normal.getZ(j)}
  a=Math.abs(a);b=Math.abs(b);c=Math.abs(c)
  for(let j=i;j<i+3;j++){
   const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
   uv[j*2]=(a>b&&a>c?z:x)/size;uv[j*2+1]=(b>=a&&b>=c?z:y)/size
  }
 }
 return g.setAttribute('uv',new T.BufferAttribute(uv,2))
}
export function finishBake(k:Joiner,name:string,kind:'leaf'|'stone',size:number){
 const m=k.bake(name,true);boxed(m.geometry,size);m.material=parkPaint()[kind];return m
}
