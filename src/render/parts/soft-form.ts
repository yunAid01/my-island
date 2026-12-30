import * as T from 'three'

// Soft sculpting. A body is described as a few balls and limbs that melt into
// each other, then skinned once, so there is never a seam where parts meet.
// Clothes are the same body grown a little and trimmed, so they always fit.
export type Field=(x:number,y:number,z:number)=>number
const {min,max,abs}=Math,hypot=(a:number,b:number,c=0)=>Math.sqrt(a*a+b*b+c*c) // far cheaper than Math.hypot
export function ball(x:number,y:number,z:number,rx:number,ry=rx,rz=rx,tilt=0,nod=0):Field{
 const c=Math.cos(tilt),s=Math.sin(tilt),cn=Math.cos(nod),sn=Math.sin(nod)
 return (px,py,pz)=>{
  const dx=px-x,dy=py-y,dz=pz-z,u=dx*c+dy*s,v0=dy*c-dx*s,v=v0*cn+dz*sn,w=dz*cn-v0*sn
  const k=hypot(u/rx,v/ry,w/rz)
  return k<.001?-min(rx,ry,rz):k*(k-1)/hypot(u/(rx*rx),v/(ry*ry),w/(rz*rz))
 }
}
type Point=readonly [number,number,number]
// A limb through several points, each with its own thickness.
export function limb(points:readonly Point[],radii:readonly number[]):Field{
 return (x,y,z)=>{
  let best=Infinity
  for(let i=0;i<points.length-1;i++){
   const a=points[i]!,b=points[i+1]!,bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2]
   const t=min(1,max(0,((x-a[0])*bx+(y-a[1])*by+(z-a[2])*bz)/(bx*bx+by*by+bz*bz)))
   best=min(best,hypot(x-a[0]-bx*t,y-a[1]-by*t,z-a[2]-bz*t)-radii[i]!*(1-t)-radii[i+1]!*t)
  }
  return best
 }
}
export function block(x:number,y:number,z:number,w:number,h:number,d:number,round=.03,tilt=0):Field{
 const c=Math.cos(tilt),s=Math.sin(tilt)
 return (px,py,pz)=>{
  const dx=px-x,dy=py-y,a=abs(dx*c+dy*s)-w+round,b=abs(dy*c-dx*s)-h+round,e=abs(pz-z)-d+round
  return hypot(max(a,0),max(b,0),max(e,0))+min(0,max(a,b,e))-round
 }
}
export function hoop(x:number,y:number,z:number,r:number,thick:number,squash=1,nod=0):Field{
 const c=Math.cos(nod),s=Math.sin(nod)
 return (px,py,pz)=>{const dx=px-x,dy=(py-y)*c+(pz-z)*s,dz=((pz-z)*c-(py-y)*s)/squash;return hypot(hypot(dx,dz)-r,dy)-thick}
}
const blend=(a:number,b:number,k:number)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25}
export const melt=(k:number,...parts:Field[]):Field=>(x,y,z)=>{let d=parts[0]!(x,y,z);for(let i=1;i<parts.length;i++)d=blend(d,parts[i]!(x,y,z),k);return d}
export const trim=(a:Field,b:Field,k=.03):Field=>(x,y,z)=>-blend(-a(x,y,z),-b(x,y,z),k)
export const carveOut=(a:Field,b:Field,k=.03):Field=>(x,y,z)=>-blend(-a(x,y,z),b(x,y,z),k)
export const grow=(a:Field,by:number):Field=>(x,y,z)=>a(x,y,z)-by
export const both=(a:Field):Field=>(x,y,z)=>a(abs(x),y,z)
export const shift=(a:Field,dx:number,dy:number,dz:number):Field=>(x,y,z)=>a(x-dx,y-dy,z-dz)

// Through the same points without corners, for tails and curls.
export function curl(points:readonly Point[],radii:readonly number[],steps=4):Field{
 const path:Point[]=[],size:number[]=[],n=points.length
 const mix=(a:number,b:number,c:number,d:number,t:number)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)
 for(let i=0;i<n-1;i++)for(let k=0;k<steps;k++){
  const t=k/steps,q=[max(0,i-1),i,i+1,min(n-1,i+2)].map(j=>points[j]!),r=[max(0,i-1),i,i+1,min(n-1,i+2)].map(j=>radii[j]!)
  path.push([0,1,2].map(e=>mix(q[0]![e]!,q[1]![e]!,q[2]![e]!,q[3]![e]!,t)) as unknown as Point);size.push(mix(r[0]!,r[1]!,r[2]!,r[3]!,t))
 }
 path.push(points[n-1]!);size.push(radii[n-1]!)
 return limb(path,size)
}

