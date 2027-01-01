import * as T from 'three'
import {railJoiner,hoop,turned,panes,star,cut} from '../../island-rail/parts.ts'
import {chute,slideShape} from '../../../world/build/rides-more.ts'

const white=0xfff6e6,coral=0xee6a55,oak=0xb98352,pale=0xd9a56e,gold=0xf0b94a,mint=0x86c9b5,tau=Math.PI*2
const {top,from,turns,low}=slideShape
// The trough from side to side: out from the middle of the chute, and up.
const trough=[[-.5,.34],[-.43,.36],[-.37,.1],[-.2,0],[.2,0],[.37,.1],[.43,.36],[.5,.34],[.46,.02],[.24,-.1],[-.24,-.1],[-.46,.02]] as const
export function slideModel(){
 const k=railJoiner(1241),root=new T.Group(),glow=panes(),post=.98
 turned(k,0xe6d3b4,0,0,0,[[1.3,-.5],[1.3,.06],[1.24,.12],[0,.12]],28)
 for(let i=0;i<4;i++){const a=from+Math.PI/4+i*tau/4,x=post*Math.sin(a),z=post*Math.cos(a);k.pole(white,x,(top+2.1)/2-.2,z,.08,top+2.5);k.ball(gold,x,.16,z,.14,.08,.14)}
 // A landing round the ladder's way up, open where the chute begins.
 for(let i=0;i<20;i++){const a=i/20*tau;k.box(i%2?pale:0xe2b27c,.84*Math.sin(a),top-.06,.84*Math.cos(a),.27,.09,.42,{ry:a},.05)}
 hoop(k,coral,0,top-.06,0,1.05,.07,{rx:Math.PI/2})
 const gap=.62;for(const y of [.42,.82])k.within(0,top+y,0,{ry:from-Math.PI/2+gap},()=>hoop(k,y>.5?coral:white,0,0,0,post,y>.5?.05:.032,{rx:Math.PI/2,ry:0,rz:0},tau-gap*2))
 // The ladder at the back of the tower, lashed to the landing.
 k.within(-.62*Math.sin(from),0,-.62*Math.cos(from),{ry:from},()=>{for(const s of [-1,1])k.pole(oak,s*.26,top/2+.2,0,.045,top+.4);for(let y=.35;y<top;y+=.33)k.pole(pale,0,y,0,.035,.52,{rz:Math.PI/2})})
 // Striped roof with a star.
 const eave=top+2.25
 for(let i=0;i<12;i++){const g=new T.ConeGeometry(1.5,1.25,3,1,true,i/12*tau,tau/12);k.put(g,i%2?white:coral,0,eave+.6,0,undefined,0);g.dispose();const a=(i+.5)/12*tau;k.within(1.43*Math.sin(a),eave-.08,1.43*Math.cos(a),{ry:a},()=>k.box(i%2?coral:white,0,0,0,.72,.2,.05))}
 turned(k,0xb94b3a,0,eave,0,[[1.44,.0],[0,.02]],24,{rx:0});turned(k,0xd7c3a0,0,eave-.02,0,[[0,0],[1.42,0]],24)
 k.pole(gold,0,eave+1.35,0,.04,.4);k.within(0,eave+1.72,0,{ry:from},()=>{cut(k,gold,star(.27,.5),-.04,.08)})
 // The chute itself, and a post under every quarter turn.
 sweep(k)
 const n=7;for(let i=1;i<=n;i++){const q=chute(i/(n+.35)),h=q.y-.1,x=q.u*1.2,z=q.v*1.2;k.pole(mint,x,h/2-.2,z,.055,h+.4);k.ball(mint,x,h,z,.09)}
 const e=chute(1);k.within(e.u,0,e.v,{ry:e.a+Math.PI/2},()=>{k.box(mint,0,low/2-.2,-.1,.5,low+.2,.12);k.box(0x8fc7d6,0,.03,.62,1,.1,.7)})
 for(let i=0;i<13;i++){const q=chute(i/13+.02),s=1+.5/slideShape.r;glow.add(new T.SphereGeometry(.05,6,5),q.u*s,q.y+.3,q.v*s)}
 root.add(k.bake('isle-work-slide',true));glow.light(root,0xffdf9c,.3,1.7);return root
}
function sweep(k:ReturnType<typeof railJoiner>){
 const n=Math.round(54*turns),m=trough.length,pos:number[]=[],rgb:number[]=[],idx:number[]=[],red=new T.Color(coral),rim=new T.Color(0xffd27a),c=new T.Color()
 for(let i=0;i<=n;i++){
  const q=chute(i/n),s=Math.sin(q.a),z=Math.cos(q.a)
  // Each ring has its own corners, so the edges of the trough stay crisp.
  for(let j=0;j<m;j++)for(const e of [0,1]){const [o,y]=trough[(j+e)%m]!;pos.push(q.u+s*o,q.y+y,q.v+z*o);c.copy(j===0||j===6?rim:red);if(j>7)c.multiplyScalar(.86);rgb.push(c.r,c.g,c.b)}
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m*2+j*2,b=a+m*2;idx.push(a,a+1,b,a+1,b+1,b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();k.paintOwn(g,rgb);g.dispose()
 for(const p of [0,1]){const q=chute(p);k.within(q.u,q.y,q.v,{ry:q.a+Math.PI/2},()=>{for(const s of [-1,1])k.ball(0xffd27a,s*.465,.33,0,.055)})}
}
