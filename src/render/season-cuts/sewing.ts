// Turning cloth from a profile and stitching trimmings onto its surface.
import * as T from 'three'
import {group,shape} from '../toys.ts'
import {bead,cord,deeper,leafBlade,motif,petal,stamp} from '../season-motifs.ts'

export const {sin,cos,PI,atan,atan2,max,min,sign}=Math
export const tau=2*PI
// height, radius, sideways offset, ripple of the hem
export type Ring=readonly [number,number,number?,number?]
export type Profile={rows:readonly Ring[],deep:number,fine?:readonly Ring[]}
type Side=-1|1
export const sides:readonly Side[]=[-1,1]

// Cloth is turned round the body from a profile. Anything stitched to it asks
// the same profile where the surface is, so trimmings never float or sink.
export function sew(p:T.Object3D,c:number,f:Profile,folds=6){
 const deep=f.deep,rows=f.fine??f.rows
 const pos:number[]=[],index:number[]=[],n=folds>8?72:48
 rows.forEach(([y,r,off=0,wave=0],i)=>{
  for(let j=0;j<n;j++){
   const a=j*tau/n,k=i*n+j,l=i*n+(j+1)%n,w=sin(folds*a+.3)
   pos.push((r+wave*.5*w)*sin(a)+off,y+wave*w,(r+wave*.5*w)*deep*cos(a)-.04)
   if(i)index.push(k-n,l-n,k,k,l-n,l)
  }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(index);g.computeVertexNormals()
 return shape(p,g,c,0,0,0)
}
// Soft cloth has no corners: a curve through the pattern's own rings.
export function soften(rows:readonly Ring[]):readonly Ring[]{
 const out:Ring[]=[],at=(i:number)=>rows[max(0,min(rows.length-1,i))]!,n=4
 const mid=(a:number,b:number,c:number,d:number,t:number)=>{
  // Tangents are limited so a flat brim or a cuff never overshoots.
  const s=c-b,m0=(b-a)*s>0?min(Math.abs((c-a)/2),2*Math.abs(s))*sign(s):0,m1=(d-c)*s>0?min(Math.abs((d-b)/2),2*Math.abs(s))*sign(s):0
  return b+m0*t+(3*s-2*m0-m1)*t*t+(m0+m1-2*s)*t*t*t
 }
 for(let i=0;i<rows.length-1;i++)for(let k=0;k<n;k++){
  const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],t=k/n
  // The very top closes over like a dome instead of a lid.
  const lid=c[1]===0,f=(j:number)=>mid(a[j]??0,b[j]??0,c[j]??0,d[j]??0,t)
  out.push(lid?[b[0]+(c[0]-b[0])*sin(t*PI/2),b[1]*cos(t*PI/2),(b[2]??0)+((c[2]??0)-(b[2]??0))*t,f(3)]:[f(0),f(1),f(2),f(3)])
 }
 return [...out,rows.at(-1)!]
}
export const stiff=new Set(['boater','top','crown','tiara','headband','visor','fanband','crest','sunburst','leafcrown','gat','ayam','jokduri'])
export function measure(f:Profile,y:number){
 const rows=f.fine??f.rows
 let i=1
 while(i<rows.length-1&&rows[i]![0]<y)i++
 const [y0,r0,o0=0]=rows[i-1]!,[y1,r1,o1=0]=rows[i]!
 const t=y1===y0?1:min(1,max(0,(y-y0)/(y1-y0)))
 return {r:r0+(r1-r0)*t,off:o0+(o1-o0)*t,slope:y1===y0?0:(r1-r0)/(y1-y0)}
}
// A frame on the cloth: +z leaves the surface, +y runs up it.
export function pin(p:T.Object3D,f:Profile,y:number,a:number,lift=.012){
 const {r,off,slope}=measure(f,y)
 const g=group(p,r*sin(a)+off,y,r*f.deep*cos(a)-.04)
 g.rotation.order='YXZ'
 g.rotation.set(atan(max(-1.7,min(1.2,slope))),atan2(sin(a),cos(a)/f.deep),0)
 g.translateZ(lift)
 return g
}
// A loose piece that hangs (or stands) along the cloth: +y runs from `y`
// towards `end` on a straight chord, clear of every bulge between them.
export function hang(p:T.Object3D,f:Profile,y:number,end:number,a:number,lift=.02){
 const at=(h:number)=>{const m=measure(f,h);return new T.Vector3(m.r*sin(a)+m.off,h,m.r*f.deep*cos(a)-.04)}
 const from=at(y),to=at(max(f.rows[0]![0],end)),out=new T.Vector3(sin(a),0,cos(a)/f.deep).normalize()
 let clear=0
 for(const t of [.25,.5,.75]){const h=y+(to.y-y)*t;clear=max(clear,at(h).sub(from.clone().lerp(to,t)).dot(out))}
 const up=to.clone().sub(from).normalize(),side=new T.Vector3().crossVectors(up,out).normalize(),front=new T.Vector3().crossVectors(side,up)
 const g=group(p);g.position.copy(from).addScaledVector(out,lift+clear)
 g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side,up,front))
 return g
}
// A shaped sheet with body, from one angle to another: bills, flaps, lappets.
export function panel(p:T.Object3D,c:number,rows:readonly (readonly [number,number])[],from:number,to:number,round=1,thick=.03){
 const pos:number[]=[],index:number[]=[],n=20,m=rows.length,deep=.9
 const loop=[...rows.map(([y,r])=>[y+thick,r] as const),...rows.slice().reverse().map(([y,r])=>[y,r] as const)]
 for(let i=0;i<=n;i++){
  const t=i/n,a=from+(to-from)*t,k=round?Math.pow(max(0,sin(PI*t)),.55):1
  for(const [y,r] of loop){const [y0,r0]=rows[0]!,q=r0+(r-r0)*k;pos.push(q*sin(a),y0+(y-y0)*(round?.35+.65*k:1),q*deep*cos(a)-.04)}
  if(i)for(let j=0;j<2*m;j++){const l=(j+1)%(2*m),u=(i-1)*2*m,v=i*2*m;index.push(u+j,v+j,u+l,u+l,v+j,v+l)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
 return shape(p,g,c,0,0,0)
}
export const bill=(p:T.Object3D,c:number,y:number,reach:number,dip=.07)=>panel(p,c,[[y,.86],[y-dip*.25,.86+(reach-.86)*.5],[y-dip,reach]],-1.05,1.05)
export const lapels=(p:T.Object3D,f:Profile,c:number,y=.68,s=.15)=>{for(const e of sides){const g=pin(p,f,y,e*.3,.026);g.scale.x=e;stamp(g,'lapel',c,.02,0,0,s*.72,s,.07)}}
export const around=(n:number,fn:(a:number,i:number)=>void,from=0)=>{for(let i=0;i<n;i++)fn(from+i*tau/n,i)}
export const strip=(p:T.Object3D,f:Profile,c:number,y0:number,y1:number,out=.014,wave=0)=>{
 const a=measure(f,y0),b=measure(f,y1),e=.012
 return sew(p,c,{deep:f.deep+.01,rows:[[y0,a.r,a.off,wave],[y0+e,a.r+out,a.off,wave],[y1-e,b.r+out,b.off],[y1,b.r,b.off]]})
}
// A cord that hugs the cloth through a list of [height, angle].
export const along=(p:T.Object3D,f:Profile,c:number,r:number,path:readonly (readonly [number,number])[],lift=.012)=>cord(p,c,r,path.map(([y,a])=>{
 const m=measure(f,y);return [(m.r+lift)*sin(a)+m.off,y,(m.r+lift)*f.deep*cos(a)-.04] as [number,number,number]
}))
export function bow(p:T.Object3D,c:number,s:number,tails=true){
 for(const e of sides){
  shape(p,petal(),c,0,0,.04,s*.52,s,s*.3).rotation.z=-e*1.42
  shape(p,petal(),deeper(c,.18),0,0,.07,s*.22,s*.72,s*.2).rotation.z=-e*1.42
  if(tails)shape(p,leafBlade(),c,e*s*.1,0,.02,s*.24,s*1.15,s*.16).rotation.z=PI+e*.36
 }
 bead(p,deeper(c,.12),0,0,s*.24,s*.2,s*.24,s*.18)
}
export function scatter(p:T.Object3D,f:Profile,kind:string,c:number,y0:number,y1:number,size:number,n=8,rows=3){
 for(let j=0;j<rows;j++)around(n,a=>motif(pin(p,f,y0+(y1-y0)*(j+.5)/rows,a),kind,c,size),(j%2)*PI/n+.2)
}