export type Paint=number|((x:number,y:number,z:number)=>number)
// `within` keeps only the part of a surface inside another form, cut exactly
// along its outline; `lip` folds that cut edge inwards, like a hem. `on` is
// what the piece lies against: skin buried inside it is left out.
export type Piece={form:Field,paint:Paint,cell?:number,on?:Field,within?:Field,lip?:number}
export type Skin={position:number[],normal:number[],color:number[],index:number[]}
const reach=1.75,edges:[number,number][]=[]
for(let a=0;a<8;a++)for(const bit of [1,2,4])if(!(a&bit))edges.push([a,a|bit])
const shade=new T.Color(),span=4,slack=1.5
// Surface nets: one vertex per crossed cell, slid onto the true surface, with
// its normal read from the field. Empty space is skipped in ever smaller cubes.
function surface({form,paint,on,within,cell:h=.05,lip}:Piece):Skin{
 const out:Skin={position:[],normal:[],color:[],index:[]},{position,normal,color}=out
 const n=1024,origin=-reach,cells=new Map<number,number>(),found:number[]=[]
 const at=(i:number)=>origin+i*h,id=(i:number,j:number,k:number)=>(k*n+j)*n+i
 // Four samples give the slope; the cubes are small enough for that.
 const g=[0,0,0,1],slope=(x:number,y:number,z:number)=>{
  const e=h*.25,a=form(x+e,y-e,z-e),b=form(x-e,y-e,z+e),c=form(x-e,y+e,z-e),d=form(x+e,y+e,z+e)
  const u=a-b-c+d,v=c+d-a-b,w=b+d-a-c,l=hypot(u,v,w)||1;g[0]=u/l;g[1]=v/l;g[2]=w/l;g[3]=l/(4*e)
 }
 const values=new Float32Array((span+1)**3),q=span+1
 function visit(i:number,j:number,k:number,size:number){
  const half=size*h/2,far=half*1.733*slack,x=at(i)+half,y=at(j)+half,z=at(k)+half
  if(abs(form(x,y,z))>far||within&&within(x,y,z)>far+h)return
  if(size>span){const s=size/2;for(let c=0;c<8;c++)visit(i+(c&1)*s,j+(c>>1&1)*s,k+(c>>2&1)*s,s);return}
  for(let c=0;c<q;c++)for(let b=0;b<q;b++)for(let a=0;a<q;a++)values[(c*q+b)*q+a]=form(at(i+a),at(j+b),at(k+c))
  for(let c=0;c<span;c++)for(let b=0;b<span;b++)for(let a=0;a<span;a++){
   const base=(c*q+b)*q+a;let mask=0
   for(let m=0;m<8;m++)if(values[base+(m&1)+(m>>1&1)*q+(m>>2)*q*q]!<0)mask|=1<<m
   if(mask===0||mask===255)continue
   let px=0,py=0,pz=0,count=0
   for(const [s,t] of edges)if((mask>>s&1)!==(mask>>t&1)){
    const v=values[base+(s&1)+(s>>1&1)*q+(s>>2)*q*q]!,w=values[base+(t&1)+(t>>1&1)*q+(t>>2)*q*q]!,u=v/(v-w)
    px+=(s&1)+((t&1)-(s&1))*u;py+=(s>>1&1)+((t>>1&1)-(s>>1&1))*u;pz+=(s>>2)+((t>>2)-(s>>2))*u;count++
   }
   px=at(i+a+px/count);py=at(j+b+py/count);pz=at(k+c+pz/count)
   for(let step=0;step<3;step++){
    const off=form(px,py,pz);if(step&&abs(off)<h*.02)break
    slope(px,py,pz)
    const d=max(-h*.45,min(h*.45,off/max(g[3]!,.3)));px-=g[0]!*d;py-=g[1]!*d;pz-=g[2]!*d
   }
   slope(px,py,pz)
   cells.set(id(i+a,j+b,k+c),position.length/3);found.push(i+a,j+b,k+c,mask)
   position.push(px,py,pz);normal.push(g[0]!,g[1]!,g[2]!)
  }
 }
 let whole=span;while(whole*h<reach*2)whole*=2
 visit(0,0,0,whole)
 const total=position.length/3,buried=on?Array.from({length:total},(_,i)=>on(position[i*3]!,position[i*3+1]!,position[i*3+2]!)<-h*.5):undefined
 let index:number[]=[]
 const face=(a:number|undefined,b:number|undefined,c:number|undefined,d:number|undefined,flip:number|boolean)=>{
  if(a===undefined||b===undefined||c===undefined||d===undefined)return
  if(buried&&buried[a]&&buried[b]&&buried[c]&&buried[d])return
  if(flip)index.push(a,c,b,a,d,c);else index.push(a,b,c,a,c,d)
 }
 for(let f=0;f<found.length;f+=4){
  const i=found[f]!,j=found[f+1]!,k=found[f+2]!,mask=found[f+3]!,inside=mask&1,cell=(a:number,b:number,c:number)=>cells.get(id(i-a,j-b,k-c)),here=cell(0,0,0)
  if(inside!==(mask>>1&1))face(cell(0,1,1),cell(0,0,1),here,cell(0,1,0),!inside)
  if(inside!==(mask>>2&1))face(cell(1,0,1),cell(1,0,0),here,cell(0,0,1),!inside)
  if(inside!==(mask>>4&1))face(cell(1,1,0),cell(0,1,0),here,cell(1,0,0),!inside)
 }
 if(within)index=cut(out,index,within,lip??0,h)
 for(let i=0;i<position.length;i+=3){shade.setHex(typeof paint==='number'?paint:paint(position[i]!,position[i+1]!,position[i+2]!));color.push(shade.r,shade.g,shade.b)}
 out.index=index
 return out
}
function cut({position,normal}:Skin,index:number[],within:Field,lip:number,h:number){
 const side=Array.from({length:position.length/3},(_,i)=>within(position[i*3]!,position[i*3+1]!,position[i*3+2]!)),kept:number[]=[],made=new Map<string,number>()
 const add=(p:readonly number[],m:readonly number[])=>{position.push(p[0]!,p[1]!,p[2]!);normal.push(m[0]!,m[1]!,m[2]!);return position.length/3-1}
 function border(a:number,b:number){
  if(a>b)[a,b]=[b,a]
  const key=a+'_'+b,old=made.get(key);if(old!==undefined)return old
  // Two secant steps put the point on the outline itself.
  const p=(t:number)=>[0,1,2].map(k=>position[a*3+k]!+(position[b*3+k]!-position[a*3+k]!)*t)
  let lo=0,hi=1,vl=side[a]!,vh=side[b]!,t=vl/(vl-vh)
  for(let i=0;i<2;i++){const q=p(t),v=within(q[0]!,q[1]!,q[2]!);if(v<0===vl<0){lo=t;vl=v}else{hi=t;vh=v}t=vl===vh?t:lo+(hi-lo)*vl/(vl-vh)}
  const m=[0,1,2].map(k=>normal[a*3+k]!+(normal[b*3+k]!-normal[a*3+k]!)*t),l=hypot(m[0]!,m[1]!,m[2]!)||1
  const made_=add(p(t),m.map(v=>v/l));made.set(key,made_);return made_
 }
 const hem:[number,number][]=[]
 for(let f=0;f<index.length;f+=3){
  const ring:number[]=[],tri=[index[f]!,index[f+1]!,index[f+2]!],crossed:number[]=[]
  for(let e=0;e<3;e++){
   const a=tri[e]!,b=tri[(e+1)%3]!
   if(side[a]!<0)ring.push(a)
   if(side[a]!<0!==side[b]!<0){const c=border(a,b);ring.push(c);crossed.push(side[a]!<0?c:-c-1)}
  }
  for(let k=1;k<ring.length-1;k++)kept.push(ring[0]!,ring[k]!,ring[k+1]!)
  // The cut runs from where the outline leaves the shape to where it returns.
  if(crossed.length===2){const out=crossed.find(c=>c>=0),back=crossed.find(c=>c<0);if(out!==undefined&&back!==undefined)hem.push([out,-back-1])}
 }
 if(lip){
  const rim=new Map<number,[number,number]>()
  const fold=(i:number)=>{
   let pair=rim.get(i);if(pair)return pair
   const p=position.slice(i*3,i*3+3),m=normal.slice(i*3,i*3+3),e=h*.3
   const o=[within(p[0]!+e,p[1]!,p[2]!)-within(p[0]!-e,p[1]!,p[2]!),within(p[0]!,p[1]!+e,p[2]!)-within(p[0]!,p[1]!-e,p[2]!),within(p[0]!,p[1]!,p[2]!+e)-within(p[0]!,p[1]!,p[2]!-e)]
   const l=hypot(o[0]!,o[1]!,o[2]!)||1,facing=o.map((v,k)=>v/l*.85+m[k]!*.5),q=hypot(facing[0]!,facing[1]!,facing[2]!)||1,unit=facing.map(v=>v/q)
   rim.set(i,pair=[add(p,unit),add(p.map((v,k)=>v-m[k]!*lip),unit)]);return pair
  }
  for(const [a,b] of hem){const [a0,a1]=fold(a),[b0,b1]=fold(b);kept.push(b0,a0,a1,b0,a1,b1)}
 }
 return kept
}
export function assemble(skins:readonly Skin[]){
 const place:number[]=[],index:number[]=[],position:number[]=[],normal:number[]=[],color:number[]=[]
 for(const s of skins){
  const used=new Map<number,number>()
  for(const i of s.index){
   let n=used.get(i)
   if(n===undefined){n=place.length;used.set(i,n);place.push(i);for(let k=0;k<3;k++){position.push(s.position[i*3+k]!);normal.push(s.normal[i*3+k]!);color.push(s.color[i*3+k]!)}}
   index.push(n)
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,data] of [['position',position],['normal',normal],['color',color]] as const)g.setAttribute(name,new T.Float32BufferAttribute(data,3))
 g.setIndex(index)
 return g
}
export const sculptPiece=surface
export const sculpt=(pieces:readonly Piece[])=>assemble(pieces.map(surface))
