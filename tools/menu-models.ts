// Little clay figures for the menus. They exist only to be photographed by
// menu-icon-studio.mjs; the game itself carries the finished pictures.
import * as T from 'three'
import {ball,block,both,carveOut,curl,hoop,limb,melt,sculpt,shift,trim,type Field,type Paint,type Piece} from '../src/render/soft-form.ts'

export const red=0xf0745a,cream=0xfff1d3,leaf=0x4fae84,deep=0x2f8069,sun=0xffc64f,sky=0x7fcbdf,sea=0x4a9fc4,wood=0xb97a4c,bark=0x8a5638,tan=0xf0bd84,ink=0x4d3a36,pink=0xf6a3a0,white=0xfffdf6
const clay=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
type P=readonly [number,number]
const p=(form:Field,paint:Paint,cell=.04):Piece=>({form,paint,cell})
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
const flat=(x:number,y:number,z:number,r:number,h:number,round=.05):Field=>(px,py,pz)=>{
 const a=Math.hypot(px-x,pz-z)-r+round,b=Math.abs(py-y)-h+round
 return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(0,Math.max(a,b))-round
}
// The same disc standing up, facing the viewer.
const dial=(x:number,y:number,z:number,r:number,h:number,round=.05):Field=>{const f=flat(x,z,-y,r,h,round);return (a,b,c)=>f(a,c,-b)}
const heart=(x:number,y:number,z:number,s:number,d=.5):Field=>{
 const f=melt(.25,both(limb([[.36,.3,0],[0,-.42,0]],[.4,.16])))
 return (a,b,c)=>{const q=f((a-x)/s,(b-y)/s,0)*s,e=Math.abs(c-z)/(d*s);return Math.hypot(Math.max(q+.16*s,0),e*.16*s)-.16*s}
}
const star=(x:number,y:number,r:number,inner=.52)=>Array.from({length:10},(_,i):P=>{const a=i*Math.PI/5,k=i%2?r*inner:r;return [x+Math.sin(a)*k,y+Math.cos(a)*k]})
// A soft blush from one colour into the next.
const blush=(a:number,b:number,at:(x:number,y:number)=>number):Paint=>(x,y)=>{const t=Math.min(1,Math.max(0,at(x,y)));return new T.Color(a).lerp(new T.Color(b),t*t*(3-2*t)).getHex()}
const stripes=(a:number,b:number,n:number):Paint=>x=>Math.floor((x+4)*n)%2?a:b
const roof=(y:number,w:number,h:number,d:number)=>plate([[-w,y],[0,y+h],[w,y]],0,d,.09)

const house=(tint=red):Piece[]=>[
 p(melt(.02,block(0,-.35,0,.78,.62,.66,.08),plate([[-.78,.2],[0,.92],[.78,.2]],0,.64,.05)),cream),
 p(limb([[-1.02,.12,.0],[0,1.05,.0],[1.02,.12,.0]],[.001,.001,.001]),tint,.2),
 p((x,y,z)=>{const q=Math.abs(x),n=(q*.66+(y-1.02)*.75),e=Math.abs(z)-.8,t=q-1.08;return Math.max(Math.abs(n)-.12,e,t,-(y+.0))*.9-.03},(x,y)=>y<.26?0xd9604a===tint?red:tint:tint),
 p(block(.52,.98,-.2,.13,.34,.13,.04),wood),
 p(plate([[-.26,-.98],[-.26,-.35],[-.16,-.16],[.16,-.16],[.26,-.35],[.26,-.98]],.67,.07,.04),deep),
 p(ball(.14,-.58,.77,.05),sun,.02),
 p(heart(0,.42,.69,.2),red,.025),
 p(flat(0,-1.03,0,1.15,.1,.08),0x9ccf7a)
]
const note=(x:number,y:number,z:number,c:number):Piece[]=>[
 p(ball(x-.42,y-.6,z,.32,.24,.2,.35),c),p(ball(x+.42,y-.42,z,.32,.24,.2,.35),c),
 p(limb([[x-.15,y-.55,z],[x-.15,y+.6,z],[x+.69,y+.78,z],[x+.69,y-.36,z]],[.075,.1,.1,.075]),c)
]
const steam=(x:number,z=0):Piece=>p(curl([[x,.55,z],[x+.1,.75,z],[x-.06,.95,z],[x+.06,1.18,z]],[.02,.06,.06,.01]),white,.03)
const cat=(x:number,y:number,z:number,s:number,c:number,ear:number):Piece[]=>[
 p(melt(.12*s,ball(x,y,z,.78*s,.66*s,.55*s),limb([[x-.42*s,y+.35*s,z],[x-.6*s,y+.84*s,z]],[.26*s,.06*s]),limb([[x+.42*s,y+.35*s,z],[x+.6*s,y+.84*s,z]],[.26*s,.06*s])),
  (a,b,q)=>b>y+.45*s&&Math.abs(Math.abs(a-x)-.5*s)<.13*s&&q>z+.06*s?pink:b<y-.02*s&&Math.abs(a-x)<.36*s&&q>z+.3*s?white:c,.03),
 ...[-1,1].flatMap(k=>[p(ball(x+k*.29*s,y+.05*s,z+.5*s,.085*s,.12*s,.06*s),ink,.02),p(ball(x+k*.48*s,y-.17*s,z+.42*s,.13*s,.08*s,.06*s),pink,.02)]),
 p(ball(x,y-.1*s,z+.56*s,.08*s,.055*s,.05*s),ear,.02)
]
const petal=(n:number,r:number,size:number,z:number,y0=0):Field=>melt(.03,...Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n;return ball(Math.sin(a)*r,y0+Math.cos(a)*r,z,size,size,.13)}))
const crownLeaf=(a:number,len:number,y:number):Field=>curl([[0,y,0],[Math.cos(a)*len*.5,y+.22,Math.sin(a)*len*.5],[Math.cos(a)*len,y-.22,Math.sin(a)*len]],[.09,.17,.03])

