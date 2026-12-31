import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {bead,leaf,painter,vec,type Painter} from '../parts/soft-shapes.ts'

// The blossoms every flower piece shares, petal by petal. They are small on the
// screen and come in dozens, so a head stays near fifty triangles.
export const stem=0x4c9a4e,green=0x5fae55
export type Head=(k:Joiner,c:number,x:number,y:number,z:number,s:number)=>void
const {sin,cos,PI}=Math,ink=new T.Color(),up=vec(0,1,0)
// A cupped petal standing on a ring: seen from outside and from within.
function petal(p:Painter,x:number,y:number,z:number,a:number,foot:number,belly:number,rim:number,low:number,high:number,wide:number,c:T.Color,shade=1){
 const at=(w:number,r:number,h:number)=>vec(x+r*cos(a+w),y+h,z+r*sin(a+w)),mid=(low+high)/2
 for(const face of [1,-1]){
  const way=(w:number,rise:number)=>vec(cos(a+w)*face*(face>0?1:.45),face>0?rise:.9,sin(a+w)*face*(face>0?1:.45)),s=shade*(face>0?1:.93)
  const b=p.dot(at(0,foot,low),way(0,-.3),c,s*.72),l=p.dot(at(-wide,belly*.96,mid),way(-wide,.25),c,s*.95),r=p.dot(at(wide,belly*.96,mid),way(wide,.25),c,s*.95)
  const m=p.dot(at(0,belly*1.12,mid),way(0,.2),c,s),t=p.dot(at(-wide*.5,rim,high),way(-wide*.5,.6),c,s*1.1),u=p.dot(at(wide*.5,rim,high),way(wide*.5,.6),c,s*1.1)
  for(const [i,j,q] of [[b,l,m],[b,m,r],[m,l,t],[m,t,u],[m,u,r]] as const)p.face(...(face>0?[i,j,q]:[i,q,j]))
 }
}
export const tulip:Head=(k,c,x,y,z,s)=>{
 const p=painter(k);ink.setHex(c)
 for(let i=0;i<3;i++)petal(p,x,y,z,i*2.094+.5,.012*s,.062*s,.03*s,-.05*s,.155*s,.62,ink,.93)
 for(let i=0;i<3;i++)petal(p,x,y,z,i*2.094+1.55,.014*s,.075*s,.05*s,-.05*s,.14*s,.68,ink,1.03)
 ink.setHex(green)
 for(const e of [-1,1]){const along=vec(e*.38,.92,.1*e).normalize();for(const f of [-1,1])leaf(p,vec(x,y-.33*s,z),vec(e*f*.92,-.38*f,.1).normalize(),along,.3*s,.075*s,ink,f>0?1:.85)}
 p.done();k.pole(stem,x,y-.19*s,z,.012,.3*s)
}
// Petals open from a tight heart outwards, like a camellia seen from above.
export const rose:Head=(k,c,x,y,z,s)=>{
 const p=painter(k),turn=x*7+z*5;ink.setHex(c)
 for(const [n,foot,belly,rim,low,high,w,t] of [[5,.03,.1,.108,-.05,.034,.72,.94],[4,.02,.066,.05,-.03,.072,.86,1.05]] as const)for(let i=0;i<n;i++)petal(p,x,y,z,turn+i*2*PI/n+low*9,foot*s,belly*s,rim*s,low*s,high*s,w,ink,t)
 p.done();bead(k,new T.Color(c).multiplyScalar(.86).getHex(),x,y+.035*s,z,.034*s,.04*s,.034*s,0)
}
export const daisy:Head=(k,c,x,y,z,s)=>{
 const p=painter(k),out=vec(0,0,1);ink.setHex(c)
 const at=(a:number,r:number,h:number)=>vec(x+r*s*cos(a),y+r*s*sin(a),z+h*s)
 for(let i=0;i<8;i++)for(const f of [1,-1]){
  const a=i*PI/4,n=out.clone().multiplyScalar(f),t=(f>0?1.03:.84)*(i%2?.96:1),h=(i%2)*.012
  const b=p.dot(at(a,.02,h),n,ink,t*.8),l=p.dot(at(a-.36,.105,h+.014),n,ink,t),r=p.dot(at(a+.36,.105,h+.014),n,ink,t),q=p.dot(at(a-.17,.15,h+.02),n,ink,t),u=p.dot(at(a+.17,.15,h+.02),n,ink,t)
  p.face(...(f>0?[b,l,r,l,q,u,l,u,r]:[b,r,l,l,u,q,l,r,u]))
 }
 p.done();bead(k,0xffc93c,x,y,z+.016*s,.05*s,.05*s,.028*s,1)
}
// Leaves under a flower, a few wide blades round one point.
export function collar(k:Joiner,x:number,y:number,z:number,r:number,n=5,c=green){
 const p=painter(k);ink.setHex(c)
 for(let i=0;i<n;i++){const a=i*2*PI/n+x*3+z*2,along=vec(cos(a),.12,sin(a)).normalize();leaf(p,vec(x,y,z),up.clone().addScaledVector(along,-along.y).normalize(),along,r,r*.7,ink,.92+.12*(i%2))}
 p.done()
}
// A ball of leaves with flowers sitting all over it.
export function bouquet(k:Joiner,x:number,y:number,z:number,w:number,h:number,d:number,n:number,colours:readonly number[],s:number,head:Head=rose){
 bead(k,0x4f9447,x,y,z,w*.96,h*.96,d*.96,2)
 for(let i=0;i<n;i++){
  const v=1-(i+.5)/n*1.35,a=i*2.4,r=Math.sqrt(Math.max(0,1-v*v)),lean=Math.acos(v)*.85
  // Each one looks away from the middle of the bunch.
  k.within(x+r*cos(a)*w,y+v*h,z+r*sin(a)*d,{ry:-a},()=>k.within(0,0,0,{rz:-lean},()=>{head(k,colours[i%colours.length]!,0,.02*s,0,s);if(i%2)collar(k,0,-.03*s,0,.13*s,3)}))
 }
}
