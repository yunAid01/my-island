// Clay and the few shapes the menu figures share.
import * as T from 'three'
import {ball,block,both,curl,limb,melt,sculpt,type Field,type Paint,type Piece} from '../../src/render/soft-form.ts'

export const red=0xf0745a,cream=0xfff1d3,leaf=0x4fae84,deep=0x2f8069,sun=0xffc64f,sky=0x7fcbdf,sea=0x4a9fc4,wood=0xb97a4c,bark=0x8a5638,tan=0xf0bd84,ink=0x4d3a36,pink=0xf6a3a0,white=0xfffdf6
const clay=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
type P=readonly [number,number]
export const p=(form:Field,paint:Paint,cell=.04):Piece=>({form,paint,cell})
export function figure(pieces:Piece[],turn=-.4,tip=.24){
 const mesh=new T.Mesh(sculpt(pieces),clay),stand=new T.Group()
 mesh.rotation.y=turn;stand.rotation.x=tip;stand.add(mesh)
 return stand
}
// A flat outline given some thickness, with every edge rounded.
export function plate(points:readonly P[],z:number,depth:number,round=.06):Field{
 return (x,y,pz)=>{
  let d=Infinity,inside=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const [ax,ay]=points[i]!,[bx,by]=points[j]!,ex=bx-ax,ey=by-ay
   const t=Math.min(1,Math.max(0,((x-ax)*ex+(y-ay)*ey)/(ex*ex+ey*ey)))
   d=Math.min(d,Math.hypot(x-ax-ex*t,y-ay-ey*t))
   if(ay>y!==by>y&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside
  }
  const a=(inside?-d:d)+round,b=Math.abs(pz-z)-depth+round
  return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(0,Math.max(a,b))-round
 }
}
export const flat=(x:number,y:number,z:number,r:number,h:number,round=.05):Field=>(px,py,pz)=>{
 const a=Math.hypot(px-x,pz-z)-r+round,b=Math.abs(py-y)-h+round
 return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(0,Math.max(a,b))-round
}
// The same disc standing up, facing the viewer.
export const dial=(x:number,y:number,z:number,r:number,h:number,round=.05):Field=>{const f=flat(x,z,-y,r,h,round);return (a,b,c)=>f(a,c,-b)}
export const heart=(x:number,y:number,z:number,s:number,d=.5):Field=>{
 const f=melt(.25,both(limb([[.36,.3,0],[0,-.42,0]],[.4,.16])))
 return (a,b,c)=>{const q=f((a-x)/s,(b-y)/s,0)*s,e=Math.abs(c-z)/(d*s);return Math.hypot(Math.max(q+.16*s,0),e*.16*s)-.16*s}
}
export const star=(x:number,y:number,r:number,inner=.52)=>Array.from({length:10},(_,i):P=>{const a=i*Math.PI/5,k=i%2?r*inner:r;return [x+Math.sin(a)*k,y+Math.cos(a)*k]})
// A soft blush from one colour into the next.
export const blush=(a:number,b:number,at:(x:number,y:number)=>number):Paint=>(x,y)=>{const t=Math.min(1,Math.max(0,at(x,y)));return new T.Color(a).lerp(new T.Color(b),t*t*(3-2*t)).getHex()}
export const stripes=(a:number,b:number,n:number):Paint=>x=>Math.floor((x+4)*n)%2?a:b

export const house=(tint=red):Piece[]=>[
 p(melt(.02,block(0,-.35,0,.78,.62,.66,.08),plate([[-.78,.2],[0,.92],[.78,.2]],0,.64,.05)),cream),
 p(limb([[-1.02,.12,.0],[0,1.05,.0],[1.02,.12,.0]],[.001,.001,.001]),tint,.2),
 p((x,y,z)=>{const q=Math.abs(x),n=(q*.66+(y-1.02)*.75),e=Math.abs(z)-.8,t=q-1.08;return Math.max(Math.abs(n)-.12,e,t,-(y+.0))*.9-.03},(x,y)=>y<.26?0xd9604a===tint?red:tint:tint),
 p(block(.52,.98,-.2,.13,.34,.13,.04),wood),
 p(plate([[-.26,-.98],[-.26,-.35],[-.16,-.16],[.16,-.16],[.26,-.35],[.26,-.98]],.67,.07,.04),deep),
 p(ball(.14,-.58,.77,.05),sun,.02),
 p(heart(0,.42,.69,.2),red,.025),
 p(flat(0,-1.03,0,1.15,.1,.08),0x9ccf7a)
]
export const note=(x:number,y:number,z:number,c:number):Piece[]=>[
 p(ball(x-.42,y-.6,z,.32,.24,.2,.35),c),p(ball(x+.42,y-.42,z,.32,.24,.2,.35),c),
 p(limb([[x-.15,y-.55,z],[x-.15,y+.6,z],[x+.69,y+.78,z],[x+.69,y-.36,z]],[.075,.1,.1,.075]),c)
]
export const steam=(x:number,z=0):Piece=>p(curl([[x,.55,z],[x+.1,.75,z],[x-.06,.95,z],[x+.06,1.18,z]],[.02,.06,.06,.01]),white,.03)
export const cat=(x:number,y:number,z:number,s:number,c:number,ear:number):Piece[]=>[
 p(melt(.12*s,ball(x,y,z,.78*s,.66*s,.55*s),limb([[x-.42*s,y+.35*s,z],[x-.6*s,y+.84*s,z]],[.26*s,.06*s]),limb([[x+.42*s,y+.35*s,z],[x+.6*s,y+.84*s,z]],[.26*s,.06*s])),
  (a,b,q)=>b>y+.45*s&&Math.abs(Math.abs(a-x)-.5*s)<.13*s&&q>z+.06*s?pink:b<y-.02*s&&Math.abs(a-x)<.36*s&&q>z+.3*s?white:c,.03),
 ...[-1,1].flatMap(k=>[p(ball(x+k*.29*s,y+.05*s,z+.5*s,.085*s,.12*s,.06*s),ink,.02),p(ball(x+k*.48*s,y-.17*s,z+.42*s,.13*s,.08*s,.06*s),pink,.02)]),
 p(ball(x,y-.1*s,z+.56*s,.08*s,.055*s,.05*s),ear,.02)
]
export const petal=(n:number,r:number,size:number,z:number,y0=0):Field=>melt(.03,...Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n;return ball(Math.sin(a)*r,y0+Math.cos(a)*r,z,size,size,.13)}))
export const crownLeaf=(a:number,len:number,y:number):Field=>curl([[0,y,0],[Math.cos(a)*len*.5,y+.22,Math.sin(a)*len*.5],[Math.cos(a)*len,y-.22,Math.sin(a)*len]],[.09,.17,.03])
