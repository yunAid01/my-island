import * as T from 'three'
import {group,shape} from '../pets/toys.ts'

// Small sewn-on pictures for the season wardrobe. Every motif is about two
// units across, lies in the xy plane and faces +z.
const {sin,cos,PI,abs,max,sqrt}=Math
const tau=2*PI
export const thread={cream:0xfff4dc,ink:0x33303f,gold:0xf0bd45,leaf:0x5a9b50,bark:0x6b4530,red:0xd9453f,white:0xffffff}
const once=<G extends T.BufferGeometry>(make:()=>G)=>{let g:G|undefined;return ()=>g??=make()}
export const ball=once(()=>new T.SphereGeometry(1,8,6))
// Tiny repeated prints use a lighter cut of the same petal.
let tiny=false,small=false,scale=1
// Pets are half our size and come in fives, so their prints are cut lighter.
export function petSized<R>(sew:()=>R){small=true;try{return sew()}finally{small=false}}
const seed=once(()=>new T.SphereGeometry(1,6,5))
function bent(edit:(p:T.Vector3)=>void,w=8,h=6){
 const g=new T.SphereGeometry(1,w,h),p=g.attributes.position as T.BufferAttribute,v=new T.Vector3()
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);edit(v);p.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals()
 return g
}
// A petal is narrow where it is stitched down, full and gently cupped above.
const curl=(v:T.Vector3)=>{const t=(v.y+1)/2;v.x*=.36+.7*t;v.z=v.z*(.5+.5*t)+.3*t*t;v.y=t}
const petalFull=once(()=>bent(curl,10,8)),petalTiny=once(()=>bent(curl,5,4))
export const petal=()=>tiny?petalTiny():petalFull()
const fold=(v:T.Vector3)=>{const k=sqrt(max(0,1-v.y*v.y));v.x*=.35+.65*k;v.z=v.z*.5+.34*abs(v.x);v.y=(v.y+1)/2}
const leafFull=once(()=>bent(fold)),leafTiny=once(()=>bent(fold,4,4))
export const leafBlade=()=>tiny?leafTiny():leafFull()
const drop=once(()=>bent(v=>{const t=(1-v.y)/2,k=.12+.95*t;v.x*=k;v.z*=k}))
function cut(points:readonly (readonly [number,number])[],round=2,depth=.22,bevel=.1){
 const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x*(1-bevel),y*(1-bevel))))
 return new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel*.8,bevelSegments:round})
}
const ringOf=(n:number,r:(a:number,i:number)=>number,from=0)=>Array.from({length:n},(_,i):[number,number]=>{const a=from+i/n*tau,k=r(a,i);return [k*sin(a),k*cos(a)]})
const mirrored=(half:readonly (readonly [number,number])[]):[number,number][]=>[...half.map(([x,y]):[number,number]=>[x,y]),...half.slice().reverse().filter(([x])=>x>.001).map(([x,y]):[number,number]=>[-x,y])]
const outlines={
 star:()=>ringOf(10,(_,i)=>i%2?.48:1),
 spark:()=>ringOf(8,(_,i)=>i%2?.3:1),
 rays:()=>ringOf(24,(_,i)=>i%2?.66:1),
 heart:()=>mirrored([[0,.5],[.24,.86],[.6,.9],[.9,.62],[.92,.2],[.6,-.32],[0,-.92]]),
 maple:()=>mirrored([[0,1],[.2,.55],[.42,.66],[.38,.3],[.96,.44],[.78,.12],[.9,-.05],[.42,-.32],[.5,-.52],[.07,-.46],[.06,-.96]]),
 ginkgo:()=>mirrored([[0,.42],[.12,.74],[.5,.86],[.86,.62],[1,.26],[.5,-.06],[.1,-.42],[.06,-1]]),
 shell:()=>mirrored([[0,.96],[.2,.86],[.38,.94],[.54,.74],[.76,.72],[.8,.46],[.98,.3],[.84,.02],[.3,-.66],[.36,-.9]]),
 cloud:()=>mirrored([[0,.62],[.26,.56],[.4,.3],[.66,.36],[.86,.16],[.98,-.14],[.8,-.4]]),
 bat:()=>mirrored([[0,.3],[.12,.52],[.22,.2],[.56,.5],[1,.28],[.78,-.12],[.55,-.02],[.36,-.3],[.2,-.12],[0,-.46]]),
 moon:()=>{const n=14,out:[number,number][]=[];for(let i=0;i<=n;i++){const a=.9+i/n*(tau-1.8);out.push([cos(a),sin(a)])}for(let i=n-1;i>0;i--){const a=1.35+i/n*(tau-2.7);out.push([.45+.8*cos(a),.8*sin(a)])}return out},
 lapel:()=>[[-.1,1],[.55,.35],[.95,.5],[.8,.05],[0,-1],[-.5,.2]] as [number,number][],
 kite:()=>[[0,1],[.72,.1],[0,-1],[-.72,.1]] as [number,number][],
 diamond:()=>[[0,1],[.62,0],[0,-1],[-.62,0]] as [number,number][],
 triangle:()=>[[0,.86],[.92,-.76],[-.92,-.76]] as [number,number][],
 hex:()=>ringOf(6,()=>1),
 square:()=>[[-.86,-.62],[-.86,.62],[.86,.62],[.86,-.62]] as [number,number][],
 wave:()=>[[-1,-.6],[-.9,.1],[-.5,.66],[.12,.7],[.46,.3],[.3,-.02],[.02,.1],[.1,-.3],[.5,-.46],[1,-.6]] as [number,number][],
}
export type Outline=keyof typeof outlines
const stamps=new Map<string,T.BufferGeometry>()
export function stampForm(name:Outline){
 const key=small?name+' small':name;let g=stamps.get(key)
 if(!g)stamps.set(key,g=cut(outlines[name](),small?1:2))
 return g
}
export const petalForm=()=>petalFull()
export function stamp(p:T.Object3D,name:Outline,c:number,x:number,y:number,z:number,s:number,h=s,d=s){
 return shape(p,stampForm(name),c,x,y,z,s,h,d)
}
const tint=new T.Color(),other=new T.Color()
export const mix=(a:number,b:number,k:number)=>tint.set(a).lerp(other.set(b),k).getHex()
export const paler=(c:number,k=.35)=>mix(c,0xffffff,k)
export const deeper=(c:number,k=.28)=>mix(c,0x3a2030,k)
export function bead(p:T.Object3D,c:number,x:number,y:number,z:number,r:number,h=r,d=r){return shape(p,small&&r*scale<.08?seed():ball(),c,x,y,z,r,h,d)}
export function cord(p:T.Object3D,c:number,r:number,path:readonly (readonly [number,number,number])[],sides=5){
 const line=new T.CatmullRomCurve3(path.map(u=>new T.Vector3(...u)))
 return shape(p,new T.TubeGeometry(line,path.length*3,r,sides),c,0,0,0)
}
function whorl(p:T.Object3D,n:number,c:number,len:number,wide:number,from=0,lean=.3,z=0){
 for(let i=0;i<n;i++){
  const arm=group(p,0,0,z);arm.rotation.z=from+i/n*tau
  shape(arm,petal(),c,0,.1*len,0,wide,len*.9,.16).rotation.x=lean
 }
}
const blade=(p:T.Object3D,c:number,x:number,y:number,w:number,h:number,turn:number,z=0)=>{const m=shape(p,leafBlade(),c,x,y,z,w,h,.2);m.rotation.z=turn;return m}

