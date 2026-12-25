import * as T from 'three'
import {cutting,type SeasonOutfit,type Stitch} from '../world/season-clothes.ts'
import {group,shape} from './toys.ts'
import {tailored} from './tailoring.ts'
import {ball,bead,cord,deeper,leafBlade,mix,motif,paler,petal,stamp,thread} from './season-motifs.ts'

const {sin,cos,PI,atan,atan2,max,min,sign}=Math
const tau=2*PI
// height, radius, sideways offset, ripple of the hem
type Ring=readonly [number,number,number?,number?]
type Profile={rows:readonly Ring[],deep:number,fine?:readonly Ring[]}
type Side=-1|1
const sides:readonly Side[]=[-1,1]

// Cloth is turned round the body from a profile. Anything stitched to it asks
// the same profile where the surface is, so trimmings never float or sink.
function sew(p:T.Object3D,c:number,f:Profile,folds=6){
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
function soften(rows:readonly Ring[]):readonly Ring[]{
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
const stiff=new Set(['boater','top','crown','tiara','headband','visor','fanband','crest','sunburst','leafcrown','gat','ayam','jokduri'])
function measure(f:Profile,y:number){
 const rows=f.fine??f.rows
 let i=1
 while(i<rows.length-1&&rows[i]![0]<y)i++
 const [y0,r0,o0=0]=rows[i-1]!,[y1,r1,o1=0]=rows[i]!
 const t=y1===y0?1:min(1,max(0,(y-y0)/(y1-y0)))
 return {r:r0+(r1-r0)*t,off:o0+(o1-o0)*t,slope:y1===y0?0:(r1-r0)/(y1-y0)}
}
// A frame on the cloth: +z leaves the surface, +y runs up it.
function pin(p:T.Object3D,f:Profile,y:number,a:number,lift=.012){
 const {r,off,slope}=measure(f,y)
 const g=group(p,r*sin(a)+off,y,r*f.deep*cos(a)-.04)
 g.rotation.order='YXZ'
 g.rotation.set(atan(max(-1.7,min(1.2,slope))),atan2(sin(a),cos(a)/f.deep),0)
 g.translateZ(lift)
 return g
}
// A loose piece that hangs (or stands) along the cloth: +y runs from `y`
// towards `end` on a straight chord, clear of every bulge between them.
function hang(p:T.Object3D,f:Profile,y:number,end:number,a:number,lift=.02){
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
function panel(p:T.Object3D,c:number,rows:readonly (readonly [number,number])[],from:number,to:number,round=1,thick=.03){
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
const bill=(p:T.Object3D,c:number,y:number,reach:number,dip=.07)=>panel(p,c,[[y,.86],[y-dip*.25,.86+(reach-.86)*.5],[y-dip,reach]],-1.05,1.05)
const lapels=(p:T.Object3D,f:Profile,c:number,y=.68,s=.15)=>{for(const e of sides){const g=pin(p,f,y,e*.3,.026);g.scale.x=e;stamp(g,'lapel',c,.02,0,0,s*.72,s,.07)}}
const around=(n:number,fn:(a:number,i:number)=>void,from=0)=>{for(let i=0;i<n;i++)fn(from+i*tau/n,i)}
const strip=(p:T.Object3D,f:Profile,c:number,y0:number,y1:number,out=.014,wave=0)=>{
 const a=measure(f,y0),b=measure(f,y1),e=.012
 return sew(p,c,{deep:f.deep+.01,rows:[[y0,a.r,a.off,wave],[y0+e,a.r+out,a.off,wave],[y1-e,b.r+out,b.off],[y1,b.r,b.off]]})
}
// A cord that hugs the cloth through a list of [height, angle].
const along=(p:T.Object3D,f:Profile,c:number,r:number,path:readonly (readonly [number,number])[],lift=.012)=>cord(p,c,r,path.map(([y,a])=>{
 const m=measure(f,y);return [(m.r+lift)*sin(a)+m.off,y,(m.r+lift)*f.deep*cos(a)-.04] as [number,number,number]
}))
function bow(p:T.Object3D,c:number,s:number,tails=true){
 for(const e of sides){
  shape(p,petal(),c,0,0,.04,s*.52,s,s*.3).rotation.z=-e*1.42
  shape(p,petal(),deeper(c,.18),0,0,.07,s*.22,s*.72,s*.2).rotation.z=-e*1.42
  if(tails)shape(p,leafBlade(),c,e*s*.1,0,.02,s*.24,s*1.15,s*.16).rotation.z=PI+e*.36
 }
 bead(p,deeper(c,.12),0,0,s*.24,s*.2,s*.24,s*.18)
}
function scatter(p:T.Object3D,f:Profile,kind:string,c:number,y0:number,y1:number,size:number,n=8,rows=3){
 for(let j=0;j<rows;j++)around(n,a=>motif(pin(p,f,y0+(y1-y0)*(j+.5)/rows,a),kind,c,size),(j%2)*PI/n+.2)
}

// ---------------------------------------------------------------- hats
const crown:readonly Ring[]=[[.62,.8],[.78,.55],[.84,.24],[.855,0]]
const bases:Record<string,readonly Ring[]>={
 cap:[[.3,.86],[.36,.875],[.55,.84],...crown.slice(1)],
 beret:[[.3,.84],[.35,.88],[.45,1],[.6,1.03,.05],[.74,.84,.09],[.82,.45,.1],[.84,0,.1]],
 bucket:[[.2,1.06],[.24,1.07],[.44,.885],[.48,.87],[.72,.74],[.8,.62],[.815,.3],[.82,0]],
 hood:[[.26,.9],[.36,.925],[.52,.905],[.7,.75],[.84,.47],[.89,.2],[.9,0]],
 boater:[[.32,1.12],[.35,1.13],[.385,1.12],[.39,.87],[.68,.82],[.715,.79],[.73,0]],
 bonnet:[[.26,.9],[.34,.93],[.5,.91],[.7,.76],[.83,.48],[.87,0]],
 helmet:[[.27,1.08],[.31,1.1],[.42,.9],[.62,.8],[.78,.56],[.86,.2],[.875,0]],
 headband:[[.36,.862],[.375,.89],[.47,.875],[.485,.845]],
 beanie:[[.25,.88],[.29,.925],[.46,.92],[.485,.875],[.7,.745],[.84,.45],[.885,.16],[.89,0]],
 jokduri:[[.6,.36],[.63,.42],[.8,.46],[.96,.4],[.985,.34],[.985,0]],
 straw:[[.29,1.13],[.32,1.15],[.36,1.12],[.41,.89],[.64,.79],[.78,.55],[.84,.2],[.845,0]],
 puff:[[.3,.86],[.42,.865],[.5,.97,0,.02],[.66,1.02,0,.035],[.82,.8,0,.03],[.92,.4],[.94,0]],
 top:[[.33,1.03],[.36,1.05],[.385,1.02],[.4,.85],[.7,.77],[1.02,.8],[1.045,.78],[1.05,0]],
 turban:[[.28,.88],[.36,.96],[.52,.98],[.68,.86],[.8,.6],[.87,.3],[.88,0]],
 leafcrown:[[.38,.865],[.4,.885],[.46,.88],[.48,.85]],
 sun:[[.25,1.17,0,.045],[.28,1.18,0,.045],[.36,1.02,0,.02],[.41,.885],[.64,.78],[.78,.54],[.84,0]],
 tiara:[[.42,.845],[.43,.872],[.5,.855],[.51,.83]],
 hairpin:[[.42,.85],[.6,.78],[.76,.55],[.83,.22],[.84,0]],
 visor:[[.34,.865],[.36,.89],[.5,.875],[.52,.845]],
 sailor:[[.33,.86],[.36,.9],[.48,.92],[.5,.88],[.56,.88],[.62,.97],[.7,.93],[.78,.6],[.8,0]],
 swimcap:[[.24,.86],[.29,.88],[.5,.86],...crown],
 lilypad:[[.5,1.16,0,.03],[.52,1.17,0,.03],[.6,.95],[.72,.62],[.76,.2],[.75,0]],
 scoop:[[.4,.87],[.44,.95],[.52,.93],[.6,.9],[.78,.7],[.92,.4],[.98,0]],
 petalhat:[[.34,.86],[.4,.88],[.6,.8],[.76,.55],[.82,0]],
 tricorn:[[.32,.86],[.46,.87],[.66,.78],[.79,.56],[.83,0]],
 pineapple:[[.28,.86],[.34,.9],[.56,.86],[.72,.68],[.82,.36],[.84,0]],
 fanband:[[.34,.862],[.355,.895],[.45,.88],[.465,.848]],
 jelly:[[.28,1.02,0,.05],[.33,1.05,0,.03],[.5,1.02],[.72,.84],[.9,.5],[.97,.18],[.98,0]],
 nemes:[[.3,.87],[.36,.91],[.56,.89],[.74,.7],[.85,.36],[.87,0]],
 crest:[[.36,.862],[.38,.89],[.54,.86],[.56,.83]],
 crown:[[.4,.85],[.42,.89],[.47,.895],[.5,.875],[.62,.88],[.64,.86]],
 sunburst:[[.4,.85],[.42,.88],[.52,.87],[.54,.84]],
 nut:[[.32,.86],[.38,.94],[.52,.95],[.7,.79],[.84,.48],[.92,.16],[.93,0]],
 mushroom:[[.3,.88],[.27,1.1],[.33,1.18],[.5,1.12],[.72,.86],[.88,.48],[.93,0]],
 floppy:[[.24,1.15,0,.06],[.27,1.16,0,.06],[.42,.88],[.66,.74],[.86,.46,.06],[1.02,.2,.2],[1.08,0,.3]],
 chef:[[.3,.86],[.32,.885],[.5,.875],[.56,.95,0,.02],[.72,1.04,0,.05],[.9,.86,0,.05],[1.02,.4],[1.03,0]],
 mortar:[[.32,.86],[.36,.88],[.56,.84],[.7,.7],[.76,.5],[.78,0]],
 bandana:[[.3,.865],[.34,.89],[.54,.86],[.72,.68],[.83,.38],[.85,0]],
 robin:[[.32,.9],[.36,.95],[.44,.9],[.6,.79],[.78,.5],[.93,.16],[.96,0]],
 gat:[[.41,1.18],[.425,1.185],[.44,1.18],[.45,.85],[.62,.76],[.8,.66],[1.02,.6],[1.04,.58],[1.045,0]],
 night:[[.29,.875],[.33,.9],[.55,.83],[.76,.6,-.07],[.94,.38,-.3],[1.02,.24,-.56],[.96,.12,-.78],[.86,0,-.87]],
 cookiecap:[[.38,.9],[.4,.98],[.5,1],[.66,.92],[.78,.6],[.83,0]],
 ushanka:[[.28,.87],[.33,.94],[.5,.94],[.6,.87],[.76,.7],[.85,.4],[.87,0]],
 busby:[[.3,.865],[.36,.93],[.7,.96],[.98,.9],[1.1,.66],[1.14,0]],
 ayam:[[.42,.87],[.44,.9],[.66,.79],[.76,.66],[.77,.62]],
 wizard:[[.27,1.15,0,.05],[.3,1.16,0,.05],[.4,.89],[.6,.72],[.82,.42,.06],[1.02,.2,.18],[1.13,.08,.34],[1.15,0,.4]],
}
const hatDeep=.9
const softened=new Map<string,Profile>()
function cut(name:string):Profile{
 let f=softened.get(name)
 if(!f){const rows=bases[name]!;softened.set(name,f={rows,deep:hatDeep,...(stiff.has(name)?{}:{fine:soften(rows)})})}
 return f
}
const hatWork:Record<string,(h:T.Group,o:SeasonOutfit)=>void>={
 cap(h,o){
  bill(h,o.trim,.36,1.2)
  const f=cut('cap')
  around(6,a=>along(h,f,deeper(o.color,.16),.011,[[.4,a],[.6,a],[.8,a]]));bead(h,o.trim,0,.86,-.04,.06,.045,.06)
 },
 visor(h,o){bill(h,o.trim,.4,1.26,.06)},
 bonnet(h,o){sew(h,o.trim,{deep:hatDeep,rows:[[.2,.96,0,.03],[.24,1.02,0,.03],[.32,.94]]},12);bow(group(h,0,.16,.86),o.trim,.14)},
 headband(h,o){strip(h,cut('headband'),paler(o.color,.4),.41,.435,.022)},
 beanie(h,o){around(26,a=>along(h,cut('beanie'),deeper(o.color,.12),.017,[[.28,a],[.37,a],[.47,a]],.004));strip(h,cut('beanie'),o.trim,.55,.61,.014)},
 jokduri(h,o){for(const s of [.63,.955])strip(h,cut('jokduri'),thread.gold,s,s+.035,.02);motif(group(h,0,.8,.41),'flower',o.accent,.1);bead(h,thread.red,0,1.03,-.04,.08);along(h,{rows:[[.3,.87],[.62,.8]],deep:hatDeep},o.accent,.02,[[.2,-1.5],[.45,-1.2],[.61,-.5]]);along(h,{rows:[[.3,.87],[.62,.8]],deep:hatDeep},o.accent,.02,[[.2,1.5],[.45,1.2],[.61,.5]])},
 straw(h,o){for(let i=0;i<5;i++)strip(h,cut('straw'),deeper(0xe9c67c,.14),.5+i*.065,.515+i*.065,.008);around(40,a=>bead(h,0xd3aa5d,1.145*sin(a),.322,1.145*hatDeep*cos(a)-.04,.034,.03,.034))},
 boater(h,o){for(const r of [1.02,1.09])sew(h,deeper(o.trim,.12),{deep:hatDeep,rows:[[.388,r],[.394,r+.015],[.388,r+.03]]});strip(h,cut('boater'),o.trim,.63,.7,.01)},
 top(h,o){strip(h,cut('top'),deeper(o.color,.3),.34,.375,.02)},
 turban(h,o){const f=cut('turban');for(let i=0;i<5;i++)along(h,f,i%2?paler(o.color,.2):o.color,.055,[[.32+i*.09,-2.6],[.38+i*.1,-1.3],[.5+i*.075,0],[.38+i*.1,1.3],[.32+i*.09,2.6]],-.012)},
 leafcrown(h,o){const f=cut('leafcrown');around(22,(a,i)=>{const g=pin(h,f,.42+(i%2)*.03,a);shape(g,leafBlade(),i%3?thread.leaf:paler(thread.leaf,.3),0,-.05,0,.085,.26,.07).rotation.set(.3,0,(i%2?.7:-.7))});along(h,f,thread.bark,.03,Array.from({length:13},(_,i)=>[.42+.02*sin(i*2),i*tau/12] as [number,number]))},
 tiara(h,o){const f=cut('tiara');strip(h,f,thread.gold,.425,.505,.012);for(let i=-3;i<=3;i++){const g=pin(h,f,.5,i*.22),k=.3-Math.abs(i)*.055;stamp(g,'diamond',thread.gold,0,k*.7,0,.06,k,.09);bead(g,i%2?paler(o.accent,.4):o.accent,0,k*.72,.04,.032)}},
 hairpin(h,o){for(const s of sides){bead(h,0x40303a,s*.4,.84,-.2,.3,.24,.26);const g=group(h,s*.42,.88,-.02);g.rotation.z=s*.5;motif(g,'flower',o.accent,.13).position.z=.24}cord(h,thread.gold,.028,[[-.98,.88,-.12],[0,.99,-.14],[.98,.88,-.12]]);for(const s of sides)motif(group(h,s*1.0,.88,-.1),'gem',o.accent,.075)},
 sailor(h,o){strip(h,cut('sailor'),o.trim,.38,.46,.014);for(const s of sides)shape(h,leafBlade(),o.trim,s*.08,.42,-.84,.07,.44,.1).rotation.z=PI+s*.3},
 swimcap(h,o){for(const s of [-.42,0,.42])along(h,cut('swimcap'),o.trim,.022,[[.4,s*.7],[.6,s*.8],[.76,s]]);strip(h,cut('swimcap'),o.trim,.25,.3,.016)},
 lilypad(h,o){const f=cut('lilypad');around(11,a=>along(h,f,paler(o.color,.35),.014,[[.52,a],[.6,a],[.7,a]],.01),.3);sew(h,deeper(o.color,.1),{deep:hatDeep,rows:[[.3,.87],[.5,.85],[.54,.9]]})},
 petalhat(h,o){const f=cut('petalhat');for(const [n,y,k] of [[14,.4,0],[14,.44,.2]] as const)around(n,a=>{const g=pin(h,f,y,a);g.rotation.x=.9-(k?.35:0);shape(g,petal(),paler(o.color,k),0,-.04,0,.17,k?.27:.33,.1)},k)},
 tricorn(h,o){const f=cut('tricorn');around(3,a=>{for(const e of [-1,0,1]){const g=pin(h,f,.4,a+e*.55);shape(g,petal(),o.color,0,-.05,.0,.42,e?.36:.44,.16)}along(h,{rows:[[.3,.98],[.7,1.02]],deep:hatDeep},o.trim,.026,[[.56,a-.98],[.72,a-.5],[.77,a],[.72,a+.5],[.56,a+.98]])},PI)},
 pineapple(h,o){const f=cut('pineapple');for(let j=0;j<4;j++)around(16-j*3,a=>{const g=pin(h,f,.37+j*.11,a);stamp(g,'diamond',j%2?o.trim:deeper(o.color,.12),0,0,-.01,.115,.085,.14);bead(g,o.second,0,0,.035,.02)},j*.2)},
 fanband(h,o){const f=cut('fanband'),g=pin(h,f,.44,-.7);for(let i=0;i<9;i++){const b=group(g);b.rotation.z=(i-4)*.27;stamp(b,'square',i%2?o.trim:o.accent,0,.21,i*.004,.052,.3,.1);bead(b,thread.gold,0,.42,.02,.03)}bead(g,thread.gold,0,0,.05,.06)},
 nemes(h,o){const f=cut('nemes');for(let i=0;i<5;i++)strip(h,f,i%2?o.accent:o.trim,.38+i*.075,.415+i*.075,.012);for(const s of sides)for(let j=0;j<5;j++)panel(h,j%2?o.accent:o.trim,[[.24-j*.115,.86],[.25-j*.115,.99-.012*j],[.355-j*.115,.985-.012*j],[.36-j*.115,.86]],s*1.0,s*1.95,0,.01)},
 crown(h,o){const f=cut('crown');strip(h,f,thread.gold,.41,.63,.014);around(16,a=>bead(pin(h,f,.44,a,.03),paler(o.accent,.5),0,0,0,.026))},
 crest(h,o){const f=cut('crest');strip(h,f,thread.gold,.37,.41,.02);strip(h,f,thread.gold,.51,.55,.02)},
 sunburst(h,o){const f=cut('sunburst');strip(h,f,thread.gold,.41,.53,.02);for(let i=0;i<13;i++){const a=(i-6)*.27,g=group(h,.8*sin(a),.46+.34*cos(a),-.18);g.rotation.z=-a;stamp(g,'triangle',i%2?o.accent:thread.gold,0,.18,0,.07,i%2?.17:.25,.2)}},
 nut(h,o){const f=cut('nut');for(let j=0;j<4;j++)around(20-j*4,a=>shape(pin(h,f,.42+j*.12,a),petal(),j%2?o.accent:deeper(o.color,.18),0,.05,-.02,.11,-.15,.09),j*.16)},
 mushroom(h,o){sew(h,o.trim,{deep:hatDeep,rows:[[.29,.86],[.27,1.02],[.28,1.09]]})},
 floppy(h,o){strip(h,cut('floppy'),o.accent,.43,.52,.02)},
 chef(h,o){around(18,a=>along(h,cut('chef'),deeper(o.color,.1),.014,[[.54,a],[.68,a],[.84,a]],.004))},
 mortar(h,o){const board=group(h,0,.82,-.04);board.rotation.y=PI/4;tailored(board,'pouch',o.color,0,0,0,1.5,.06,1.5);bead(h,o.accent,0,.87,-.04,.07,.04,.07)},
 bandana(h,o){const f=cut('bandana');strip(h,f,o.trim,.31,.36,.016);bow(pin(h,f,.36,PI),o.color,.24);scatter(h,f,'diamond',o.trim,.44,.76,.05,8,2)},
 robin(h,o){for(const s of sides)shape(h,petal(),deeper(o.color,.1),s*.55,.34,.1,.44,.36,.5).rotation.z=-s*.5;bill(h,deeper(o.color,.1),.38,1.22,.02)},
 gat(h,o){const f=cut('gat');strip(h,f,o.accent,.47,.55,.02);for(const r of [1.0,1.1,1.17])sew(h,deeper(o.color,.2),{deep:hatDeep,rows:[[.442,r],[.45,r+.008],[.442,r+.016]]})},
 cookiecap(h,o){around(9,(a,i)=>bead(pin(h,cut('cookiecap'),.44,a),deeper(o.color,.2),0,0,-.02,.035,.03,.02))},
 ushanka(h,o){for(const s of sides){tailored(h,'pouch',o.color,s*.86,.12,-.02,.2,.62,.62);tailored(h,'pouch',o.trim,s*.94,.1,-.02,.1,.52,.52)}panel(h,o.trim,[[.37,.9],[.38,1],[.6,1],[.68,.9],[.7,.8]],-.95,.95)},
 busby(h,o){const f=cut('busby');for(let j=0;j<6;j++)around(18,a=>shape(pin(h,f,.4+j*.12,a),leafBlade(),j%2?0x2b2a38:0x3b394a,0,-.1,0,.1,.24,.1).rotation.x=.25,j*.17);bill(h,0x2b2a38,.36,1.12,.1)},
 ayam(h,o){const f=cut('ayam');strip(h,f,o.trim,.425,.5,.02);around(16,a=>along(h,f,paler(o.color,.25),.012,[[.52,a],[.64,a],[.75,a]]));for(const s of sides)shape(h,leafBlade(),o.trim,s*.1,.5,-.84,.09,.8,.1).rotation.z=PI+s*.12},
 wizard(h,o){strip(h,cut('wizard'),o.trim,.4,.5,.02);motif(group(h,.42,1.12,-.03),'star',o.second,.07)},
 beret(h,o){cord(h,deeper(o.color,.15),.03,[[.1,.83,-.04],[.11,.9,-.04],[.15,.94,-.02]]);strip(h,cut('beret'),deeper(o.color,.18),.3,.35,.012)},
 puff(h,o){strip(h,cut('puff'),o.trim,.33,.41,.016)},
 night(h,o){sew(h,o.trim,{deep:hatDeep,rows:[[.25,.88],[.29,.94],[.38,.94],[.42,.87]]})},
 jelly(h,o){around(9,a=>along(h,cut('jelly'),paler(o.color,.4),.018,[[.4,a],[.66,a],[.88,a]]))},
 hood(h,o){sew(h,deeper(o.color,.12),{deep:hatDeep,rows:[[.22,.89],[.24,.94],[.31,.95],[.34,.91]]})},
 helmet(h,o){around(6,a=>along(h,cut('helmet'),deeper(o.color,.12),.013,[[.44,a],[.64,a],[.84,a]]));bead(h,o.trim,0,.88,-.04,.07,.05,.07)},
}
type Work=(p:T.Group,f:Profile,s:Stitch,o:SeasonOutfit)=>void
const ears=(p:T.Group,c:number,inner:number,x:number,y:number,w:number,h:number,tilt:number,sharp=false)=>{for(const s of sides){
 const g=group(p,s*x,y,.02);g.rotation.z=-s*tilt
 shape(g,sharp?leafBlade():petal(),c,0,sharp?-.08:-.02,0,w,h,.3*w+.05);shape(g,sharp?leafBlade():petal(),inner,0,.01,.06,w*.6,h*.74,.2*w+.05)
}}
const hatStitch:Record<string,Work>={
 band:(p,f,s)=>{const y=max(.4,f.rows[0]![0]+.1);strip(p,f,s.thread,y,y+.1,.02)},
 sprout:(p,_,s)=>{cord(p,s.thread,.035,[[0,.84,-.04],[.02,.96,-.04],[0,1.04,-.02]]);for(const e of sides)shape(p,petal(),e>0?s.thread:paler(s.thread,.25),0,1.02,-.03,.1,.26,.08).rotation.z=-e*1.08},
 pom:(p,f,s)=>{const top=f.rows.at(-1)!,x=top[2]??0;for(let i=0;i<16;i++){const a=i*2.4,y=1-(i+.5)/8;bead(p,i%3?s.thread:paler(s.thread,.4),x+.1*sin(a)*Math.sqrt(1-y*y),min(1.08,top[0]+.07)+.1*y,-.04+.1*cos(a)*Math.sqrt(1-y*y),.062)}},
 ring:(p,f,s)=>{const wide=f.rows.at(-1)![1]>0||f.rows.length<6,y=wide?(f.rows[0]![0]+f.rows.at(-1)![0])/2+.02:.5,big=s.motif==='rose'||s.motif==='flower'||s.motif==='maple'||s.motif==='ginkgo'||s.motif==='feather';around(big?11:13,(a,i)=>{motif(pin(p,f,y,a,.03),s.motif!,i%3===1?paler(s.thread,.22):s.thread,s.motif==='dot'?.06:big?.125:.09)})},
 front:(p,f,s)=>{motif(pin(p,f,.52,0,.045),s.motif!,s.thread,s.motif==='gem'?.13:.17)},
 side:(p,f,s,o)=>{const g=pin(p,f,.54,.72,.05);if(s.motif==='feather'){g.rotation.z=-.5;motif(group(g,.04,.24,0),'feather',s.thread,.24)}else{motif(g,s.motif!,s.thread,.23);if(['flower','rose','peony','sunflower','lotus','mum'].includes(s.motif!))for(const e of sides)shape(g,leafBlade(),thread.leaf,0,-.04,-.03,.09,.32,.06).rotation.z=-e*1.9-.2;if(s.motif==='rose'||s.motif==='mum'||s.motif==='peony')motif(pin(p,f,.44,1.08,.04),s.motif!,mix(s.thread,o.trim,.4),.13)}},
 top:(p,f,s)=>{const g=group(p,0,f.rows.at(-1)![0],-.04);g.scale.setScalar(.85);motif(group(g,0,.12,0),s.motif!,s.thread,.18)},
 feelers:(p,_,s)=>{for(const e of sides){cord(p,s.thread,.026,[[e*.2,.72,.2],[e*.27,.94,.24],[e*.42,1.08,.26]]);bead(p,s.thread,e*.43,1.1,.26,.07)}},
 all:(p,f,s)=>scatter(p,f,s.motif!,s.thread,.4,.84,.075,7,2),
 bunny:(p,_,s,o)=>ears(p,o.color,s.thread,.34,.68,.15,.52,.2),
 bear:(p,_,s,o)=>ears(p,o.color,s.thread,.56,.62,.2,.36,.6),
 fox:(p,_,s,o)=>{ears(p,o.color,s.thread,.5,.62,.25,.52,.38,true);for(const e of sides)shape(p,leafBlade(),o.accent,e*.62,.98,.03,.08,.17,.07).rotation.z=-e*.38},
 veil:(p,_,s)=>{around(30,a=>cord(p,s.thread,.008,[[.98*sin(a),.3,.98*hatDeep*cos(a)-.04],[1.0*sin(a),.08,1.0*hatDeep*cos(a)-.04],[.9*sin(a),-.12,.9*hatDeep*cos(a)-.04]],3));for(const [y,r] of [[-.12,.9],[-.02,.955],[.08,1],[.19,.99]] as const)cord(p,s.thread,.008,Array.from({length:25},(_,i)=>[r*sin(i*tau/24),y,r*hatDeep*cos(i*tau/24)-.04] as [number,number,number]),3)},
 tails:(p,f,s)=>{const g=pin(p,f,.42,PI);bow(g,s.thread,.2);for(const e of sides)shape(g,leafBlade(),s.thread,e*.05,0,.03,.08,.56,.07).rotation.z=PI+e*.28},
 beak:(p,f,s)=>{const g=pin(p,f,.36,0,.02);shape(g,leafBlade(),s.thread,0,0,-.04,.2,.27,.4).rotation.x=PI/2-.1},
 eyes:(p,f,s)=>{for(const e of sides){const g=pin(p,f,.52,e*.38,0);bead(g,s.thread,0,0,0,.12,.14,.05);bead(g,thread.ink,-e*.02,0,.04,.06,.075,.03)}},
 crestfeather:(p,f,s)=>{for(let i=-1;i<=1;i++){const g=pin(p,f,.62,i*.22,.02);g.rotation.z=-i*.4;const m=motif(group(g,0,.2,0),'feather',i?paler(s.thread,.2):s.thread,.17);m.position.z=.02;bead(m,thread.gold,0,.66,.2,.16,.2,.08)}motif(pin(p,f,.52,0,.06),'gem',s.thread,.1)},
 ruffle:(p,_,s)=>{sew(p,paler(s.thread,.3),{deep:hatDeep,rows:[[.12,.94,0,.035],[.16,.985,0,.035],[.26,.92]]},14)},
 lace:(p,f,s)=>{const y=f.rows[0]![0]+.015;around(26,a=>{const g=pin(p,f,y,a,.01);bead(g,s.thread,0,-.02,0,.075,.06,.025)});strip(p,f,s.thread,.42,.47,.02)},
 tassels:(p,f,s)=>{for(const e of sides){const y=f.rows[0]![0],g=group(p,min(.98,measure(f,y).r+.03)*sin(e*1.25),y,.26);bead(g,thread.gold,0,0,0,.04);cord(g,s.thread,.013,[[0,0,0],[0,-.16,.01],[0,-.3,0]]);bead(g,thread.gold,0,-.3,0,.032,.026,.032);for(let i=0;i<5;i++)shape(g,leafBlade(),i%2?deeper(s.thread,.12):s.thread,.012*(i-2),-.51,.012*(i%2),.018,.22,.14)}},
 pearls:(p,f,s)=>{const y=(f.rows[0]![0]+f.rows[min(3,f.rows.length-1)]![0])/2;around(28,(a,i)=>bead(pin(p,f,y-.02*sin(i*PI/2),a,.018),i%4?paler(s.thread,.4):s.thread,0,0,0,i%4?.025:.04))},
 beads:(p,_,s)=>{for(let i=0;i<=16;i++){const a=(i/16-.5)*2.5;bead(p,i%4?s.thread:thread.gold,.96*sin(a),.28-.62*cos(a*.72),.8*cos(a)*hatDeep-.02,i%4?.03:.045)}},
 antler:(p,f,s)=>{const y=min(.6,f.rows.at(-1)![0]);for(const e of sides){cord(p,s.thread,.05,[[e*.42,y-.04,.02],[e*.6,y+.22,.03],[e*.58,1.13,.05]],6);cord(p,s.thread,.038,[[e*.59,y+.2,.03],[e*.8,y+.27,.04],[e*.86,y+.42,.04]],6);cord(p,s.thread,.034,[[e*.62,y+.32,.03],[e*.46,y+.4,.06],[e*.42,y+.5,.06]],6)}},
 points:(p,f,s)=>{const y=f.rows.at(-1)![0]-.02;around(9,(a,i)=>{const g=pin(p,f,y,a,0);stamp(g,'triangle',s.thread,0,.1,-.02,.1,i%3?.13:.19,.12);bead(g,i%3?paler(s.thread,.6):thread.red,0,i%3?.24:.31,0,.034)})},
 gems:(p,f,s)=>{const last=f.rows.at(-1)!,y=last[1]>0?(f.rows[0]![0]+last[0])/2:.46;around(8,(a,i)=>motif(pin(p,f,y,a,.03),'gem',i%2?s.thread:mix(s.thread,0xffffff,.35),i%2?.05:.065))},
 fan:(p,_,s)=>{const g=group(p,-.5,.86,-.12);g.rotation.z=.5;for(let i=0;i<9;i++){const b=group(g);b.rotation.z=(i-4)*.2;stamp(b,'square',i%2?s.thread:paler(s.thread,.5),0,.15,i*.003,.036,.22,.08);bead(b,thread.gold,0,.3,.01,.02)}bead(g,thread.gold,0,0,.03,.04)},
 goggles:(p,f,s)=>{strip(p,f,thread.ink,.42,.48,.02);for(const e of sides){const g=pin(p,f,.46,e*.3,.03);shape(g,new T.TorusGeometry(.16,.04,8,18),thread.ink,0,0,.02);bead(g,s.thread,0,0,0,.15,.15,.06);bead(g,paler(s.thread,.7),-.05,.05,.055,.035,.05,.012)}},
 snorkel:(p,_,s)=>{cord(p,s.thread,.05,[[.72,.02,.5],[.93,.12,.3],[.96,.5,.12],[.94,1.0,.08]],7);bead(p,thread.white,.94,1.06,.08,.065,.09,.065)},
 drip:(p,f,s)=>{around(13,(a,i)=>shape(hang(p,f,.64,i%2?.42:.52,a,.0),petal(),s.thread,0,-.06,0,.2,i%2?.3:.2,.1));sew(p,s.thread,{deep:f.deep,rows:(f.fine??f.rows).filter(([y])=>y>.6).map(([y,r])=>[y+.012,r+.018] as Ring)});for(let i=0;i<14;i++)bead(pin(p,f,.7+(i%3)*.07,i*2.4,.03),[thread.gold,thread.white,thread.red][i%3]!,0,0,0,.03,.015,.015)},
 stick:(p,_,s)=>{const w=group(p,.36,.98,.04);w.rotation.z=-.5;shape(w,new T.CylinderGeometry(.055,.055,.34,8),s.thread,0,.06,0);bead(p,thread.red,-.06,1.06,-.02,.1);cord(p,thread.leaf,.014,[[-.06,1.12,-.02],[-.02,1.17,0],[.05,1.19,.02]])},
 leaftop:(p,_,s)=>{for(const [n,h,l] of [[7,.36,.9],[5,.38,.45]] as const)around(n,a=>{const g=group(p,0,.82,-.04);g.rotation.order='YXZ';g.rotation.set(l,a,0);shape(g,leafBlade(),l>.6?s.thread:paler(s.thread,.2),0,0,0,.09,h,.06)},l)},
 dotsface:(p,f,s)=>{for(let j=0;j<3;j++)around(16-j*5,a=>bead(pin(p,f,.54+j*.1,a),j%2?s.thread:deeper(s.thread,.2),0,0,-.01,.06),j*.2)},
 coral:(p,f,s)=>{for(let i=-2;i<=2;i++){const a=i*.42,g=pin(p,f,.46,a,0);g.rotation.x=0;const h=.46-Math.abs(i)*.08;cord(g,s.thread,.034,[[0,0,0],[.03,h*.5,0],[0,h,0]]);cord(g,s.thread,.026,[[.02,h*.4,0],[.11,h*.62,.01],[.13,h*.86,0]]);cord(g,s.thread,.024,[[.02,h*.55,0],[-.08,h*.74,.01],[-.1,h*.95,0]])}},
 tentacles:(p,f,s)=>{around(13,(a,i)=>{const r=.99+.03*(i%2);if(cos(a)>.45)return;cord(p,i%2?s.thread:paler(s.thread,.35),.028,[[r*sin(a),.3,r*f.deep*cos(a)-.04],[1.02*r*sin(a+.08),.06,1.0*r*f.deep*cos(a+.08)-.04],[.95*r*sin(a-.05),-.2,.95*r*f.deep*cos(a-.05)-.04]])})},
 flames:(p,f,s)=>{for(let i=-4;i<=4;i++){const g=pin(p,f,.5,i*.3,0);g.rotation.x=0;const h=.62-Math.abs(i)*.08;for(const [c,k,w] of [[mix(s.thread,0xd9341c,.6),1,.13],[s.thread,.66,.075],[paler(s.thread,.6),.36,.04]] as const)shape(g,leafBlade(),c,0,-.05,.05*(1-k),w,h*k,.12).rotation.z=.12*sign(i)}},
 stem:(p,f,s)=>{cord(p,s.thread,.05,[[0,.9,-.04],[0,1.02,-.04],[.08,1.09,-.02]])},
 calyx:(p,_,s)=>{around(6,a=>{const g=group(p,0,.9,-.04);g.rotation.order='YXZ';g.rotation.set(1.85,a,0);shape(g,leafBlade(),s.thread,0,0,0,.13,.36,.08)});cord(p,thread.bark,.045,[[0,.88,-.04],[0,.98,-.04],[.05,1.04,-.02]])},
 stalks:(p,f,s)=>{for(let i=-2;i<=2;i++){const g=pin(p,f,.46,1+i*.13,.03);g.rotation.z=i*.18;cord(g,s.thread,.014,[[0,-.1,0],[0,.16,.02],[.02,.34,0]]);for(let j=0;j<5;j++)bead(g,j%2?s.thread:paler(s.thread,.3),(j%2?1:-1)*.026,.2+j*.045,.02,.026,.04,.026)}},
 spikes:(p,f,s)=>{for(let j=0;j<4;j++)around(13-j*2,a=>{if(cos(a)>.72&&j<1)return;const g=pin(p,f,.36+j*.15,a,-.02);shape(g,new T.ConeGeometry(.055,.2,5),j%2?s.thread:paler(s.thread,.18),0,.03,.07).rotation.x=PI/2-.35},j*.25)},
 ribs:(p,f,s)=>around(20,a=>along(p,f,s.thread,.012,[[.4,a],[.6,a],[.8,a]],.003)),
 spots:(p,f,s)=>{for(const [n,y,r] of [[8,.42,.15],[6,.6,.13],[3,.8,.1]] as const)around(n,(a,i)=>bead(pin(p,f,y+(i%2)*.04,a,0),s.thread,0,0,0,r*(i%2?.75:1),r*(i%2?.7:.9),.03),y*3)},
 patch:(p,f,s)=>{const g=pin(p,f,.66,-.5,.01);g.rotation.z=.3;stamp(g,'square',s.thread,0,0,0,.14,.17,.1);for(let i=-1;i<=1;i++)for(const e of sides)bead(g,thread.cream,e*.12,i*.06,.035,.035,.01,.01)},
 owl:(p,f,s)=>{motif(pin(p,f,.5,0,.05),'owl',s.thread,.2)},
 coins:(p,f,s)=>around(17,a=>{const g=pin(p,f,.33,a,.03);bead(g,s.thread,0,-.05,0,.045,.045,.014);bead(g,paler(s.thread,.5),0,-.05,.012,.02,.02,.008)}),
 mask:(p,f,s)=>{const g=group(p,0,.36,.88);for(const e of sides){const w=group(g,e*.17,0,0);w.rotation.y=e*.34;shape(w,petal(),s.thread,-e*.17,0,0,.13,.42,.12).rotation.z=-e*1.42;bead(w,thread.ink,e*.02,.0,.055,.075,.045,.02);motif(group(w,e*.2,.1,.04),'spark',paler(s.thread,.6),.05)}},
 lights:(p,f,s)=>{const y=f.rows[0]![0]+.13;along(p,f,thread.leaf,.012,Array.from({length:25},(_,i)=>[y+.03*sin(i*PI/2),i*tau/24] as [number,number]),.02);around(12,(a,i)=>bead(pin(p,f,y-.03,a+.13,.035),[s.thread,0xffd45e,0xff8fa3,0x9ff0cf][i%4]!,0,0,0,.034,.048,.034))},
 dimples:(p,f,s)=>{for(let j=0;j<3;j++)around(15-j*3,a=>bead(pin(p,f,.56+j*.1,a,-.004),s.thread,0,0,0,.018,.018,.008),j*.3)},
 carrot:(p,f,s)=>{const g=pin(p,f,.58,.0,.03);shape(g,leafBlade(),s.thread,0,-.02,0,.09,.3,.3).rotation.z=-1.4;for(let i=0;i<3;i++)shape(g,leafBlade(),thread.leaf,-.02,0,0,.04,.18,.06).rotation.z=1.3+i*.35;for(const e of [0,1,2])bead(pin(p,f,.44,(e-1)*.3,.03),thread.red,0,0,0,.05)},
 muffs:(p,f,s)=>{for(const e of sides){const g=group(p,e*.9,.12,-.02);for(let i=0;i<14;i++){const a=i*2.4,k=.17*Math.sqrt((i+.5)/14);bead(g,i%3?s.thread:paler(s.thread,.4),e*(.05-k*.18),k*cos(a),k*sin(a),.085)}cord(p,s.thread,.035,[[e*.9,.2,-.02],[e*.87,.42,-.03],[e*.7,.62,-.04],[e*.36,.8,-.05],[0,.86,-.05]])}},
 icing:(p,f,s)=>{along(p,f,s.thread,.026,Array.from({length:49},(_,i)=>[.55+.05*sin(i*PI/2),i*tau/48] as [number,number]));around(8,(a,i)=>bead(pin(p,f,.7,a,.01),[thread.red,thread.leaf,thread.gold][i%3]!,0,0,0,.05,.05,.03))},
 spiral:(p,f,s)=>{for(const e of [0,1,2])along(p,f,s.thread,.045,Array.from({length:18},(_,i)=>[.4+i*.035,e*tau/3+i*.3] as [number,number]),-.01)},
 fleece:(p,f,s)=>{for(let j=0;j<2;j++)around(20,(a,i)=>bead(pin(p,f,.36+j*.1,a),i%3?s.thread:paler(s.thread,.4),0,0,0,.082,.075,.055),j*.16)},
 fur:(p,f,s)=>{const y=f.rows[0]![0]+.05;around(24,(a,i)=>bead(pin(p,f,y+(i%2)*.03,a),i%3?s.thread:paler(s.thread,.5),0,0,0,.095,.085,.07))},
 plume:(p,f,s)=>{for(let i=0;i<7;i++)shape(p,leafBlade(),i%2?s.thread:paler(s.thread,.3),.02*(i-3),.72+i*.02,.88-.02*i,.09,.36,.1).rotation.z=(i-3)*.13;bead(p,thread.gold,0,.72,.9,.07)},
 braid:(p,f,s)=>{for(const e of sides)along(p,f,s.thread,.024,[[.98,e*.2],[.82,e*.42],[.7,e*.9],[.72,e*1.6]],.05);along(p,f,s.thread,.03,Array.from({length:25},(_,i)=>[.42,i*tau/24] as [number,number]),.05)},
 icicles:(p,f,s)=>{const last=f.rows.at(-1)!,y=last[1]>0?last[0]:f.rows[0]![0]+.2;for(let i=-5;i<=5;i++){const g=pin(p,f,y,i*.27,0);g.rotation.x=-.12;stamp(g,'diamond',i%2?s.thread:mix(s.thread,0x8fc9f2,.45),0,.1,0,.055,i%2?.2:.34-.02*i*i,.14)}},
 bells:(p,f,s)=>around(9,a=>{const g=pin(p,f,.45,a,.05);bead(g,s.thread,0,0,0,.06);bead(g,thread.ink,0,-.03,.045,.018,.03,.012)}),
 rednose:(p,f,s)=>{const g=pin(p,f,.56,0,.1);bead(g,s.thread,0,0,.05,.11);bead(g,thread.white,-.04,.04,.14,.028)},
 halo:(p,_,s)=>{for(const [r,k] of [[.62,0],[.55,.4]] as const)shape(p,new T.TorusGeometry(r,.026,6,40),paler(s.thread,k),0,1.06,-.12).rotation.x=PI/2-.24;around(8,a=>motif(group(p,.62*sin(a),1.08+.14*cos(a),.58*cos(a)-.12),'spark',s.thread,.06))},
 swan:(p,_,s)=>{cord(p,s.thread,.06,[[0,.5,.8],[.02,.72,.92],[.0,.93,.86],[.0,1.05,.92],[0,1.02,1.02]],7);bead(p,s.thread,0,1.03,.98,.085,.08,.11);shape(p,leafBlade(),0xf2932f,0,1.02,1.05,.04,.13,.06).rotation.x=PI/2+.3;for(const e of sides){bead(p,thread.ink,e*.06,1.05,1.03,.016);for(let i=0;i<4;i++)shape(p,petal(),i%2?s.thread:deeper(s.thread,.06),e*.12,.5,.76-.05*i,.12,.44-.06*i,.12).rotation.z=-e*(.5+i*.24)}},
 horns:(p,f,s)=>{for(const e of sides){cord(p,s.thread,.07,[[e*.4,.44,.14],[e*.52,.78,.02],[e*.46,1.0,-.18],[e*.56,1.14,-.34]],7);for(let i=0;i<4;i++)bead(p,paler(s.thread,.4),e*(.45+.02*i),.58+i*.1,.1-i*.06,.078,.018,.078)}},
 pumpkin:(p,f,s)=>{const g=pin(p,f,.62,0,.02);for(let i=0;i<7;i++){const a=(i-3)*.42;bead(g,i%2?s.thread:deeper(s.thread,.1),.15*sin(a),.12,.1*cos(a),.075,.15,.1)}cord(g,thread.leaf,.032,[[0,.25,.03],[.01,.33,.03],[.06,.38,.04]])},
}

// -------------------------------------------------------------- clothes
const bodies:Record<string,readonly Ring[]>={
 tee:[[.27,.47],[.3,.49],[.6,.472],[.78,.445],[.85,.37]],
 cardigan:[[.24,.5],[.28,.52],[.6,.49],[.79,.455],[.86,.37]],
 overall:[[.25,.5],[.29,.52],[.46,.5],[.62,.475],[.79,.445],[.85,.37]],
 jacket:[[.33,.49],[.36,.515],[.5,.5],[.79,.46],[.87,.38]],
 hoodie:[[.24,.49],[.29,.52],[.58,.505],[.79,.46],[.86,.39]],
 apron:[[.22,.55,0,.012],[.4,.51],[.56,.46],[.79,.44],[.85,.37]],
 dress:[[.2,.58,0,.022],[.36,.53],[.56,.45],[.79,.435],[.85,.37]],
 robe:[[.17,.53],[.2,.545],[.5,.49],[.79,.455],[.86,.38]],
 knit:[[.25,.49],[.29,.53],[.36,.52],[.6,.5],[.79,.46],[.87,.38]],
 vest:[[.27,.48],[.31,.5],[.6,.485],[.79,.45],[.85,.37]],
 coat:[[.15,.56],[.18,.575],[.46,.5],[.8,.462],[.87,.39]],
 hanbok:[[.15,.6,0,.018],[.34,.57],[.6,.47],[.8,.44],[.86,.37]],
 tiered:[[.17,.6,0,.02],[.36,.54],[.56,.45],[.79,.435],[.85,.37]],
 tail:[[.32,.48],[.35,.5],[.6,.475],[.79,.45],[.87,.38]],
 suit:[[.29,.5],[.33,.525],[.56,.475],[.79,.455],[.87,.38]],
 dopo:[[.12,.56],[.16,.575],[.5,.5],[.79,.46],[.87,.385]],
 tutu:[[.34,.57],[.42,.5],[.52,.445],[.79,.43],[.85,.36]],
 gown:[[.1,.63,0,.024],[.26,.6],[.44,.52],[.57,.44],[.79,.43],[.85,.36]],
 poncho:[[.28,.6],[.31,.61],[.56,.54],[.78,.45],[.87,.37]],
 wetsuit:[[.24,.48],[.28,.49],[.55,.455],[.79,.44],[.87,.37]],
 puffdress:[[.2,.5],[.26,.59],[.42,.6],[.56,.45],[.79,.435],[.85,.37]],
 mermaid:[[.1,.6,0,.035],[.2,.52],[.32,.47],[.56,.44],[.79,.43],[.85,.36]],
 cape:[[.22,.61,0,.02],[.26,.615,0,.015],[.54,.56],[.78,.46],[.87,.38]],
 puffer:[[.24,.5],[.28,.55],[.6,.53],[.79,.48],[.87,.4]],
}
const bodyDeep=.82
const cloth=(name:string):Profile=>({rows:bodies[name]!,deep:bodyDeep,fine:soften(bodies[name]!)})
const neck=(p:T.Group,c:number,r=.36,h=.05)=>sew(p,c,{deep:.84,rows:[[.82,r],[.84,r+.035],[.84+h,r+.02],[.85+h,r-.03]]})
const buttonsDown=(p:T.Group,f:Profile,c:number,n=4,a=0)=>{for(let i=0;i<n;i++){const g=pin(p,f,.36+i*(.4/(n-1)),a,.022);bead(g,c,0,0,0,.032,.032,.014);bead(g,deeper(c,.4),0,0,.012,.01,.01,.005)}}
const bodyWork:Record<string,(p:T.Group,f:Profile,o:SeasonOutfit)=>void>={
 tee(p,f,o){neck(p,o.trim);strip(p,f,deeper(o.color,.14),.28,.31,.01)},
 cardigan(p,f,o){for(const e of sides)along(p,f,o.trim,.03,[[.27,e*.09],[.5,e*.09],[.68,e*.14],[.84,e*.5]]);sew(p,o.trim,{deep:bodyDeep,rows:[[.22,.5],[.24,.535],[.3,.535],[.32,.51]]});buttonsDown(p,f,o.accent,3,.09);tailored(p,'pouch',thread.cream,0,.74,.31,.17,.2,.08)},
 overall(p,f,o){
  strip(p,{rows:[[.55,.482],[.86,.38]],deep:bodyDeep},o.trim,.62,.85,.012)
  tailored(p,'pouch',o.color,0,.6,.35,.52,.36,.12);for(const e of sides){along(p,f,o.color,.034,[[.72,e*.42],[.82,e*.6],[.86,e*1.2]],.02);along(p,f,o.color,.034,[[.86,PI-e*1.2],[.76,PI-e*.6],[.62,PI-e*.3]],.02);const g=pin(p,f,.74,e*.42,.06);bead(g,thread.gold,0,0,0,.035,.035,.015)}
  for(const e of sides)along(p,f,paler(o.color,.45),.008,[[.29,e*.06],[.4,e*.06],[.44,e*.3],[.44,e*1.2]],.008)
 },
 jacket(p,f,o){sew(p,o.trim,{deep:bodyDeep,rows:[[.31,.49],[.33,.525],[.38,.525],[.4,.505]]});lapels(p,f,o.trim,.71,.13);along(p,f,deeper(o.color,.25),.012,[[.37,0],[.55,0],[.72,0]])},
 hoodie(p,f,o){sew(p,o.color,{deep:.9,rows:[[.78,.42],[.82,.5],[.9,.49],[.93,.4]]});if(!o.coat.includes('belly'))tailored(p,'pouch',deeper(o.color,.1),0,.4,.38,.42,.17,.1);for(const e of sides){along(p,f,o.trim,.014,[[.82,e*.16],[.7,e*.2],[.6,e*.18]],.05);bead(pin(p,f,.6,e*.18,.05),o.trim,0,0,0,.022,.03,.022)}sew(p,deeper(o.color,.12),{deep:bodyDeep,rows:[[.22,.49],[.24,.525],[.3,.53],[.32,.515]]})},
 apron(p,f,o){tailored(p,'pouch',o.trim,0,.68,.31,.42,.3,.12);strip(p,f,o.trim,.545,.585,.02);for(let i=-4;i<=4;i++){const g=hang(p,f,.55,.23,i*.16,.012);shape(g,petal(),i%2?o.trim:paler(o.trim,.3),0,0,0,.095,.33,.05)}for(const e of sides)along(p,f,o.trim,.026,[[.76,e*.38],[.84,e*.62],[.86,e*1.4]],.02);bow(pin(p,f,.56,PI,.03),o.trim,.17)},
 dress(p,f,o){neck(p,o.trim);for(let i=0;i<14;i++)along(p,f,deeper(o.color,.08),.012,[[.22,i*tau/14],[.36,i*tau/14],[.52,i*tau/14]],-.002)},
 robe(p,f,o){for(const e of sides)along(p,f,e>0?o.trim:paler(o.trim,.3),.036,[[.85,e*1.1],[.76,e*.5],[.62,-e*.1],[.5,-e*.42],[.36,-e*.5]],.014);strip(p,f,o.trim,.18,.225,.012)},
 knit(p,f,o){for(const a of [-.62,0,.62])for(const e of sides)along(p,f,paler(o.color,.22),.022,Array.from({length:9},(_,i)=>[.34+i*.055,a+e*.09*sin(i*PI/2)] as [number,number]),.01);sew(p,o.trim,{deep:.86,rows:[[.8,.38],[.83,.44],[.91,.43],[.93,.36]]});sew(p,o.trim,{deep:bodyDeep,rows:[[.23,.5],[.25,.54],[.31,.54],[.33,.52]]})},
 vest(p,f,o){tailored(p,'pouch',thread.cream,0,.66,.31,.3,.42,.12);neck(p,thread.cream,.35);for(const e of sides){along(p,f,o.trim,.022,[[.3,e*.13],[.5,e*.13],[.64,e*.24],[.82,e*.62]],.016);along(p,f,o.trim,.016,[[.42,e*.5],[.42,e*.95]],.012)}},
 coat(p,f,o){for(const e of sides){buttonsDown(p,f,thread.gold,3,e*.2)}lapels(p,f,o.trim,.68,.17);sew(p,o.trim,{deep:.86,rows:[[.81,.37],[.85,.45],[.92,.43],[.93,.37]]});along(p,f,deeper(o.color,.2),.012,[[.17,0],[.4,0],[.62,0]]);strip(p,f,deeper(o.color,.16),.16,.19,.012)},
 hanbok(p,f,o){sew(p,o.trim,{deep:bodyDeep,rows:[[.63,.495],[.65,.515],[.8,.47],[.87,.385]]});for(const e of sides)along(p,{rows:[[.63,.515],[.8,.47],[.87,.39]],deep:bodyDeep},e>0?thread.white:o.accent,.026,[[.86,e*1.1],[.77,e*.4],[.67,-e*.12]],.014);const g=pin(p,{rows:[[.6,.51],[.8,.47]],deep:bodyDeep},.69,.08,.05);for(const [x,h,k] of [[-.03,.44,0],[.05,.36,.18]] as const)shape(g,leafBlade(),mix(o.accent,thread.white,k),x,0,0,.06,h,.06).rotation.z=PI-x*3;shape(g,petal(),o.accent,0,0,.02,.06,.17,.08).rotation.z=1.4;for(let i=0;i<18;i++)along(p,f,deeper(o.color,.07),.012,[[.17,i*tau/18],[.36,i*tau/18],[.6,i*tau/18]],-.002)},
 tiered(p,f,o){for(let i=0;i<3;i++)sew(p,i%2?o.trim:paler(o.color,i*.12),{deep:bodyDeep,rows:[[.2+i*.13,.615-i*.05,0,.026],[.23+i*.13,.625-i*.05,0,.02],[.35+i*.13,.5-i*.03]]},11);neck(p,o.trim)},
 tail(p,f,o){for(const e of sides){const g=group(p,e*.13,.27,-.44);g.rotation.set(.16,0,e*.07);tailored(g,'pouch',o.color,0,0,0,.24,.42,.07);tailored(g,'pouch',o.trim,0,-.19,-.004,.22,.05,.07);}lapels(p,f,paler(o.color,.2),.66,.18);tailored(p,'pouch',thread.white,0,.7,.32,.22,.32,.1);bow(group(p,0,.8,.37),o.accent,.09,false)},
 suit(p,f,o){tailored(p,'pouch',thread.white,0,.7,.32,.24,.34,.1);lapels(p,f,paler(o.color,.16),.63,.2);const g=pin(p,f,.79,0,.045);bead(g,o.accent,0,0,0,.032,.028,.022);stamp(g,'kite',o.accent,0,-.13,0,.045,.12,.12);buttonsDown(p,f,thread.gold,2,.05);for(const e of sides){const b=pin(p,f,.42,e*.62,.01);tailored(b,'pouch',deeper(o.color,.14),0,0,0,.17,.05,.04)}const q=pin(p,f,.65,.62,.012);stamp(q,'triangle',o.trim,0,.02,0,.045,.05,.1);strip(p,f,deeper(o.color,.16),.29,.325,.012)},
 dopo(p,f,o){for(const e of sides)along(p,f,e>0?thread.white:paler(o.color,.22),.03,[[.86,e*1.1],[.76,e*.46],[.62,-e*.08],[.5,-e*.3]],.014);along(p,f,deeper(o.color,.22),.014,[[.48,-.3],[.32,-.34],[.14,-.36]],.006);const c=pin(p,f,.56,.12,.05);for(let k=0;k<2;k++)along(p,f,o.accent,.016,Array.from({length:25},(_,i)=>[.555+k*.03,i*tau/24] as [number,number]),.022);for(const x of [-.03,.035]){cord(c,o.accent,.013,[[0,0,0],[x,-.14,.012],[x*1.3,-.27,.02]]);shape(c,leafBlade(),o.accent,x*1.3,-.42,.02,.03,.17,.12)}bead(c,o.accent,0,0,.012,.035);tailored(p,'pouch',deeper(o.color,.14),0,.38,-.475,.2,.5,.05);strip(p,f,o.trim,.125,.165,.012)},
 tutu(p,f,o){for(let i=0;i<4;i++)sew(p,i%2?paler(o.color,.4):o.color,{deep:.88,rows:[[.31+i*.045,.63-i*.02,0,.036],[.325+i*.045,.635-i*.02,0,.036],[.44+i*.02,.43]]},13);neck(p,o.trim,.34);strip(p,f,o.accent,.47,.52,.02)},
 gown(p,f,o){neck(p,o.trim,.34);sew(p,paler(o.color,.28),{deep:bodyDeep,rows:[[.27,.63,0,.045],[.29,.635,0,.045],[.42,.555],[.56,.46]]},7);strip(p,f,o.trim,.545,.59,.022);for(const e of sides)shape(p,ball(),paler(o.color,.2),e*.4,.79,0,.13,.1,.16)},
 poncho(p,f,o){for(const [y,c] of [[.4,o.trim],[.46,o.accent],[.58,o.trim]] as const)strip(p,f,c,y,y+.035,.012);sew(p,o.trim,{deep:.88,rows:[[.82,.38],[.85,.44],[.92,.41],[.93,.35]]})},
 wetsuit(p,f,o){for(const e of sides)along(p,f,o.trim,.04,[[.27,e*.9],[.5,e*1.1],[.7,e*.95],[.85,e*.8]],.002);sew(p,o.trim,{deep:.86,rows:[[.82,.37],[.85,.41],[.91,.39],[.92,.35]]})},
 puffdress(p,f,o){neck(p,o.trim);strip(p,f,o.trim,.55,.59,.02)},
 mermaid(p,f,o){for(let i=0;i<10;i++)shape(pin(p,f,.24,i*tau/10,.004),petal(),i%2?o.trim:paler(o.color,.35),0,.05,0,.17,-.2,.1);strip(p,f,o.accent,.54,.57,.02)},
 cape(p,f,o){sew(p,deeper(o.color,.15),{deep:.9,rows:[[.8,.42],[.84,.5],[.92,.47],[.94,.38]]});for(const e of sides)along(p,f,o.trim,.024,[[.24,e*.1],[.5,e*.09],[.8,e*.1]],.012);strip(p,f,o.trim,.225,.265,.014)},
 puffer(p,_,o){for(let j=0;j<4;j++){const y=.25+.145*j,r=.52-j*.018;sew(p,j%2?paler(o.color,.1):o.color,{deep:.88,rows:[[y,r-.04],[y+.03,r+.02],[y+.075,r+.035],[y+.12,r+.015],[y+.145,r-.045]]})}sew(p,o.accent,{deep:.88,rows:[[.82,.4],[.85,.46],[.92,.44],[.94,.37]]})},
}
const hem=(f:Profile)=>f.rows[1]![0]+.055
const coatStitch:Record<string,Work>={
 chest:(p,f,s)=>{const over=f.rows===bodies.overall?.08:.03;motif(pin(p,f,.6,0,over),s.motif!,s.thread,.115)},
 stripes:(p,f,s)=>{for(let y=.36;y<.76;y+=.115)strip(p,f,s.thread,y,y+.042,.008)},
 all:(p,f,s)=>scatter(p,f,s.motif!,s.thread,.3,.8,s.motif==='dot'?.05:.075,9,3),
 hem:(p,f,s)=>{const n=s.motif==='dot'?20:15,big=['rose','peony','mum','sunflower','maple','ginkgo'].includes(s.motif!);around(big?13:n,(a,i)=>motif(pin(p,f,hem(f)+(i%2)*.018,a,.026),s.motif!,i%3===1?paler(s.thread,.25):s.thread,big?.088:.066),PI/n)},
 pockets:(p,f,s)=>{for(const e of sides){const g=pin(p,f,.42,e*.62,.014);tailored(g,'pouch',s.thread,0,0,0,.19,.16,.06);tailored(g,'pouch',deeper(s.thread,.15),0,.065,.022,.2,.05,.05)}},
 zip:(p,f,s)=>{along(p,f,deeper(s.thread,.2),.02,[[.28,0],[.5,0],[.84,0]],.016);for(let i=0;i<11;i++)bead(pin(p,f,.31+i*.047,0,.034),thread.cream,0,0,0,.024,.009,.008);bead(pin(p,f,.8,0,.05),thread.gold,0,-.02,0,.02,.045,.014)},
 checks:(p,f,s)=>{for(let y=.3;y<.6;y+=.09)strip(p,f,s.thread,y,y+.022,.012);around(20,a=>along(p,f,s.thread,.011,[[.25,a],[.4,a],[.58,a]],.012))},
 petals:(p,f,s)=>{const y=min(.62,f.rows.at(-2)![0]-.1);for(const [n,h,k] of [[10,.42,0],[9,.31,.25]] as const)around(n,a=>shape(hang(p,f,y,y-h,a,.008+k*.05),petal(),mix(s.thread,0xffffff,k),0,-.02,0,.2,h,.05),k*2)},
 belt:(p,f,s)=>{strip(p,f,s.thread,.48,.535,.022);const g=pin(p,f,.508,0,.04);stamp(g,'square',thread.gold,0,0,0,.062,.066,.12);stamp(g,'square',s.thread,0,0,.02,.034,.034,.1)},
 gloves:(p,f,s)=>{for(const e of sides){const g=pin(p,f,.5,e*.95,.02);g.rotation.z=e*.3;bead(g,s.thread,0,0,0,.075,.09,.03);for(let i=0;i<4;i++)bead(g,s.thread,(i-1.5)*.034,-.1,0,.02,.05,.022)}strip(p,f,s.thread,.46,.5,.016)},
 sash:(p,f,s)=>{strip(p,f,s.thread,.44,.56,.024);strip(p,f,paler(s.thread,.45),.49,.51,.034);const g=pin(p,f,.5,.4,.045);shape(g,leafBlade(),s.thread,0,0,0,.07,.36,.07).rotation.z=PI-.12;shape(g,leafBlade(),deeper(s.thread,.12),.02,0,-.01,.06,.3,.07).rotation.z=PI+.24;bead(g,s.thread,0,0,.01,.055,.06,.04)},
 bag:(p,f,s)=>{along(p,f,deeper(s.thread,.2),.024,[[.84,-1.2],[.72,-.4],[.56,.3],[.4,.9]],.028);const g=pin(p,f,.36,1.0,.05);tailored(g,'pouch',s.thread,0,0,0,.27,.2,.13);tailored(g,'pouch',deeper(s.thread,.16),0,.05,.03,.28,.1,.12);bead(g,thread.gold,0,.0,.1,.022)},
 buttons:(p,f,s)=>buttonsDown(p,f,s.thread,5),
 feathers:(p,f,s)=>{for(let j=0;j<4;j++)around(14,a=>{if(cos(a)>.9)return;shape(pin(p,f,.36+j*.12,a,.012),leafBlade(),j%2?s.thread:deeper(s.thread,.12),0,.07,0,.085,-.2,.05)},(j%2)*PI/14)},
 butterfly:(p,f,s)=>{const g=pin(p,f,.62,PI,.06);for(const e of sides){for(const [t,l,w,k] of [[1.0,.62,.3,0],[2.1,.44,.24,.35]] as const){const a=group(g);a.rotation.y=-e*.3;shape(a,petal(),mix(s.thread,0xffffff,k),0,0,0,w,l,.05).rotation.z=-e*t;shape(a,petal(),paler(s.thread,.55),0,0,.02,w*.55,l*.72,.05).rotation.z=-e*t;bead(a,thread.cream,e*l*.78*sin(t),l*.78*cos(t),.05,.045,.045,.014)}}},
 fairy:(p,f,s)=>{const g=pin(p,f,.62,PI,.05);for(const e of sides)for(const [t,l] of [[.75,.6],[1.5,.5],[2.3,.38]] as const){const a=group(g);a.rotation.y=-e*.25;shape(a,leafBlade(),paler(s.thread,.4),0,0,0,.12,l,.04).rotation.z=-e*t;cord(a,s.thread,.01,[[0,0,.02],[e*l*.5*sin(t),l*.5*cos(t),.04],[e*l*.92*sin(t),l*.92*cos(t),.02]],4)}},
 angel:(p,f,s)=>{const g=pin(p,f,.64,PI,.05);for(const e of sides)for(let i=0;i<7;i++){const a=group(g,e*.05,0,.012*i);a.rotation.y=-e*.28;shape(a,leafBlade(),i%2?s.thread:paler(s.thread,.4),0,0,0,.1,.64-i*.055,.07).rotation.z=-e*(.62+i*.26)}},
 tools:(p,f,s)=>{strip(p,f,s.thread,.46,.52,.03);for(const [a,c] of [[-.5,0x9fb4ba],[.0,thread.red],[.5,thread.leaf]] as const){const g=pin(p,f,.44,a,.05);tailored(g,'pouch',deeper(s.thread,.12),0,-.04,0,.1,.13,.07);bead(g,c,0,.07,0,.022,.09,.018);bead(g,thread.bark,0,.13,0,.028,.035,.024)}},
 leaves:(p,f,s)=>{for(let j=0;j<4;j++)around(13,(a,i)=>{const g=pin(p,f,.26+j*.105,a,.018);shape(g,leafBlade(),(i+j)%3?s.thread:paler(s.thread,.28),0,.08,0,.1,-.22,.06).rotation.z=.2*sin(i*3+j)},(j%2)*PI/13)},
 bunnytail:(p,f,s)=>{const g=pin(p,f,.34,PI,.08);for(let i=0;i<14;i++){const a=i*2.4,y=1-(i+.5)/7,r=Math.sqrt(1-y*y);bead(g,i%3?s.thread:paler(s.thread,.6),.08*r*sin(a),.08*y,.08*r*cos(a),.055)}},
 beartail:(p,f,s)=>{const g=pin(p,f,.36,PI,.06);bead(g,s.thread,0,0,0,.09);bead(g,paler(s.thread,.4),0,.03,.05,.05)},
 foxtail:(p,f,s,o)=>{const g=pin(p,f,.3,PI,.02);for(let i=0;i<8;i++){const t=i/7;bead(g,t>.68?s.thread:mix(o.color,0x5a3526,.14+.08*(i%2)),.34*sin(t*2.2),.04+.3*t*t,.08+.34*sin(t*1.8),.08+.095*sin(t*2.6))}},
 dragontail:(p,f,s,o)=>{const g=pin(p,f,.26,PI,0);for(let i=0;i<10;i++){const t=i/9,x=.3*sin(t*3.4),z=.04+.46*t;bead(g,s.thread,x,-.02-.06*sin(t*3),z,.12-.085*t);stamp(g,'triangle',o.second,x,.12-.1*t-.06*sin(t*3),z,.05-.02*t,.07-.02*t,.1).rotation.y=PI/2}},
 bow:(p,f,s)=>bow(pin(p,f,.77,0,.05),s.thread,.17),
 backbow:(p,f,s)=>{const g=pin(p,f,.52,PI,.05);bow(g,s.thread,.33);for(const e of sides)shape(g,leafBlade(),s.thread,e*.08,0,0,.11,.42,.06).rotation.z=PI+e*.22},
 vine:(p,f,s)=>{const path=Array.from({length:19},(_,i)=>[.2+i*.034,-.9+i*.42] as [number,number]);along(p,f,s.thread,.015,path,.02);path.forEach(([y,a],i)=>{const g=pin(p,f,min(.8,y),a,.026);if(i%4===2)motif(g,'plum',paler(s.thread,.62),.045);else shape(g,leafBlade(),i%2?s.thread:paler(s.thread,.25),0,0,0,.045,.12,.04).rotation.z=i%2?1.1:-1.2})},
 pearls:(p,f,s)=>{for(let j=0;j<2;j++)for(let i=-6;i<=6;i++)bead(pin(p,f,.7-.07*j-.002*(36-i*i)*(1+j*.4),i*.13,.03),paler(s.thread,.4),0,0,0,i?.022:.034);around(26,a=>bead(pin(p,f,f.rows[1]![0]+.02,a,.012),paler(s.thread,.5),0,0,0,.022))},
 norigae:(p,f,s)=>{const g=pin(p,f,.64,-.42,.055);bead(g,thread.gold,0,0,0,.028);motif(group(g,0,-.07,0),'gem',s.thread,.055);for(const x of [-.035,0,.035]){cord(g,s.thread,.008,[[0,-.12,0],[x,-.16,.01],[x,-.2,0]],4);shape(g,petal(),x?s.thread:paler(s.thread,.35),x,-.19,0,.024,-.2,.09)}},
 braid:(p,f,s)=>{for(let i=0;i<4;i++){const y=.42+i*.105;for(const e of sides){along(p,f,s.thread,.015,[[y,0],[y+.012,e*.3],[y-.004,e*.44]],.024);bead(pin(p,f,y,e*.46,.026),s.thread,0,0,0,.026,.026,.014)}}strip(p,f,s.thread,f.rows[1]![0]+.005,f.rows[1]![0]+.035,.02)},
 peacock:(p,f,s,o)=>{for(let j=0;j<2;j++)for(let i=-4;i<=4;i++){const g=pin(p,f,.5-j*.05,PI+i*(.27-j*.03)+(j?.12:0),.03+.02*j);shape(g,leafBlade(),j?o.color:deeper(o.color,.15),0,.02,0,.09,-.42+j*.08,.05);bead(g,o.trim,0,-.31+j*.06,.02,.062,.075,.02);bead(g,s.thread,0,-.32+j*.06,.035,.04,.05,.018);bead(g,o.second,0,-.33+j*.06,.05,.018,.024,.01)}},
 lace:(p,f,s)=>{const y=f.rows[1]![0];around(30,(a,i)=>{const g=pin(p,f,y,a,.014);bead(g,s.thread,0,0,0,.055,.05,.016);if(i%2)bead(g,s.thread,0,.075,0,.018,.018,.012)});strip(p,f,s.thread,.7,.725,.014);around(18,a=>bead(pin(p,f,.69,a,.014),s.thread,0,0,0,.042,.036,.014))},
 ruff:(p,_,s)=>{for(let i=0;i<2;i++)sew(p,i?paler(s.thread,.3):s.thread,{deep:.9,rows:[[.82+i*.035,.4],[.83+i*.035,.54-i*.03,0,.035],[.85+i*.035,.54-i*.03,0,.035],[.88+i*.03,.38]]},16)},
 train:(p,f,s,o)=>{for(let i=-3;i<=3;i++){const g=hang(p,f,.74,.1,PI+i*.24,.03);shape(g,petal(),i%2?s.thread:paler(s.thread,.16),0,0,0,.17,.66-.02*i*i,.12)}for(let i=-3;i<=3;i++)motif(pin(p,f,.7,PI+i*.24,.05),'dot',o.trim,.03)},
 gems:(p,f,s)=>{motif(pin(p,f,.73,0,.045),'gem',s.thread,.072);around(9,a=>motif(pin(p,f,.55,a,.036),'gem',s.thread,.032),tau/18)},
 ribbons:(p,f,s)=>{for(const e of sides)for(let i=0;i<3;i++){const c=i%2?paler(s.thread,.3):s.thread,x=e*(.46+.03*i);cord(p,c,.028,[[e*.4,.78,-.1],[x+e*.1,.6,-.2-.05*i],[x+e*.02,.36,-.26-.03*i],[x+e*.13,.16,-.24-.06*i]],4)}},
 hemband:(p,f,s)=>{strip(p,f,s.thread,.32,.37,.01);strip(p,f,s.thread,.4,.42,.01)},
 collar:(p,f,s)=>{for(const e of sides){const g=pin(p,f,.82,e*.34,.02);shape(g,petal(),s.thread,0,.05,0,.14,-.2,.1).rotation.z=e*.3;const b=pin(p,f,.82,PI+e*.4,.02);shape(b,petal(),s.thread,0,.05,0,.2,-.16,.1)}},
 ring:(p,f,s)=>{shape(p,new T.TorusGeometry(.53,.125,12,30),s.thread,0,.42,-.02,1,.9,1).rotation.x=PI/2;for(let i=0;i<6;i++){const a=i*tau/6+.4;bead(p,thread.white,.6*sin(a),.47,.54*cos(a)-.02,.085,.075,.06)}bead(p,s.thread,0,.62,.62,.125);shape(p,leafBlade(),0xf2832f,0,.6,.7,.07,.14,.12).rotation.x=PI/2;for(const e of sides)bead(p,thread.ink,e*.055,.66,.725,.02)},
 belly:(p,f,s)=>{const g=pin(p,f,.52,0,-.03);bead(g,s.thread,0,0,0,.27,.27,.1);along(p,f,deeper(s.thread,.12),.008,[[.46,-.22],[.44,0],[.46,.22]],.055)},
 drip:(p,f,s)=>{around(13,(a,i)=>shape(hang(p,f,.86,i%2?.56:.68,a,.004),petal(),s.thread,0,-.01,0,.13,i%2?.3:.19,.06));for(let i=0;i<14;i++)bead(pin(p,f,.7+(i%3)*.04,i*2.4,.03),[thread.gold,thread.white,thread.red][i%3]!,0,0,0,.02,.01,.01)},
 pack:(p,f,s)=>{const g=pin(p,f,.6,PI,.1);tailored(g,'pouch',s.thread,0,0,0,.52,.42,.24);tailored(g,'pouch',deeper(s.thread,.16),0,.12,.04,.54,.16,.22);shape(g,new T.CylinderGeometry(.08,.08,.56,12),0x7fa3b5,0,.27,0).rotation.z=PI/2;for(const e of sides){along(p,f,deeper(s.thread,.25),.026,[[.84,e*1.3],[.76,e*.7],[.56,e*.75]],.02);bead(g,thread.gold,e*.12,.03,.16,.02)}},
 neckerchief:(p,f,s)=>{sew(p,s.thread,{deep:.88,rows:[[.8,.4],[.83,.47],[.88,.45],[.9,.37]]});const g=pin(p,f,.8,0,.07);stamp(g,'triangle',s.thread,0,-.08,0,.17,-.12,.14);bead(g,deeper(s.thread,.2),0,.02,.03,.04)},
 tanks:(p,f,s)=>{const g=pin(p,f,.56,PI,.13);for(const e of sides){shape(g,new T.CapsuleGeometry(.095,.3,5,14),s.thread,e*.11,0,0);strip(g,{rows:[[-1,.1],[1,.1]],deep:1},thread.ink,-.05,.0,.006).position.set(e*.11,0,.04);bead(g,thread.ink,e*.11,.28,0,.04,.05,.04)}cord(p,thread.ink,.026,[[.1,.84,-.5],[.42,.92,-.3],[.44,.86,.16],[.26,.78,.33]])},
 beads:(p,f,s)=>{for(let j=0;j<3;j++)for(let i=-7;i<=7;i++)bead(pin(p,f,.78-.06*j-.0022*(49-i*i)*(1+j*.35),i*.12,.03),[s.thread,thread.gold,thread.red][(i+j+9)%3]!,0,0,0,.026)},
 lights:(p,f,s)=>{for(let j=0;j<2;j++){const y=.36+j*.2;along(p,f,thread.leaf,.01,Array.from({length:25},(_,i)=>[y+.02*sin(i*PI/2),i*tau/24] as [number,number]),.018);around(12,(a,i)=>{const g=pin(p,f,y-.03,a+.13,.035);bead(g,thread.gold,0,.035,0,.016);bead(g,[s.thread,0xffe07a,0xff9aa8,0x9ff0cf][(i+j)%4]!,0,0,0,.03,.04,.03)})}},
 quilt:(p,f,s)=>{for(let j=0;j<3;j++)around(13,a=>{const g=pin(p,f,.29+j*.085,a,0);stamp(g,'diamond',s.thread,0,0,0,.12,.055,.09);bead(g,thread.cream,0,0,.03,.016)},(j%2)*PI/13)},
 scales:(p,f,s)=>{for(let j=0;j<6;j++)around(16,(a,i)=>shape(pin(p,f,.24+j*.095,a,.008),petal(),(i+j)%3?s.thread:paler(s.thread,.4),0,.06,0,.095,-.14,.06),(j%2)*PI/16)},
 tentacles:(p,f,s)=>{around(12,(a,i)=>{const m=measure(f,.3),r=m.r+.03,c=i%2?s.thread:paler(s.thread,.4);cord(p,c,.026,[[r*sin(a),.36,r*f.deep*cos(a)-.04],[1.05*r*sin(a+.1),.22,1.05*r*f.deep*cos(a+.1)-.04],[r*sin(a-.06),.04,r*f.deep*cos(a-.06)-.04]]);bead(p,paler(c,.4),r*sin(a-.06),.04,r*f.deep*cos(a-.06)-.04,.036)})},
 collarbib:(p,f,s)=>{for(let j=0;j<4;j++){const y=.85-j*.05;strip(p,f,[s.thread,thread.gold,paler(s.thread,.35),thread.gold][j]!,y-.05,y,.03-.004*j)}around(22,a=>bead(pin(p,f,.65,a,.03),thread.gold,0,-.01,0,.02,.034,.016))},
 flames:(p,f,s)=>{for(const [n,h,k] of [[13,.36,0],[13,.24,.45]] as const)around(n,(a,i)=>{const y=f.rows[0]![0]+.02,g=hang(p,f,y,y+h,a,.012+k*.04);shape(g,leafBlade(),k?s.thread:mix(s.thread,0xd9341c,.55),0,0,0,k?.07:.12,h*(i%2?1:.75),.06).rotation.z=.16*(i%2?1:-1)},k)},
 coral:(p,f,s)=>{for(let i=0;i<7;i++){const a=i*tau/7;along(p,f,s.thread,.024,[[.18,a],[.3,a+.05],[.46,a-.02]],.02);along(p,f,s.thread,.018,[[.28,a+.04],[.36,a+.17],[.44,a+.19]],.02);along(p,f,s.thread,.016,[[.24,a+.02],[.32,a-.13],[.38,a-.15]],.02);for(const [y,b] of [[.47,-.02],[.45,.19],[.39,-.15]] as const)bead(pin(p,f,y,a+b,.024),paler(s.thread,.5),0,0,0,.028)}},
 tassels:(p,f,s)=>around(11,a=>{const g=pin(p,f,f.rows[1]![0]+.03,a,.03);bead(g,thread.gold,0,0,0,.026);shape(g,petal(),s.thread,0,-.01,0,.035,-.13,.12)}),
 argyle:(p,f,s)=>{for(const y of [.38,.6])around(11,(a,i)=>stamp(pin(p,f,y,a,.004),'diamond',i%2?s.thread:deeper(s.thread,.18),0,0,0,.115,.11,.05));around(11,a=>along(p,f,thread.cream,.006,[[.28,a+.28],[.49,a],[.7,a+.28]],.024))},
 wheat:(p,f,s)=>{for(const e of sides){along(p,f,s.thread,.014,[[.32,e*.36],[.55,e*.46],[.76,e*.42]],.024);for(let i=0;i<6;i++)for(const k of sides)shape(pin(p,f,.5+i*.045,e*.45,.03),leafBlade(),i%2?s.thread:0xe9b84e,0,0,0,.026,.075,.05).rotation.z=-k*.6}},
 spikes:(p,f,s)=>{for(let j=0;j<4;j++)around(16,a=>{if(cos(a)>.25)return;shape(pin(p,f,.34+j*.13,a,0),new T.ConeGeometry(.045,.16,5),j%2?s.thread:paler(s.thread,.2),0,0,.05).rotation.x=PI/2+.3},(j%2)*PI/16)},
 ribs:(p,f,s)=>around(26,a=>along(p,f,mix(s.thread,0x000000,.12),.011,[[.38,a],[.58,a],[.8,a]],.002)),
 fleece:(p,f,s)=>{for(let j=0;j<2;j++)around(17,(a,i)=>bead(p,i%3?s.thread:paler(s.thread,.4),(.43+.02*j)*sin(a+j*.18),.87-j*.055,(.38+.02*j)*cos(a+j*.18)-.03,.062));around(20,(a,i)=>bead(pin(p,f,f.rows[1]![0],a),i%3?s.thread:paler(s.thread,.4),0,0,0,.07,.06,.045))},
 fur:(p,f,s)=>{sew(p,s.thread,{deep:.88,rows:[[.8,.38],[.83,.47],[.9,.46],[.93,.36]]});around(18,(a,i)=>bead(p,i%2?s.thread:paler(s.thread,.4),.47*sin(a),.865+.02*(i%2),.42*cos(a)-.03,.066));const y=f.rows[1]![0]+.01;around(24,(a,i)=>bead(pin(p,f,y+(i%2)*.02,a),i%3?s.thread:paler(s.thread,.5),0,0,0,.078,.066,.05))},
 frill:(p,f,s)=>{sew(p,s.thread,{deep:bodyDeep,rows:[[.15,.6,0,.03],[.17,.61,0,.03],[.26,.55]]},14);sew(p,s.thread,{deep:.88,rows:[[.79,.42],[.8,.52,0,.02],[.82,.52,0,.02],[.87,.38]]},12)},
 clasp:(p,f,s)=>{const g=pin(p,f,.8,0,.05);motif(g,'gem',s.thread,.08);for(const e of sides)along(p,f,thread.gold,.012,[[.8,e*.06],[.78,e*.22],[.82,e*.4]],.05)},
 scarf:(p,f,s)=>{sew(p,s.thread,{deep:.88,rows:[[.79,.42],[.82,.5],[.91,.49],[.95,.38]]});const g=pin(p,f,.8,.42,.06);for(const [x,h] of [[0,.42],[.07,.32]] as const){tailored(g,'pouch',x?deeper(s.thread,.1):s.thread,x,-h/2,-x*.3,.14,h,.05);for(let i=-1;i<=1;i++)bead(g,thread.cream,x+i*.04,-h-.02,-x*.3,.012,.035,.012)}},
 patches:(p,f,s)=>{for(const [y,a,t] of [[.38,.75,.2],[.56,-.95,-.3],[.4,2.4,.4]] as const){const g=pin(p,f,y,a,.012);g.rotation.z=t;stamp(g,'square',s.thread,0,0,0,.1,.13,.08);for(let i=-1;i<=1;i++)for(const e of sides)bead(g,thread.cream,e*.086,i*.05,.03,.024,.008,.008)}},
 stalks:(p,f,s)=>{for(const [y,n] of [[.86,15],[f.rows[0]![0]+.03,19]] as const)around(n,(a,i)=>shape(pin(p,f,y,a,.01),leafBlade(),i%2?s.thread:deeper(s.thread,.12),0,.02,0,.022,-.12-.03*(i%3),.08).rotation.z=.3*sin(i*2.3))},
 rope:(p,f,s)=>{for(const k of [0,1])along(p,f,k?s.thread:deeper(s.thread,.15),.022,Array.from({length:33},(_,i)=>[.47+.012*sin(i*PI/2+k*PI),i*tau/32] as [number,number]),.022);const g=pin(p,f,.47,.3,.05);bead(g,s.thread,0,0,0,.045);cord(g,s.thread,.018,[[0,0,0],[.03,-.1,.01],[.01,-.2,0]])},
 coins:(p,f,s)=>{for(const y of [.3,.46])around(17,a=>{const g=pin(p,f,y,a,.035);bead(g,s.thread,0,0,0,.034,.034,.01);bead(g,paler(s.thread,.5),0,0,.009,.014,.014,.006)},y)},
 vest:(p,f,s)=>{for(const e of sides){const g=pin(p,f,.66,e*.62,.018);tailored(g,'pouch',s.thread,0,0,0,.26,.32,.06);along(p,f,thread.gold,.012,[[.54,e*.34],[.68,e*.34],[.8,e*.4]],.045)}},
 chain:(p,f,s)=>{for(let i=0;i<=9;i++)bead(pin(p,f,.55-.004*(20-(i-4.5)**2)*1.2,-.28+i*.062,.04),s.thread,0,0,0,.015);bead(pin(p,f,.55,.36,.04),s.thread,0,0,0,.045,.045,.014)},
 quiver:(p,f,s)=>{const g=pin(p,f,.62,PI,.1);g.rotation.z=.4;shape(g,new T.CylinderGeometry(.1,.08,.46,12),s.thread,0,0,0);for(let i=0;i<4;i++){bead(g,thread.bark,(i-1.5)*.04,.32,0,.01,.14,.01);shape(g,leafBlade(),[thread.red,thread.cream][i%2]!,(i-1.5)*.04,.36,0,.035,.13,.1)}along(p,f,deeper(s.thread,.2),.022,[[.84,1.1],[.68,.3],[.5,-.5],[.42,-1.1]],.022)},
 diamonds:(p,f,s)=>{for(let j=0;j<3;j++)around(12,(a,i)=>stamp(pin(p,f,.42+j*.14,a,0),'diamond',(i+j)%2?s.thread:0x2f2a45,0,0,0,.12,.08,.06),(j%2)*PI/12)},
 pumpkin:(p,f,s)=>{around(11,(a,i)=>shape(pin(p,f,.36,a,-.06),ball(),i%2?s.thread:deeper(s.thread,.12),0,0,0,.19,.21,.12));strip(p,f,thread.leaf,.55,.59,.03);around(9,a=>shape(pin(p,f,.56,a,.04),leafBlade(),thread.leaf,0,0,0,.05,-.13,.05))},
 cape:(p,f,s)=>{for(let i=-3;i<=3;i++)shape(hang(p,f,.84,.3,PI+i*.3,.03),petal(),i%2?s.thread:deeper(s.thread,.1),0,0,0,.16,.52,.1);for(const e of sides)bead(pin(p,f,.8,e*.8,.04),thread.gold,0,0,0,.05,.05,.02)},
 moonback:(p,f,s)=>{const g=pin(p,f,.64,PI,.06);bead(g,s.thread,0,.04,0,.31,.31,.04);bead(g,paler(s.thread,.5),0,.04,.02,.25,.25,.035);motif(group(g,.06,.0,.07),'cloud',0xb9a4d8,.13);motif(group(g,-.12,.14,.07),'cloud',0xd8c8ea,.08)},
 mittens:(p,f,s)=>{along(p,f,s.thread,.012,[[.86,1.2],[.72,.6],[.62,.34]],.05);along(p,f,s.thread,.012,[[.86,-1.2],[.72,-.6],[.56,-.3]],.05);for(const e of sides){const g=pin(p,f,e>0?.54:.48,e*.33,.05);bead(g,s.thread,0,0,0,.07,.09,.035);bead(g,s.thread,-e*.065,.02,0,.028,.045,.026);bead(g,thread.cream,0,.085,0,.062,.026,.036)}},
 coal:(p,f,s)=>{for(let i=0;i<3;i++)bead(pin(p,f,.36+i*.14,0,.02),s.thread,0,0,0,.05,.046,.03);for(const e of sides){along(p,f,thread.bark,.018,[[.6,e*.8],[.68,e*1.15],[.76,e*1.4]],.03);along(p,f,thread.bark,.012,[[.69,e*1.16],[.76,e*1.12]],.03)}},
 isle:(p,f,s)=>{strip(p,f,s.thread,.55,.565,.012);strip(p,f,s.thread,.72,.735,.012);around(13,(a,i)=>i%2?motif(pin(p,f,.643,a,.012),'heart',thread.red,.045):motif(pin(p,f,.643,a,.012),'snow',s.thread,.07));around(26,(a,i)=>stamp(pin(p,f,.43,a,.004),'triangle',s.thread,0,0,0,.034,.036,.05))},
 icing:(p,f,s)=>{along(p,f,s.thread,.022,Array.from({length:49},(_,i)=>[hem(f)+.03*sin(i*PI/2),i*tau/48] as [number,number]),.014);along(p,f,s.thread,.018,Array.from({length:33},(_,i)=>[.76+.02*sin(i*PI/2),i*tau/32] as [number,number]),.014);for(const e of sides)motif(pin(p,f,.42,e*.7,.02),'heart',s.thread,.06)},
 spiral:(p,f,s)=>{for(const e of [0,1,2,3])along(p,f,s.thread,.036,Array.from({length:12},(_,i)=>[.38+i*.042,e*tau/4+i*.24] as [number,number]),-.008)},
 epaulets:(p,_,s)=>{for(const e of sides){bead(p,s.thread,e*.4,.83,0,.12,.045,.13);for(let i=0;i<7;i++)bead(p,paler(s.thread,.2),e*(.49+.02*cos((i-3)*.5)),.775,(i-3)*.04,.016,.055,.016)}},
 icicles:(p,f,s)=>around(18,(a,i)=>stamp(pin(p,f,f.rows[1]![0]+.05,a,.02),'diamond',i%2?s.thread:mix(s.thread,0x8fc9f2,.5),0,-.02,0,.034,i%2?.09:.14,.1)),
 bells:(p,f,s)=>{for(let i=-3;i<=3;i++){const g=pin(p,f,.74-.008*(9-i*i),i*.24,.045);bead(g,s.thread,0,0,0,.042);bead(g,thread.ink,0,-.02,.034,.012,.022,.008)}},
 branch:(p,f,s)=>{along(p,f,s.thread,.024,[[.2,-1.0],[.36,-.6],[.5,-.3],[.7,.36],[.78,.62]],.012);along(p,f,s.thread,.016,[[.38,-.55],[.5,-.75],[.62,-.72]],.012);along(p,f,s.thread,.014,[[.56,-.1],[.5,.16],[.4,.3]],.012);for(const [y,a] of [[.36,-.62],[.62,-.72],[.5,-.28],[.42,.28],[.66,.24],[.77,.6],[.52,-.76]] as const)motif(pin(p,f,y,a,.03),'plum',0xd9506a,.052)},
 fringe:(p,f,s)=>around(32,(a,i)=>shape(pin(p,f,f.rows[0]![0]+.03,a,.004),leafBlade(),i%2?s.thread:deeper(s.thread,.1),0,0,0,.022,-.13,.08)),
 auroras:(p,f,s,o)=>{for(const [c,y,h] of [[s.thread,.3,.12],[o.second,.42,.1],[o.accent,.52,.07]] as const)for(let k=0;k<3;k++)along(p,f,mix(c,o.color,k*.28),.024,Array.from({length:33},(_,i)=>[y+k*h*.28+.035*sin(i*.59+y*9),i*tau/32] as [number,number]),.012)},
 goldleaf:(p,f,s)=>{for(let j=0;j<2;j++)around(11,(a,i)=>motif(pin(p,f,.32+j*.14,a,.012),i%2?'plum':'ginkgo',s.thread,i%2?.045:.055),j*.28);strip(p,f,s.thread,.2,.215,.014)},
 spots:(p,f,s)=>{around(18,(a,i)=>shape(pin(p,f,.29+(i%2)*.03,a,.07),leafBlade(),thread.ink,0,0,0,.018,-.065,.05));motif(pin(p,f,.55,PI,.03),'heart',s.thread,.12)},
}
const hatOps=Object.keys(hatStitch),coatOps=Object.keys(coatStitch)
export const kit={hats:Object.keys(bases),bodies:Object.keys(bodies),hatOps,coatOps}

export function seasonHat(p:T.Group,o:SeasonOutfit){
 const [base,...rest]=cutting(o).hat,f=cut(base!.op)
 sew(p,base!.op==='busby'?0x33313f:base!.op==='straw'?0xe9c67c:o.color,f)
 hatWork[base!.op]?.(p,o)
 for(const s of rest)hatStitch[s.op]!(p,f,s,o)
}
export function seasonCoat(p:T.Group,o:SeasonOutfit){
 const [base,...rest]=cutting(o).coat,f=cloth(base!.op)
 sew(p,o.color,f,base!.op==='gown'||base!.op==='hanbok'?9:6)
 bodyWork[base!.op]!(p,f,o)
 for(const s of rest)coatStitch[s.op]!(p,f,s,o)
}
const trousers:Record<string,'c'|'t'|'d'>={tail:'c',suit:'c',overall:'c',wetsuit:'c',puffer:'c',jacket:'d',vest:'d',hoodie:'d',tee:'d',knit:'d',cardigan:'d'}
export function seasonBoot(p:T.Group,o:SeasonOutfit){
 const {color,trim,accent,season,grade}=o,sole=deeper(color,.35)
 tailored(p,'brim',color,0,.187,.011,.317,.108,.346)
 tailored(p,'brim',trim,0,.223,.016,.322,.043,.351)
 tailored(p,'brim',sole,0,.045,.053,.329,.035,.457)
 const leg=trousers[o.coat.split(' ')[0]!]
 if(leg)sew(p,leg==='c'?deeper(color,.1):deeper(trim,.42),{deep:1,rows:[[.2,.15],[.22,.168],[.34,.172],[.42,.15]]})
 if(season===3)around(9,(a,i)=>bead(p,i%2?trim:paler(trim,.4),.14*sin(a),.225,.15*cos(a)+.012,.046))
 else if(season===0)motif(group(p,0,.17,.2),'flower',accent,.055)
 else if(season===1)motif(group(p,0,.17,.2),'shell',accent,.05)
 else motif(group(p,0,.17,.2),'maple',accent,.055)
 if(grade>2)around(10,a=>bead(p,thread.gold,.165*sin(a),.19,.18*cos(a)+.012,.014))
}