export const figures={
 tools:()=>figure([
  p(limb([[-.92,-.98,-.12],[.5,.56,-.12]],[.12,.1]),wood),p(plate([[.28,.98],[.62,1.1],[.98,1.02],[1.08,.4],[.72,.42],[.5,.28],[.16,.62]],-.12,.12,.06),(x,y)=>x+y>1.62?0xe9f3f4:0x8fb8c8,.03),
  p(limb([[.92,-.98,.16],[-.5,.52,.16]],[.12,.1]),tan),p(limb([[-1.0,.36,.16],[-.24,1.06,.16]],[.27,.27]),red),...[[-1.04,.32],[-.2,1.1]].map(([x,y])=>p(ball(x!,y!,.16,.17,.33,.33,.74),sun,.03))
 ],-.2,.05),
 satchel:()=>figure([
  p(limb([[-.3,.75,-.1],[-.24,1.12,-.1],[.24,1.12,-.1],[.3,.75,-.1]],[.085,.085,.085,.085]),tan),
  ...[-1,1].map(k=>p(block(k*.86,-.42,0,.24,.34,.3,.14),0xd9604a)),
  p(block(0,-.12,0,.82,.92,.46,.34),red),
  p(melt(.05,block(0,.4,.08,.88,.44,.5,.34),ball(0,.12,.48,.42,.3,.14)),0xf99572),
  p(block(0,-.52,.46,.54,.3,.2,.13),tan),p(limb([[-.4,-.36,.68],[.4,-.36,.68]],[.03,.03]),wood,.025),
  p(block(0,.02,.62,.13,.17,.07,.05),sun,.025)
 ]),
 fish:()=>figure([
  p(melt(.14,ball(-.18,0,0,.88,.56,.4),limb([[.5,0,0],[.82,0,0]],[.24,.12]),ball(1.08,.3,0,.34,.17,.1,.8),ball(1.08,-.3,0,.34,.17,.1,-.8)),(x,y)=>y<-.14+.08*Math.sin(x*3)&&x<.7?cream:x>.86?sea:sky),
  p(melt(.08,ball(-.1,.56,0,.42,.2,.08,-.12),ball(.12,.46,0,.3,.2,.08)),sea),p(ball(-.08,-.18,.38,.26,.14,.07,-.5),sea),
  p(ball(-.7,.12,.27,.12,.14,.08),ink,.02),p(ball(-.74,.18,.34,.045),white,.015),p(ball(-.52,-.08,.36,.11,.07,.04),pink,.02)
 ],.3,.1),
 wave:()=>figure([
  p(melt(.13,ball(0,-.12,0,.52,.5,.24),limb([[-.36,.1,0],[-.55,.72,0]],[.17,.15]),limb([[-.13,.2,0],[-.2,.98,0]],[.17,.16]),limb([[.12,.2,0],[.17,.97,0]],[.17,.16]),limb([[.34,.1,0],[.52,.7,0]],[.16,.14]),limb([[.3,-.25,.05],[.86,.12,.12]],[.2,.15])),0xffd9ac),
  p(block(0,-.82,0,.46,.26,.32,.14),red),p(block(0,-.6,0,.5,.12,.36,.1),cream)
 ],-.25,.05),
 leave:()=>figure([
  p(carveOut(plate([[-.72,-1.05],[-.72,.62],[-.42,1.05],[.42,1.05],[.72,.62],[.72,-1.05]],0,.16,.07),plate([[-.52,-1.2],[-.52,.55],[-.32,.84],[.32,.84],[.52,.55],[.52,-1.2]],.1,.16,.02)),wood),
  p(plate([[-.5,-1.02],[-.5,.54],[-.3,.82],[.3,.82],[.5,.54],[.5,-1.02]],0,.08,.03),(x)=>Math.abs((x*4+8)%1-.5)>.46?0x256d59:deep,.03),
  p(dial(0,.42,.1,.18,.05),sun,.025),p(ball(-.33,-.18,.16,.08),sun,.02),
  p(plate([[-.1,-.62],[.42,-.62],[.42,-.28],[1.05,-.8],[.42,-1.3],[.42,-.98],[-.1,-.98]],.42,.13,.08),sun),
  p(flat(0,-1.12,.05,.95,.09,.07),tan)
 ],-.3),
 play:()=>figure([
  p(ball(0,0,0,.98),(x,y,z)=>{if(y>.9)return cream;const a=Math.floor((Math.atan2(z,x)/Math.PI+1)*3);return [red,cream,sun,cream,sky,cream][((a%6)+6)%6]!},.03)
 ],.35,.75),
 mapBtn:()=>figure([
  p(trim(melt(.05,ball(0,-.5,0,1.08,.52,.42)),(x,y)=>y+.42,.05),(x,y)=>y>-.56?cream:red),
  p(limb([[-.02,-.5,0],[-.02,1.12,0]],[.06,.05]),wood),
  p(plate([[.08,-.26],[.08,1],[.86,-.22]],0,.05,.04),(x,y)=>y>.1&&y<.36?sun:white,.03),p(plate([[-.13,-.24],[-.13,.82],[-.78,-.2]],0,.05,.04),white,.03),
  p(plate([[0,1.02],[0,1.3],[.34,1.16]],0,.04,.02),red,.03),
  p(melt(.1,ball(-.75,-.84,.25,.55,.13,.5),ball(.2,-.86,.3,.8,.15,.5),ball(.9,-.84,.2,.4,.12,.4)),sky)
 ],-.3,.18),
 openAtlas:()=>figure([
  p(flat(0,-.78,0,1.3,.12,.1),sky),p(ball(0,-.68,0,1.0,.3,.86),0xffdf9c),p(ball(-.18,-.52,-.15,.68,.26,.56),0x9ccf7a),
  p(curl([[-.12,-.5,0],[.06,-.05,0],[0,.5,0]],[.14,.1,.09]),wood),
  ...[0,1.26,2.5,3.75,5].map((a,i)=>p(crownLeaf(a+.3,.86,.52),i%2?leaf:0x63bf8e,.035)),
  p(ball(-.1,.44,.14,.12),bark,.03),p(ball(.12,.42,.13,.12),bark,.03),
  p(limb([[.55,-.5,.4],[.55,-.05,.4]],[.03,.03]),wood,.03),p(plate([[.56,-.05],[.56,-.33],[.9,-.19]],.4,.03,.02),red,.03)
 ],-.2,.42),
 openIsleMap:()=>{
  const crease=(x:number)=>.13*(Math.abs(((x+1.2)%.8)-.4)/.2-1)
  const sheet:Field=(x,y,z)=>Math.max(Math.abs(z-crease(x))-.045,Math.abs(x)-1.12,Math.abs(y+.1+.0*x)-.78)*.72-.02
  return figure([
   p(sheet,(x,y)=>Math.abs(x)>1.05||y>.6||y<-.8?cream:Math.hypot((x+.15)*.85,(y+.12)*1.25+.12*Math.sin(x*5))<.6?(Math.abs(y+.1-.22*Math.sin(x*3))<.06?0xffe3a2:0x8fcb86):0x9bd8e4,.028),
   p(melt(.1,ball(.32,.62,.3,.34),limb([[.32,.5,.3],[.32,-.08,.26]],[.24,.02])),red,.03),p(ball(.32,.64,.6,.13,.13,.08),cream,.025)
  ],-.2,-.28)
 },
 portGuide:()=>figure([
  p(melt(.1,ball(-.1,-1.02,0,.98,.2,.8),ball(.5,-.96,.3,.4,.22,.4)),0xb8a99a),
  p((x,y,z)=>{const r=.46-.16*(y+.9)/1.5;return Math.max(Math.hypot(x,z)-r,Math.abs(y+.15)-.75)*.93-.02},(x,y)=>Math.floor((y+3.02)*2.9)%2?red:cream,.03),
  p(flat(0,.66,0,.42,.07),bark),p(flat(0,.86,0,.2,.2),(x,y)=>0xffe58a),p((x,y,z)=>(Math.max(Math.hypot(x,z)*.75+(y-1.42)*.66,-(y-1.02)))-.03,deep),p(ball(0,1.42,0,.08),sun,.03),
  p(plate([[-.15,-.92],[-.15,-.62],[0,-.5],[.15,-.62],[.15,-.92]],.43,.05,.03),bark,.025),
  p(ball(-.62,-1.06,.62,.6,.1,.3),sky),p(ball(.7,-1.06,.5,.6,.1,.4),sky)
 ],-.15,.18),
 zoom:()=>figure([
  ...[-1,1].flatMap(k=>[
   p(limb([[k*.36,.62,-.1],[k*.46,-.35,.1]],[.27,.42]),deep),p(flat(k*.35,.86,-.14,.26,.13,.05),ink),
   p(flat(k*.47,-.66,.12,.5,.13,.06),sun),p(ball(k*.47,-.76,.12,.38,.1,.38),sky)]),
  p(block(0,.12,0,.24,.22,.18,.08),bark),p(ball(0,.2,.2,.11),sun,.03)
 ],-.3,-.85),
 residents:()=>figure(house(red),-.42,.26),
 build:()=>figure([...house(leaf),
  p(limb([[.55,-1.0,1.05],[1.05,.1,1.0]],[.085,.075]),wood),p(block(1.06,.2,1.0,.4,.17,.17,.06,.42),0x8fb0c0)],-.38,.24),
 chatToggle:()=>figure([
  p(melt(.1,block(0,.12,0,1.08,.78,.3,.29),limb([[-.45,-.5,0],[-.72,-1.02,0]],[.24,.03])),cream),p(heart(0,.12,.32,.62,.4),red,.03)
 ],-.28,.1),
 switch:()=>figure([...cat(.5,.42,-.45,.82,tan,bark),...cat(-.32,-.3,.3,1,cream,red)],-.05,.1),
 score:()=>figure([
  p(block(0,-.4,0,.84,.62,.84,.1),red),p(block(0,.26,0,.95,.2,.95,.1),0xf99572),
  p(block(0,-.4,0,.19,.64,.87,.05),sun),p(block(0,.27,0,.2,.22,.98,.05),sun),p(block(0,.27,0,.98,.22,.2,.05),sun),
  p(both(curl([[0,.5,0],[.34,.95,.05],[.66,.78,.05],[.4,.5,.03],[0,.48,0]],[.09,.12,.13,.11,.08])),sun),p(ball(0,.55,.03,.16),0xffd980)
 ],-.5,.42),
 quick:()=>figure([p(plate([[.3,1.12],[-.72,-.12],[-.1,-.12],[-.32,-1.12],[.74,.2],[.1,.2]],0,.22,.12),sun)],-.4,.12),
 use:()=>figure([p(melt(.1,ball(0,-.38,0,.68,.52,.3),...[[-.72,.18],[-.27,.56],[.27,.56],[.72,.18]].map(([x,y])=>ball(x!,y!,0,.26,.32,.22))),tan),
  p(melt(.14,ball(0,-.45,.25,.36,.24,.12),ball(-.2,-.5,.25,.18,.18,.1),ball(.2,-.5,.25,.18,.18,.1)),red),...[[-.72,.2],[-.27,.58],[.27,.58],[.72,.2]].map(([x,y])=>p(ball(x!,y!,.17,.13,.17,.09),red,.03))],-.25,.05),
 friends:()=>figure([p(heart(-.42,.32,-.25,.95,.42),leaf),p(heart(.32,-.22,.3,1.1,.42),red)],-.25,.08),
 help:()=>figure([
  p(block(.04,-.02,-.02,.74,.94,.17,.05),cream),p(block(0,0,.17,.8,1.02,.06,.05),deep),p(block(0,0,-.21,.8,1.02,.06,.05),deep),p(block(-.8,0,-.02,.08,1.02,.25,.07),0x256d59),
  p(heart(.05,.26,.25,.42,.35),sun,.03),p(limb([[-.3,-.42,.24],[.4,-.42,.24]],[.045,.045]),cream,.03),p(limb([[-.3,-.62,.24],[.22,-.62,.24]],[.045,.045]),cream,.03),
  p(plate([[.42,-.9],[.42,-1.36],[.54,-1.24],[.66,-1.36],[.66,-.9]],-.02,.04,.02),red,.03)
 ],-.55,.18),
 openPost:()=>figure([
  p(block(0,0,0,1.12,.76,.12,.09),cream),p(plate([[-1.08,.72],[0,-.16],[1.08,.72]],.12,.055,.05),0xffdc9a),p(heart(0,-.06,.2,.42,.45),red,.028)
 ],-.32,.12),
 graphicsQuality:()=>figure([
  p(block(0,-.05,0,1.02,.66,.36,.18),0x6fc3ae),p(block(-.05,.6,0,.38,.2,.26,.1),0x6fc3ae),p(block(0,-.42,0,1.04,.2,.38,.12),cream),
  p(dial(0,-.06,.38,.5,.16),cream),p(dial(0,-.06,.52,.38,.08),ink),p(ball(0,-.06,.52,.3,.3,.16),sea),p(ball(-.1,.06,.67,.07),white,.02),
  p(ball(.7,.32,.34,.11),sun,.03),p(flat(-.68,.66,0,.17,.1),red)
 ],-.35,.2),
 hudMore:()=>figure([[-.5,.5,red],[.5,.5,sun],[-.5,-.5,leaf],[.5,-.5,sky]].map(([x,y,c])=>p(block(x!,y!,0,.41,.41,.28,.2),c!)),-.22,.12),
 farm:()=>figure([
  p(melt(.1,ball(0,-.72,0,1.02,.4,.66),ball(-.5,-.62,.2,.34,.24,.3),ball(.45,-.64,.24,.36,.22,.3)),0x9a6240),
  p(curl([[0,-.5,0],[.03,-.05,0],[0,.32,0]],[.09,.075,.06]),0x7cbf62),
  p(melt(.04,ball(-.48,.52,0,.55,.28,.13,-.5)),0x8dcb66),p(ball(.46,.62,0,.52,.27,.13,.55),0x6fb95a),p(limb([[-.1,.34,.1],[-.7,.66,.08]],[.02,.015]),0xc6e79a,.02),p(limb([[.08,.38,.1],[.68,.78,.08]],[.02,.015]),0xb4dd8a,.02)
 ],-.2,.25),
 shop:()=>figure([
  p(block(0,-.62,0,.92,.4,.42,.05),wood),p(block(0,-.2,.06,1.02,.07,.52,.05),tan),
  ...[-1,1].map(k=>p(limb([[k*.86,-.9,-.05],[k*.86,.6,-.05]],[.055,.055]),bark)),
  p((x,y,z)=>{const n=Math.max(Math.abs((y-.78)*.86+(z-.0)*.42)-.09,Math.abs(x)-1.12,Math.abs(z-.02)-.66);const s=Math.hypot(((x+1.12)%.374+.374)%.374-.187,(y-.44))-.18;return Math.min(n,Math.max(s,Math.abs(z-.68)-.06,Math.abs(x)-1.12))*.85-.02},(x)=>Math.floor((x+1.122)/.374)%2?cream:red,.03),
  p(ball(-.58,.05,.2,.19),red),p(ball(-.24,.05,.3,.19),sun),p(ball(-.42,.24,.2,.18),0xf79a4e),p(block(.45,.08,.18,.3,.22,.2,.05),0x6fc3ae),p(heart(.45,.08,.4,.2),cream,.025)
 ],-.35,.2),
 coin:()=>figure([p(dial(0,0,0,.98,.17,.09),sun),p(carveOut(dial(0,0,.15,.84,.06,.03),dial(0,0,.2,.7,.2,.02)),0xffdc80,.03),
  p(ball(0,-.2,.2,.3,.24,.09),0xe0913d,.03),...[[-.38,.12],[-.14,.34],[.14,.34],[.38,.12]].map(([x,y])=>p(ball(x!,y!,.2,.11,.14,.08),0xe0913d,.025))],-.35,.08),
 logs:()=>figure([[-.44,-.42],[.44,-.42],[0,.32]].flatMap(([x,y])=>[p(((f)=>f)(dial(x!,y!,0,.42,.92,.06)),(a,b,z)=>{const r=Math.hypot(a-x!,b-y!);return Math.abs(z)>.87?r>.35?wood:r>.24||r<.12?0xffdfa8:0xe9b677:Math.sin(Math.atan2(b-y!,a-x!)*11+Math.sin(z*4))>.72?bark:wood},.03)]),-.62,.3),
 carrot:()=>figure([p(limb([[.28,.32,0],[-.6,-.84,0]],[.42,.07]),(x,y)=>Math.abs(((x*.6+y*.8)*3.1+9)%1-.5)<.06?0xe5813a:0xf99a4c,.03),
  ...[[.42,1.16],[.78,.98],[1.02,.62]].map(([x,y],i)=>p(curl([[.36,.42,0],[(x!+.3)/2,(y!+.5)/2,0],[x!,y!,0]],[.07,.1,.17]),i%2?0x6fb95a:0x8dcb66))],-.2,.1),
 flower:()=>figure([p(petal(6,.5,.35,0,.25),white),p(ball(0,.25,.1,.3,.3,.16),sun),p(curl([[0,-.1,-.12],[.05,-.6,-.1],[0,-1.12,0]],[.07,.07,.07]),0x6fb95a),p(ball(-.38,-.72,0,.4,.17,.08,-.45),0x8dcb66),p(ball(.38,-.86,0,.38,.16,.08,.5),0x6fb95a)],-.2,.02),
 mushroom:()=>figure([p(melt(.1,limb([[0,-.85,0],[0,.1,0]],[.44,.32])),cream),p(trim(ball(0,.0,0,1.02,.95,1.02),(x,y)=>-(y-.02),.12),(x,y,z)=>[[-.45,.5,.72],[.42,.72,.5],[.1,.28,.98],[-.9,.3,.2],[.86,.25,.45]].some(([a,b,c])=>Math.hypot(x-a!,y-b!,z-c!)<.2)?cream:red,.025),p(flat(0,.05,0,.86,.05),0xf6dcb2)],-.2,.12),
 magnet:()=>figure([p(melt(.02,limb([[-.6,.8,0],[-.6,0,0],[-.42,-.44,0],[0,-.62,0],[.42,-.44,0],[.6,0,0],[.6,.8,0]],[.26,.26,.26,.26,.26,.26,.26])),(x,y)=>y>.48?0xe4eef0:red,.03)],-.35,.1),
 mallet:()=>figure([p(limb([[-.62,-.95,0],[.3,.42,0]],[.13,.12]),sun),p(limb([[-.24,.86,0],[.82,.16,0]],[.38,.38]),sky),...[[-.42,.98],[1.0,.04]].map(([x,y])=>p(ball(x!,y!,0,.26,.4,.4,-.58),sea))],-.3,.1),
 pouch:()=>figure([p(melt(.12,ball(0,-.32,0,.88,.72,.6),limb([[0,.2,0],[0,.5,0]],[.4,.28]),ball(0,.78,0,.52,.24,.32)),red),p(hoop(0,.4,0,.32,.09),sun),p(dial(0,-.34,.58,.3,.06),sun,.03),p(heart(0,-.35,.66,.17,.4),red,.022)],-.25,.12),
 rice:()=>figure([p(melt(.05,...Array.from({length:26},(_,i)=>{const a=i*2.4,r=.68*Math.sqrt(i/26);return ball(Math.cos(a)*r,.12+.42*(1-r*r*1.6),Math.sin(a)*r,.2,.13,.15,a)})),white),
  p(trim(ball(0,.12,0,.98,.95,.98),(x,y)=>y-.1,.06),(x,y)=>y>-.08?cream:y>-.22?red:0x6fc3ae),p(flat(0,-.82,0,.42,.1),cream)],-.2,.35),
 worm:()=>figure([p(curl([[-.95,-.5,0],[-.6,-.08,0],[-.18,-.42,0],[.2,-.62,0],[.55,-.2,0],[.5,.5,0]],[.13,.24,.26,.27,.27,.3]),(x,y)=>Math.abs(((x*1.1+y*.4)*3+9)%1-.5)<.07?0xe58482:pink,.03),p(ball(.4,.6,.27,.065,.09,.05),ink,.018),p(ball(.66,.6,.24,.065,.09,.05),ink,.018)],-.1,.05),
 face:()=>figure([p(melt(.1,ball(0,-.1,0,.8,.76,.7),ball(-.8,-.12,0,.14,.18,.12),ball(.8,-.12,0,.14,.18,.12)),0xffdcb8,.03),
  p(melt(.12,trim(ball(0,.02,-.05,.92,.9,.82),(x,y,z)=>-(y-.12+.5*Math.max(0,-z+.1)-.0)+.28*Math.max(0,z)*Math.abs(x*1.6-.25),.08),ball(-.42,.62,.42,.36,.24,.3,.5),ball(.32,.64,.46,.44,.24,.3,-.4)),0x8a5638,.03),
  ...[-1,1].flatMap(k=>[p(ball(k*.3,-.14,.64,.08,.12,.05),ink,.02),p(ball(k*.5,-.34,.55,.13,.08,.06),pink,.02)]),p(curl([[-.12,-.36,.67],[0,-.42,.69],[.12,-.36,.67]],[.025,.03,.025]),0xb0583f,.015)],-.25,.04),
 apple:()=>figure([p(melt(.3,ball(-.3,-.05,0,.62,.74,.7),ball(.3,-.05,0,.62,.74,.7)),blush(red,0xfa9a84,(x,y)=>(y-x-.1)*.8)),p(curl([[0,.5,0],[.04,.8,0],[.16,1.02,0]],[.06,.06,.07]),bark),p(ball(.45,.86,0,.36,.17,.08,.35),0x8dcb66)],-.25,.2),
 tangerine:()=>figure([p(ball(0,-.1,0,.94,.8,.9),blush(0xfb9f3c,0xffc878,(x,y)=>(y-x-.1)*.75)),p(ball(0,.68,0,.12,.07,.12),leaf,.03),p(ball(.38,.82,0,.4,.17,.08,.3),0x8dcb66),p(ball(-.28,.78,.05,.28,.13,.08,-.4),0x6fb95a)],-.25,.25),
 peach:()=>figure([p(carveOut(melt(.2,ball(-.24,-.08,0,.68,.78,.72),ball(.26,-.08,0,.66,.78,.72),ball(.02,.62,0,.16,.2,.16)),limb([[.1,.95,.62],[.16,.2,.86],[.1,-.6,.74]],[.05,.05,.03]),.12),blush(0xffd2b4,0xff9c90,(x,y)=>(y+.6-.35*x)*.75)),p(ball(-.52,-.72,.3,.44,.17,.1,.5),0x8dcb66),p(ball(.5,-.76,.3,.42,.16,.1,-.5),0x6fb95a)],-.2,.1),
 star:()=>figure([p(plate(star(0,0,1.15),0,.24,.17),sun)],-.3,.08),
 medal:()=>figure([p(plate([[-.5,1.15],[-.12,1.15],[.2,.2],[-.16,.12]],-.05,.06,.03),red),p(plate([[.5,1.15],[.12,1.15],[-.2,.2],[.16,.12]],.02,.06,.03),0x6fc3ae),p(dial(0,-.35,.1,.68,.15,.08),sun),p(plate(star(0,-.35,.42),.27,.06,.05),cream,.03)],-.28,.08),
 basket:()=>figure([p((x,y,z)=>Math.max(Math.hypot(x/1.0,z/.7)-.92-.1*y,Math.abs(y+.42)-.44)*.68-.03,(x,y)=>Math.sin(y*17)*Math.sin(Math.atan2(x,1)*30)>0?0xe0a564:0xc98a4c,.03),p(limb([[-.9,-.1,0],[-.7,.75,0],[0,1.05,0],[.7,.75,0],[.9,-.1,0]],[.08,.08,.08,.08,.08]),wood),
  p(melt(.05,ball(0,.02,0,.9,.18,.62),ball(.42,-.2,.62,.34,.3,.12)),(x,y,z)=>(Math.floor((x+4)*4)+Math.floor((z-y+4)*4))%2?red:cream,.025),p(ball(-.35,.22,.2,.24),0xf0745a)],-.35,.3),
 chair:()=>figure([p(plate([[-.72,.05],[-.72,.95],[.72,.95],[.72,.05]],-.42,.07,.06),stripes(0x6fc3ae,cream,2.8),.03),p(block(0,-.12,.08,.74,.09,.5,.07),0x6fc3ae),...[-1,1].flatMap(k=>[p(limb([[k*.82,-.95,.5],[k*.82,.98,-.5]],[.07,.07]),wood),p(limb([[k*.82,-.95,-.5],[k*.82,.3,.5]],[.07,.07]),wood),p(limb([[k*.82,.33,-.35],[k*.82,.33,.55]],[.1,.1]),tan)])],-.55,.22),
 swing:()=>figure([p(limb([[-1.02,1.02,0],[1.02,1.02,0]],[.1,.1]),wood),...[-1,1].flatMap(k=>[p(limb([[k*.95,1.02,0],[k*1.08,-1,.45]],[.08,.09]),wood),p(limb([[k*.95,1.02,0],[k*1.08,-1,-.45]],[.08,.09]),wood),p(limb([[k*.42,1,0],[k*.42,-.4,.18]],[.03,.03]),cream,.025),p(ball(k*.42,1.02,0,.15),0x8dcb66)]),p(block(0,-.42,.18,.58,.08,.24,.06),red)],-.35,.18),
 sled:()=>figure([...[-1,1].map(k=>p(curl([[-1.05,-.45,k*.42],[.55,-.48,k*.42],[1.05,-.25,k*.42],[.98,.1,k*.42]],[.07,.07,.07,.07]),sky)),...[-.3,0,.3].map(z=>p(block(-.05,-.08,z,.95,.07,.13,.05),red)),...[-.6,.45].flatMap(x=>[p(limb([[x,-.12,-.42],[x,-.12,.42]],[.06,.06]),wood),...[-1,1].map(k=>p(limb([[x,-.12,k*.42],[x,-.45,k*.42]],[.05,.05]),wood))]),p(curl([[.85,-.05,.2],[1.15,.35,.1],[.6,.55,0],[1.15,.35,-.1],[.85,-.05,-.2]],[.035,.035,.035,.035,.035]),sun,.025)],-.5,.35),
 bounce:()=>figure([p(hoop(0,.1,0,.98,.17),red),p(flat(0,.1,0,.88,.045),0x5d7f8f),p(((f):Field=>(x,y,z)=>f(x,-z,y-.13))(plate(star(0,0,.46),0,.06,.05)),sun,.03),...[.5,2.1,3.7,5.3].map(a=>p(limb([[Math.cos(a)*.92,.02,Math.sin(a)*.92],[Math.cos(a)*1.0,-.72,Math.sin(a)*1.0]],[.09,.09]),sun))],-.2,.5),
 bubbles:()=>figure([p(ball(-.42,.42,0,.6),(x,y)=>x+y*1.2<-.1?0xbfe6f0:x>-.2?0xf9cfe0:0xd9f3f4),p(ball(.55,.72,.1,.34),(x)=>x>.6?0xf9cfe0:0xc9ecf2),p(ball(.72,.05,.2,.2),0xd9f3f4),p(ball(-.62,.66,.52,.1,.13,.06,-.5),white,.02),p(ball(.46,.84,.4,.055,.07,.04),white,.018),p(hoop(.0,0,0,.3,.07,1,1.57),red),p(limb([[.0,-.32,0],[.32,-1.12,0]],[.07,.09]),red)],-.1,.03),
 dance:()=>figure(note(0,.05,0,red),-.35,.08),
 twirl:()=>figure(note(0,.05,0,0x9a84d0),-.35,.08),
 disco:()=>figure([p(ball(0,-.08,0,.92),(x,y,z)=>{const a=Math.floor((Math.atan2(z,x)+4)*3.4),b=Math.floor((Math.asin(Math.max(-1,Math.min(1,(y+.08)/.92)))+2)*4);return [0xbfe6f0,0xf9b9cf,0xffe08d,0xd7c9f2,0xe9f6f6][(a*7+b*3)%5]!},.026),p(flat(0,.88,0,.2,.1),sun),p(limb([[0,.9,0],[0,1.3,0]],[.04,.04]),wood)],-.2,.05),
 stage:()=>figure([p(limb([[-.62,-1,0],[.12,.2,0]],[.15,.24]),deep),p(ball(.38,.6,0,.55),(x,y,z)=>Math.sin(x*22)*Math.sin(y*22)*Math.sin(z*22+1)>.12?0xc9d3d6:0xe9eff0,.026),p(limb([[-.0,.42,.0],[.42,.12,.0]],[.001,.001]),sun,.3),p(plate(star(-.72,.72,.36),0,.1,.07),sun,.03),p(plate(star(.88,-.52,.26),.1,.09,.06),sun,.03)],-.2,.05),
 barbecue:()=>figure([p(trim(ball(0,.12,0,.96,.72,.8),(x,y)=>y-.12,.05),red),p(flat(0,.16,0,.9,.045),0x5d5350),...[-.45,0,.45].map((x,i)=>p(limb([[x-.1,.3,-.5],[x+.12,.3,.55]],[.13,.13]),i%2?0x8dcb66:0xb65c3c)),...[-.42,.42].map(x=>p(limb([[x*.9,-.4,.1],[x*1.5,-1.1,.35]],[.07,.07]),wood)),p(limb([[0,-.4,-.2],[0,-1.05,-.5]],[.07,.07]),wood),steam(-.3),steam(.3)],-.25,.32),
 coffee:()=>figure([p(carveOut(flat(0,-.25,0,.7,.62,.16),flat(0,.3,0,.56,.42,.05)),(x,y)=>Math.abs(y+.3)<.12?0x6fc3ae:cream,.03),p(flat(0,.12,0,.6,.05),0x8f5a3a),p(((f)=>(x,y,z)=>f(x-.75,y+.25,z))(hoop(0,0,0,.3,.1,1,1.57)),cream),p(flat(0,-.92,0,1.05,.07),tan),steam(-.2),steam(.18)],-.25,.32),
 park:()=>figure([p(hoop(0,.12,0,.9,.07,1,1.57),red),p(hoop(0,.12,0,.45,.045,1,1.57),sun),...Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return p(limb([[0,.12,0],[Math.sin(a)*.9,.12+Math.cos(a)*.9,0]],[.035,.035]),cream)}),...Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return p(ball(Math.sin(a)*.92,.05+Math.cos(a)*.92,.08,.17,.19,.17),[red,sun,leaf,sky][i%4]!)}),p(ball(0,.12,.12,.16),sun),p(limb([[0,.1,.16],[-.55,-1.12,.25]],[.07,.09]),deep),p(limb([[0,.1,.16],[.55,-1.12,.25]],[.07,.09]),deep),p(flat(0,-1.16,.1,.85,.08),0x9ccf7a)],-.3,.12),
 furniture:()=>figure([p(block(0,.18,-.42,.78,.72,.24,.22),leaf),...[-1,1].map(k=>p(block(k*.78,-.25,.04,.21,.42,.56,.19),0x63bf8e)),p(block(0,-.42,.08,.66,.3,.56,.12),leaf),p(block(0,-.1,.12,.58,.15,.52,.13),cream),...[-.7,.7].flatMap(x=>[-.4,.5].map(z=>p(limb([[x,-.62,z],[x,-.92,z]],[.08,.06]),wood))),p(heart(0,.34,-.14,.28),sun,.028)],-.5,.28)
}
export type Figure=keyof typeof figures