type Draw=(p:T.Group,c:number)=>void
const draw:Record<string,Draw>={
 dot:(p,c)=>{bead(p,c,0,0,0,.8,.8,.34)},
 leaf:(p,c)=>{blade(p,c,0,-1,.58,2,0);cord(p,paler(c,.45),.045,[[0,-.9,.16],[0,0,.24],[0,.8,.14]])},
 leaves:(p,c)=>{for(const s of [-1,0,1])blade(p,s?c:paler(c,.2),0,-.8,.42,s?1.5:1.8,-s*.85,s?0:.12)},
 flower:(p,c)=>{whorl(p,5,c,1,.44);bead(p,thread.gold,0,0,.18,.3,.3,.2)},
 plum:(p,c)=>{for(let i=0;i<5;i++)bead(p,c,.52*sin(i*tau/5),.52*cos(i*tau/5),0,.46,.46,.2);for(let i=0;i<5;i++)bead(p,thread.gold,.26*sin(i*tau/5+.6),.26*cos(i*tau/5+.6),.26,.08);bead(p,thread.gold,0,0,.2,.16)},
 rose:(p,c)=>{whorl(p,6,deeper(c,.16),1,.56,0,.35);whorl(p,5,c,.72,.48,.3,.65,.16);whorl(p,3,paler(c,.25),.44,.36,.1,1,.3)},
 peony:(p,c)=>{whorl(p,9,c,1,.44,0,.3);whorl(p,8,paler(c,.22),.78,.38,.2,.6,.14);whorl(p,6,paler(c,.42),.5,.3,0,.9,.28);bead(p,thread.gold,0,0,.42,.17)},
 mum:(p,c)=>{whorl(p,14,c,1,.2,0,.25);whorl(p,12,paler(c,.2),.74,.17,.13,.55,.12);whorl(p,8,paler(c,.4),.46,.15,0,.9,.24);bead(p,thread.gold,0,0,.36,.13)},
 sunflower:(p,c)=>{whorl(p,13,c,1,.26);bead(p,thread.bark,0,0,.16,.46,.46,.2);for(let i=0;i<7;i++)bead(p,thread.gold,.3*sin(i*tau/7),.3*cos(i*tau/7),.34,.05)},
 lotus:(p,c)=>{for(const [n,s,z,k] of [[5,1,0,0],[4,.8,.14,.28],[3,.55,.26,.5]] as const)for(let i=0;i<n;i++){const arm=group(p,0,-.6,z);arm.rotation.z=(i-(n-1)/2)*.52;shape(arm,leafBlade(),paler(c,k),0,0,0,.36*s,1.45*s,.22)}},
 tulip:(p,c)=>{for(const s of [-1,1])shape(p,leafBlade(),deeper(c,.12),s*.3,-.75,0,.44,1.7,.3).rotation.z=-s*.2;shape(p,leafBlade(),paler(c,.18),0,-.75,.16,.5,1.5,.3);blade(p,thread.leaf,0,-1.1,.24,.9,1.3);blade(p,thread.leaf,0,-1.1,.24,.9,-1.3)},
 clover:(p,c)=>{for(let i=0;i<4;i++){const arm=group(p);arm.rotation.z=PI/4+i*PI/2;stamp(arm,'heart',i%2?c:paler(c,.12),0,.52,0,.46)}cord(p,deeper(c,.2),.07,[[0,0,0],[.1,-.6,.04],[.3,-1,0]])},
 heart:(p,c)=>{stamp(p,'heart',c,0,0,0,1);bead(p,paler(c,.65),-.42,.4,.34,.17,.12,.06)},
 star:(p,c)=>{stamp(p,'star',c,0,0,0,1)},
 spark:(p,c)=>{stamp(p,'spark',c,0,0,0,1)},
 moon:(p,c)=>{stamp(p,'moon',c,0,0,0,1)},
 sun:(p,c)=>{stamp(p,'rays',c,0,0,0,1);bead(p,paler(c,.35),0,0,.2,.56,.56,.26)},
 snow:(p,c)=>{for(let i=0;i<3;i++){const arm=group(p);arm.rotation.z=i*PI/3;stamp(arm,'diamond',c,0,0,i*.01,.16,1,.4);for(const e of [-1,1])for(const s of [-1,1]){const twig=group(arm,0,e*.52,0);twig.rotation.z=(e>0?0:PI)+s*.9;stamp(twig,'diamond',c,0,.2,0,.1,.3,.34)}}stamp(p,'hex',c,0,0,.03,.26,.26,.4)},
 burst:(p,c)=>{for(let i=0;i<10;i++){const a=i*tau/10,arm=group(p);arm.rotation.z=a;shape(arm,leafBlade(),i%2?c:thread.gold,0,.28,0,.1,.6,.14);bead(arm,i%2?thread.gold:c,0,.98,.02,.1)}bead(p,paler(c,.6),0,0,.05,.16)},
 maple:(p,c)=>{stamp(p,'maple',c,0,0,0,1);for(const a of [-.95,0,.95])cord(p,paler(c,.3),.035,[[0,-.4,.36],[.3*sin(a),-.1+.25*cos(a),.36],[.66*sin(a),-.25+.85*cos(a),.33]])},
 ginkgo:(p,c)=>{stamp(p,'ginkgo',c,0,0,0,1);for(const a of [-.8,-.4,0,.4,.8])cord(p,paler(c,.45),.026,[[0,-.4,.34],[.4*sin(a),0,.36],[.92*sin(a),-.2+.8*cos(a),.33]],4)},
 shell:(p,c)=>{stamp(p,'shell',c,0,0,0,1);for(const a of [-.75,-.38,0,.38,.75])cord(p,paler(c,.5),.045,[[.1*sin(a),-.6,.32],[.6*sin(a),-.7+.85*cos(a),.4],[.98*sin(a),-.7+1.42*cos(a),.33]],4)},
 cloud:(p,c)=>{stamp(p,'cloud',c,0,0,0,1);for(const s of [-1,1])cord(p,deeper(c,.16),.05,[[s*.1,-.1,.33],[s*.42,-.16,.35],[s*.5,.08,.35],[s*.3,.1,.34]],4)},
 bat:(p,c)=>{stamp(p,'bat',c,0,0,0,1);for(const s of [-1,1])bead(p,thread.gold,s*.09,.16,.36,.05)},
 wave:(p,c)=>{stamp(p,'wave',c,0,0,0,1);cord(p,paler(c,.6),.06,[[-.82,-.1,.33],[-.4,.46,.35],[.1,.48,.35],[.28,.2,.33]],4)},
 kite:(p,c)=>{stamp(p,'square',thread.cream,0,0,0,.86,1.3);stamp(p,'square',c,0,.44,.06,.86,.42);stamp(p,'square',mix(c,0x3c78b8,.8),0,-.5,.06,.86,.36);bead(p,thread.white,0,0,.24,.3,.3,.12);for(const s of [-1,1])cord(p,c,.05,[[s*.5,-.8,.1],[s*.62,-1.2,.06],[s*.44,-1.5,.1]],4)},
 diamond:(p,c)=>{stamp(p,'diamond',c,0,0,0,1)},
 triangle:(p,c)=>{stamp(p,'triangle',c,0,0,0,1);stamp(p,'triangle',paler(c,.55),0,-.12,.14,.44)},
 hex:(p,c)=>{for(const [x,y] of [[0,.56],[-.48,-.28],[.48,-.28]] as const){stamp(p,'hex',c,x,y,0,.5);stamp(p,'hex',paler(c,.45),x,y,.12,.28)}},
 gem:(p,c)=>{stamp(p,'hex',thread.gold,0,0,0,1);stamp(p,'hex',c,0,0,.2,.74);stamp(p,'hex',paler(c,.5),0,.08,.4,.38)},
 drop:(p,c)=>{shape(p,drop(),c,0,0,0,.62,1,.36);bead(p,paler(c,.6),-.2,-.3,.3,.13,.18,.07)},
 feather:(p,c)=>{const v=shape(p,leafBlade(),c,0,-1,0,.42,2.1,.2);v.rotation.z=-.12;for(let i=0;i<3;i++)blade(p,i%2?paler(c,.3):deeper(c,.12),0,-.5+i*.42,.18,.62,-.75+.05*i,.08);cord(p,paler(c,.6),.04,[[-.1,-1.25,.1],[0,0,.24],[.2,.95,.14]])},
 butterfly:(p,c)=>{for(const s of [-1,1]){const w=group(p);w.rotation.y=-s*.35;shape(w,petal(),c,0,.05,0,.5,1.05,.12).rotation.z=-s*1.02;shape(w,petal(),paler(c,.4),0,0,.02,.4,.78,.12).rotation.z=-s*2.15;bead(w,thread.cream,s*.62,.42,.16,.13,.13,.05);cord(p,thread.ink,.03,[[s*.04,.4,.1],[s*.16,.72,.16],[s*.34,.86,.14]],4)}bead(p,thread.ink,0,.02,.08,.1,.5,.12)},
 fish:(p,c)=>{shape(p,leafBlade(),c,-.95,0,0,.5,1.5,.36).rotation.z=-PI/2;for(const s of [-1,1])shape(p,petal(),paler(c,.3),.35,0,0,.26,.72,.12).rotation.z=-PI/2+s*.62;bead(p,thread.ink,-.62,.1,.22,.09);cord(p,paler(c,.6),.04,[[-.3,.3,.2],[-.2,0,.28],[-.3,-.3,.2]],4)},
 // The big chenille D of a varsity jacket, cream felt under coloured yarn.
 dee:(p,c)=>{const d=[[-.5,-.8,.1],[-.5,.8,.1],[.05,.8,.1],[.6,.42,.1],[.6,-.42,.1],[.05,-.8,.1],[-.5,-.8,.1]] as const;for(const [r,k,z] of [[.3,.42,0],[.19,0,.14]] as const)for(let i=0;i<6;i++){const a=d[i]!,b=d[i+1]!;cord(p,k?deeper(c,k):c,r,[[a[0],a[1],z],[(a[0]+b[0])/2,(a[1]+b[1])/2,z],[b[0],b[1],z]],7);bead(p,k?deeper(c,k):c,a[0],a[1],z,r)}},
 letter:(p,c)=>{stamp(p,'square',c,0,0,0,1);cord(p,deeper(c,.35),.06,[[-.8,.5,.34],[0,-.12,.36],[.8,.5,.34]],4);stamp(p,'heart',thread.red,0,-.1,.18,.24)},
 anchor:(p,c)=>{cord(p,c,.12,[[0,.5,.1],[0,-.2,.12],[0,-.85,.1]]);cord(p,c,.12,[[-.78,-.2,.1],[-.5,-.72,.12],[0,-.9,.12],[.5,-.72,.12],[.78,-.2,.1]]);cord(p,c,.1,[[-.42,.3,.12],[0,.3,.14],[.42,.3,.12]]);shape(p,new T.TorusGeometry(.2,.08,6,12),c,0,.74,.1)},
 lemon:(p,c)=>{bead(p,c,0,0,0,.95,.95,.2);bead(p,thread.cream,0,0,.08,.8,.8,.17);for(let i=0;i<8;i++){const arm=group(p,0,0,.18);arm.rotation.z=i*tau/8;shape(arm,petal(),0xffdc4a,0,.12,0,.24,.56,.1)}},
 orange:(p)=>{draw.lemon!(p,0xff9330)},
 popsicle:(p,c)=>{bead(p,c,0,.25,0,.52,.8,.28);shape(p,ball(),paler(c,.5),0,.62,.03,.5,.42,.28);bead(p,0xd9b27a,0,-.75,0,.13,.42,.1)},
 skull:(p,c)=>{bead(p,c,0,.14,0,.62,.56,.3);stamp(p,'square',c,0,-.4,0,.36,.34,.8);for(const s of [-1,1]){bead(p,thread.ink,s*.24,.08,.26,.16,.17,.08);const b=group(p,0,-.35,-.05);b.rotation.z=s*1.05;bead(b,c,0,0,0,.1,.98,.1)}},
 scarab:(p,c)=>{bead(p,c,0,-.1,0,.5,.68,.34);bead(p,deeper(c,.2),0,.62,0,.3,.22,.24);cord(p,thread.gold,.05,[[0,.5,.22],[0,-.1,.36],[0,-.74,.16]]);for(const s of [-1,1]){shape(p,petal(),thread.gold,s*.3,.05,0,.32,.95,.14).rotation.z=-s*1.15;shape(p,petal(),paler(c,.35),s*.3,-.2,-.03,.26,.8,.14).rotation.z=-s*1.5}},
 note:(p,c)=>{for(const s of [-1,1]){bead(p,c,s*.42-.12,-.6,0,.27,.2,.16);stamp(p,'square',c,s*.42+.1,0,0,.06,.95)}stamp(p,'square',c,.1,.62,0,.54,.24)},
 macaron:(p,c)=>{for(const s of [-1,1])bead(p,c,0,s*.34,0,.92,.42,.8);bead(p,thread.cream,0,0,0,.84,.2,.72)},
 peach:(p,c)=>{bead(p,c,-.2,0,0,.62,.74,.34);bead(p,paler(c,.12),.26,0,.03,.58,.72,.32);blade(p,thread.leaf,0,.5,.24,.8,-1)},
 apple:(p,c)=>{for(const s of [-1,1])bead(p,c,s*.26,0,0,.56,.7,.4);cord(p,thread.bark,.07,[[0,.5,0],[.04,.8,.02],[.14,1,0]]);blade(p,thread.leaf,.05,.7,.2,.65,-1);bead(p,paler(c,.6),-.42,.3,.32,.13,.18,.06)},
 persimmon:(p,c)=>{bead(p,c,0,-.1,0,.86,.68,.4);for(let i=0;i<4;i++){const arm=group(p,0,.45,.12);arm.rotation.z=PI/4+i*PI/2;shape(arm,leafBlade(),thread.leaf,0,0,0,.2,.5,.12)}},
 chestnut:(p,c)=>{stamp(p,'heart',c,0,0,0,.94).rotation.z=PI;bead(p,thread.cream,0,-.56,.12,.5,.24,.24);bead(p,paler(c,.55),-.28,.22,.36,.12,.2,.05)},
 book:(p,c)=>{for(const s of [-1,1]){const w=group(p);w.rotation.y=s*.3;stamp(w,'square',c,s*.5,0,0,.56,1.1);stamp(w,'square',thread.cream,s*.48,.02,.14,.48,.98);for(let i=0;i<3;i++)bead(w,0xb9a88c,s*.48,.32-i*.28,.36,.28,.035,.02)}},
 bread:(p,c)=>{bead(p,c,0,0,0,.9,.72,.4);bead(p,deeper(c,.35),0,.1,.34,.2,.17,.1);for(let i=0;i<6;i++)bead(p,thread.cream,.42*sin(i*2.4),.1+.3*cos(i*2.4),.34,.05)},
 mug:(p,c)=>{stamp(p,'square',c,-.1,-.15,0,.76,1);shape(p,new T.TorusGeometry(.3,.09,6,12),c,.66,-.12,.1);for(const [x,y] of [[-.42,.52],[0,.6],[.26,.5]] as const)bead(p,thread.white,x,y,.12,.2)},
 candy:(p,c)=>{bead(p,thread.white,0,0,0,.66,.66,.26);for(let i=0;i<5;i++){const arm=group(p,0,0,.13);arm.rotation.z=i*tau/5;shape(arm,petal(),c,.06,.05,0,.2,.56,.14)}for(const s of [-1,1])stamp(p,'triangle',paler(c,.3),s*.85,0,0,.32).rotation.z=s*PI/2},
 gumdrop:(p,c)=>{for(const [x,k] of [[-.62,0],[0,.35],[.62,.6]] as const){bead(p,mix(c,0x5aa568,k*1.6),x,0,0,.27,.34,.26)}},
 owl:(p,c)=>{for(const s of [-1,1]){bead(p,c,s*.4,.18,.1,.46,.46,.2);bead(p,thread.ink,s*.36,.18,.28,.2,.2,.08);bead(p,thread.white,s*.3,.26,.35,.06);stamp(p,'triangle',c,s*.62,.74,0,.24,.3,.5)}stamp(p,'triangle',thread.gold,0,-.2,.24,.2,-.3,.6)},
}
export const motifs=Object.keys(draw)
export function motif(parent:T.Object3D,kind:string,c:number,size:number){
 const g=group(parent)
 g.scale.setScalar(size)
 scale=size;tiny=size<(small?.2:.1)
 draw[kind]!(g,c)
 tiny=false;scale=1
 return g
}
