import * as T from 'three'
import {bark,sculptor,type Blob,type Foliage,type Sculptor} from './sculpt.ts'

const {sin,cos,PI}=Math
export type Wood='maple'|'birch'|'willow'|'pine'

function trunk(s:Sculptor,height:number,r:number,paint:ReturnType<typeof bark>,lean=.18){
 s.limb([[0,-.55,0,r*1.5],[0,.12,0,r*1.32],[.02,.55,0,r*.98],[lean*.5,height*.45,.04,r*.78],[lean,height*.78,0,r*.66],[lean*.8,height,0,r*.5]],14,paint,0,.42)
}
function branch(s:Sculptor,from:number,a:number,reach:number,to:number,r:number,paint:ReturnType<typeof bark>){
 const x=sin(a),z=cos(a)
 s.limb([[0,from,0,r],[x*reach*.45,from+(to-from)*.4,z*reach*.45,r*.78],[x*reach,to,z*reach,r*.5]],8,paint)
}
const maple=(s:Sculptor)=>{
 const b=bark(0x7d4a35),blobs:Blob[]=[[0,7.15,0,2.75,1.75]]
 trunk(s,5.4,.55,b,.22)
 for(let i=0;i<6;i++){
  const a=i*PI/3+.3,y=4.95+.5*(i%2)+.12*sin(i*5),d=2.65+.25*cos(i*3)
  branch(s,2.5+.25*(i%3),a,d*.8,y-.35,.24,b)
  blobs.push([d*sin(a),y,d*cos(a),1.78+.16*sin(i*2.3),1.2])
 }
 for(let i=0;i<4;i++){const a=i*PI/2+.9;blobs.push([1.75*sin(a),6.65+.2*(i%2),1.75*cos(a),1.7,1.3])}
 s.crown(blobs,{low:0x9e2a1e,mid:0xe05a26,high:0xffb545,leaf:1.02,wide:.86,density:1.25,point:.72,lift:.2} satisfies Foliage)
}
const birch=(s:Sculptor)=>{
 const pale=new T.Color(0xf1e7d6),ink=new T.Color(0x4a3a34)
 const b=(t:number,a:number)=>[sin(t*47+a*1.7)>.78&&cos(a*2+t*13)>-.1?ink:pale,.74+.26*Math.min(1,t*2)+.05*sin(a*4)] as const
 // Enough rings for the short dark dashes to read as birch bark.
 s.limb(Array.from({length:19},(_,i)=>{const t=i/18;return [.1*sin(t*4),-.3+t*7.4-(i===0?.25:0),.08*sin(t*5),.38-.2*t+(i===0?.16:i===1?.06:0)] as const}),12,b,0,.12)
 for(let i=0;i<5;i++)branch(s,3.1+i*.62,i*2.2+.4,1.35-.1*i,4.4+i*.75,.13,(t,a)=>[pale,.8+.08*sin(a*3+t)])
 const blobs:Blob[]=[[0,9.35,0,1.35,1.55],[.1,7.6,0,1.75,1.7]]
 for(let i=0;i<5;i++){const a=i*2*PI/5+.4;blobs.push([1.55*sin(a),5.35+.5*(i%2),1.55*cos(a),1.35,1.35])}
 for(let i=0;i<3;i++){const a=i*2*PI/3+1;blobs.push([1.05*sin(a),7.3+.55*(i%2),1.05*cos(a),1.35,1.4])}
 s.crown(blobs,{low:0x4c8230,mid:0x93b444,high:0xe6c95c,leaf:.86,wide:.8,density:1.2,point:.38})
}
const willow=(s:Sculptor)=>{
 const b=bark(0x80604a)
 trunk(s,5,.55,b,.3)
 for(let i=0;i<5;i++)branch(s,2.7+.2*i,i*2*PI/5+.2,1.9,5.6,.2,b)
 const blobs:Blob[]=[[0,7,0,2.5,1.45]]
 for(let i=0;i<7;i++){const a=i*2*PI/7;blobs.push([2.2*sin(a),6.1+.25*(i%2),2.2*cos(a),1.5,1.15])}
 s.crown(blobs,{low:0x3f7d3a,mid:0x7fae48,high:0xbdd268,leaf:1.02,wide:.6,density:1.15,point:.25})
 // Hanging switches: narrow leaves strung down a curve that starts in the crown.
 const o=new T.Vector3(),out=new T.Vector3(),along=new T.Vector3(),c=new T.Color(),low=new T.Color(0x4c8f3b),high=new T.Color(0xb7d656)
 for(let i=0;i<34;i++){
  const a=i*2*PI/34+.07*sin(i*7),inner=i%3===1,d=inner?2.75:3.45+.15*sin(i*3),drop=3.1+.75*sin(i*2.3)+.5*(i%2),n=6
  out.set(sin(a),.16,cos(a)).normalize()
  for(let k=0;k<n;k++){
   const t=k/n
   o.set(sin(a)*(d+.22*sin(t*3)),6-t*drop,cos(a)*(d+.22*sin(t*3)))
   along.set(sin(a)*.1+.16*sin(i+k*2.4),-1,cos(a)*.1+.16*cos(i+k*2.4)).normalize()
   c.lerpColors(high,low,.25+t*.6)
   s.blade(o,out,along,drop/n*1.75,.46-.22*t,c,.86+.2*s.roll(),{lift:.08,point:.3})
  }
 }
}
// Drooping boughs in overlapping skirts. The tips are lit, the inside is dark.
export function conifer(s:Sculptor,height:number,width:number,tiers:number,low:number,high:number,frost?:number){
 const b=bark(0x7a4b38),foot=height*.24,c=new T.Color(),a0=new T.Color(low),a1=new T.Color(high),snow=new T.Color(frost??high)
 trunk(s,height*.5,width*.075,b,.05)
 const o=new T.Vector3(),out=new T.Vector3(),along=new T.Vector3(),core=new T.Color(low)
 for(let i=0;i<tiers;i++){
  const t=i/tiers,y=foot+(height-foot)*(1-(1-t)**1.12),r=width*.5*(1-t)**.86+.12,next=(height-foot)/tiers*1.55,n=Math.max(7,Math.round(15*(1-t)+3))
  s.limb([[0,y+.05,0,.05],[0,y+.1,0,r*.7],[0,y+next*.5,0,r*.46],[0,Math.min(height,y+next),0,.05]],10,()=>[core,.8+.3*t],1)
  for(let ring=0;ring<2;ring++)for(let j=0;j<n;j++){
   const a=(j+(i+ring)*.5)*2*PI/n+.12*sin(j*5+i),h=y+next*(ring?.58:.9),d=r*(ring?.22:.03),len=r*(ring?1.02:.92)+.2
   const slope=ring?-.72-.25*t:-.95-.3*t
   along.set(sin(a),slope,cos(a)).normalize();out.set(sin(a)*-slope,1,cos(a)*-slope).normalize()
   o.set(sin(a)*d,h,cos(a)*d)
   c.lerpColors(a0,a1,.12+.5*t+(ring?.05:.36)+.14*s.roll())
   if(frost!==undefined&&!ring)c.lerp(snow,.72)
   s.blade(o,out,along,len,2*PI*(d+len*.6)/n*1.5,c,.88+.2*s.roll(),{lift:.1,point:.42})
  }
 }
 // The leader closes the top.
 for(let j=0;j<6;j++){
  const a=j*PI/3;along.set(sin(a)*.5,-1,cos(a)*.5).normalize();out.set(sin(a),.5,cos(a)).normalize()
  o.set(sin(a)*.01,height+.05,cos(a)*.01);c.lerpColors(a0,a1,.95);if(frost!==undefined)c.lerp(snow,.8)
  s.blade(o,out,along,height*.14,width*.1,c,1,{lift:.1,point:.4})
 }
}
const cache=new Map<string,T.BufferGeometry>()
export function woodGeometry(kind:Wood|'fir'){
 const known=cache.get(kind)
 if(known)return known
 const s=sculptor({maple:71,birch:113,willow:209,pine:307,fir:401}[kind])
 if(kind==='pine')conifer(s,10.8,6.6,8,0x1d5a45,0x63a85c)
 else if(kind==='fir')conifer(s,2.95,1.42,6,0x1f6a55,0x55a06c,0xf6fbff)
 else ({maple,birch,willow})[kind](s)
 const g=s.bake('wood-'+kind)
 cache.set(kind,g)
 return g
}
