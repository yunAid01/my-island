import * as T from 'three'
import {sculptor} from './sculpt.ts'

const {sin,cos,PI,max}=Math
const cache=new Map<boolean,T.BufferGeometry>()
// A leaning ringed trunk, arched fronds cut into drooping leaflets, and the
// nuts tucked against the stem where the fronds begin.
export function palmTree(nuts:boolean){
 const known=cache.get(nuts)
 if(known)return known
 const s=sculptor(503),spine=(t:number)=>[-1.35*t*t,6.5*t-.3,.3*sin(t*PI)] as const
 const light=new T.Color(0xc99b68),dark=new T.Color(0x8a5a3a)
 // Each old leaf scar is a lip: wide below, tucked in above.
 const rings=Array.from({length:27},(_,i)=>{const t=i/26,[x,y,z]=spine(t);return [x,y,z,.3+.1*(1-t)+(i%2?.045:0)+.24*max(0,1-t*9)] as const})
 s.limb(rings,10,(t,a)=>[Math.round(t*26)%2?light:dark,.84+.12*sin(a*2+t*4)])
 const [tx,ty,tz]=spine(1),low=new T.Color(0x1f7a4c),high=new T.Color(0x9bcf4a),c=new T.Color()
 s.limb([[tx,ty-.25,tz,.3],[tx,ty+.1,tz,.34],[tx,ty+.5,tz,.1]],8,()=>[high,.6],1)
 const o=new T.Vector3(),out=new T.Vector3(),along=new T.Vector3()
 for(let j=0;j<12;j++){
  const upper=j%3===0,a=j*2.39996,dx=sin(a),dz=cos(a),len=upper?2.7:3.5,lift=upper?2.7:1.55
  const point=(u:number)=>[tx+dx*len*u,ty+.2+lift*u-(upper?3.1:3.3)*u*u,tz+dz*len*u] as const
  s.limb([0,.35,.7,1].map(u=>[...point(u),.055*(1-u)+.012] as const),4,()=>[high,.72],2)
  for(let k=1;k<11;k++){
   const u=k/10.5,slope=lift-(upper?6.2:6.6)*u,size=.35+1.05*sin(PI*Math.min(1,u*.86+.12))
   for(const side of [-1,1]){
    o.set(...point(u))
    along.set(dx*.62+dz*side,slope*.2-.42-.3*u,dz*.62-dx*side).normalize()
    out.set(-dx*slope*.22,1,-dz*slope*.22).addScaledVector(along,.42).normalize()
    c.lerpColors(low,high,.2+.5*u+(upper?.25:0)+.12*s.roll())
    s.blade(o,out,along,size,.34,c,.92+.16*s.roll(),{lift:.07,point:.3})
   }
  }
  o.set(...point(.93));along.set(dx,(lift-(upper?6.2:6.6))/len,dz).normalize();out.set(-dx*along.y,1,-dz*along.y).normalize()
  s.blade(o,out,along,.7,.36,c,1,{lift:.06,point:.3})
 }
 if(nuts){
  const husk=new T.Color(0x8a4f22),shine=new T.Color(0xd08a45),tint=new T.Color()
  for(let i=0;i<5;i++){
   const a=i*2*PI/5+.3,x=tx+.46*sin(a),z=tz+.46*cos(a),y=ty-.16-.1*(i%2)
   s.limb([[-.3,.1],[-.2,.24],[0,.32],[.2,.25],[.31,.08]].map(([h,r])=>[x,y+h!,z,r!] as const),9,(t,w)=>[tint.lerpColors(husk,shine,t*.7+.2*max(0,sin(w))),1],3)
  }
 }
 const g=s.bake(nuts?'wood-palm':'wood-palm-picked')
 cache.set(nuts,g)
 return g
}
