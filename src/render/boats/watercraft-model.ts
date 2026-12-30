import * as T from 'three'
import {group} from '../pets/toys.ts'
import {buildHull,hullLines,seams,sheet,yard,type Band,type Lines,type V} from './boat-form.ts'
import {ball,limb,melt,sculpt} from '../parts/soft-form.ts'
import type {Watercraft} from '../../world/boats/watercraft.js'

const cream=0xfff5dc,teal=0x23838a,navy=0x2b4a63,honey=0xd79a55,oak=0xa96c40,bark=0x8a5a37,rope=0xe8cf9b,gold=0xf3bd4c,coral=0xea7a5c,steel=0xdfe6e4,leather=0xf2b565
type Yard=ReturnType<typeof yard>
// A cloth patch or emblem that follows the sail it is sewn on.
function sewn(y:Yard,paint:number,outline:readonly (readonly [number,number])[],on:(a:number,b:number)=>V){
 const n=outline.length,ca=outline.reduce((s,p)=>s+p[0],0)/n,cb=outline.reduce((s,p)=>s+p[1],0)/n
 y.put(sheet(4,n,(q,v)=>{const [a,b]=outline[Math.round(v*n)%n]!,p=on(ca+(a-ca)*q,cb+(b-cb)*q);return p}),paint)
}
const cleat=(y:Yard,x:number,h:number,z:number)=>{y.slab(steel,[x,h+.035,z],[.05,.07,.09],.02);y.tube(steel,[[x,h+.08,z-.11],[x,h+.08,z+.11]],.02,6)}
// Fenders hang from the rail on a short line and rest against the hull.
function fender(y:Yard,s:number,x:number,top:number,z:number,color:number){
 y.tube(rope,[[s*(x-.03),top,z],[s*(x+.07),top-.06,z],[s*(x+.08),top-.16,z]],.014,5)
 y.lathe((_,h)=>Math.abs(h-.21)>.12?navy:color,[[0,0],[.05,.012],[.085,.06],[.09,.09],[.09,.33],[.085,.36],[.05,.408],[0,.42]],[s*(x+.09),top-.56,z],undefined,12)
}
function lifeRing(y:Yard,at:V,turn:V,r=.2){
 y.ring((x,h)=>Math.abs(Math.atan2(h,x)*2/Math.PI-Math.round(Math.atan2(h,x)*2/Math.PI))<.167?coral:cream,r,r*.3,at,turn)
}
function wheel(y:Yard,x:number,h:number,z:number,r:number,wood=false){
 const tilt=-.5,rim=wood?oak:navy
 y.ring(rim,r,.024,[x,h,z],[tilt,0,0])
 y.lathe(gold,[[0,-.03],[.05,-.03],[.05,.03],[0,.03]],[x,h,z],[tilt+Math.PI/2,0,0],10)
 for(let i=0;i<(wood?6:3);i++){
  const a=i*Math.PI*2/(wood?6:3)+Math.PI/2,out=wood?r+.075:r,cx=Math.cos(a),cy=Math.sin(a)
  y.tube(wood?oak:steel,[[x,h,z],[x+cx*out,h+cy*out*Math.cos(tilt),z+cy*out*Math.sin(tilt)]],.015,6)
 }
}
function cushion(y:Yard,x:number,top:number,z:number,w:number,d:number,color:number,back=true){
 y.slab(color,[x,top-.07,z],[w,.14,d],.06)
 if(back){
  y.slab(color,[x,top+.2,z-d/2-.02],[w,.46,.14],.065,[-.12,0,0])
  for(const s of [-1,1])y.tube(cream,[[x+s*w*.17,top+.03,z-d/2+.07],[x+s*w*.17,top+.38,z-d/2+.03]],.009,5)
 }
}
function pennant(y:Yard,x:number,h:number,z:number,color:number,size=.42){
 y.put(sheet(8,3,(u,v)=>[x+.05*Math.sin(u*5)*u,h+(v-.5)*size*.62*(1-u*.8),z-u*size]),color)
}
function raft(y:Yard){
 const logs=[[-.9,3.55,.205,.05],[-.46,3.8,.225,-.06],[0,3.7,.235,.04],[.46,3.85,.215,.02],[.9,3.6,.21,-.05]] as const
 logs.forEach(([x,length,r,slip],i)=>{
  // Bark outside, pale wood and rings where the saw went through.
  const l=length/2
  y.lathe((lx,h,lz)=>Math.abs(h)>l-.012?(Math.hypot(lx,lz)>r*.72?honey:Math.hypot(lx,lz)>r*.36?0xf0c98d:honey):[0xb9794a,0xa96c40,0xc08350][(Math.floor((Math.atan2(lx,lz)+4)*2.2)+i)%3]!,
   [[0,-l],[r*.36,-l],[r*.72,-l],[r*.9,-l],[r,-l+.05],[r*1.03,-l*.3],[r*.98,l*.35],[r,l-.05],[r*.9,l],[r*.72,l],[r*.36,l],[0,l]],[x,0,slip],[Math.PI/2,0,0],18)
  for(const z of [-1.3,1.2])for(const o of [-.055,0,.055])y.ring(rope,r+.012,.026,[x,0,z+o],[0,0,0])
 })
 for(const z of [-1.3,1.2]){
  y.lathe(bark,[[0,-1.17],[.075,-1.17],[.09,-1.14],[.095,0],[.09,1.14],[.075,1.17],[0,1.17]],[0,.285,z],[0,0,Math.PI/2],12)
  for(const x of [-.68,-.23,.23,.68])for(const s of [-1,1])y.tube(rope,[[x-.09,.2,z+s*.1],[x,.4,z],[x+.09,.2,z-s*.1]],.024,6)
 }
 // A sea chest makes the seat: slats, a lid and rope handles.
 for(const h of [.27,.37])y.slab(honey,[0,h,-.17],[.74,.09,.62],.02)
 for(const s of [-1,1]){y.slab(bark,[s*.33,.32,-.17],[.07,.21,.65],.02);y.tube(rope,[[s*.38,.36,-.29],[s*.45,.27,-.17],[s*.38,.36,-.05]],.018,6)}
 y.slab(coral,[0,.47,-.17],[.72,.12,.62],.055)
 // Patched sail on a short mast behind the rider, with a lantern below.
 y.tube(bark,[[0,.1,-1.32],[.02,1.3,-1.33],[0,2.62,-1.32]],.052)
 y.tube(bark,[[-.8,2.3,-1.25],[.8,2.34,-1.25]],.036);y.tube(bark,[[-.68,1.1,-1.24],[.68,1.1,-1.24]],.032)
 const cloth=(s:number,u:number):V=>[s*(.7+.08*u),1.12+u*1.17,-1.21+.24*Math.sin(u*Math.PI)*(1-.5*s*s)]
 y.put(sheet(14,14,(u,v)=>cloth(v*2-1,u)),cream)
 for(const face of [-1,1])for(const [x,u,w,h,color] of [[.5,.33,.2,.13,teal],[-.46,.7,.22,.11,coral]] as const)
  sewn(y,color,[[x-w,u-h],[x-w*.9,u+h],[x+w,u+h*.9],[x+w*.92,u-h*1.05]],(a,b)=>{const p=cloth(a,b);return [p[0],p[1],p[2]+face*.012]})
 for(const s of [-1,-.5,0,.5,1])y.ring(rope,.048,.012,[s*.7,2.31,-1.25],[0,Math.PI/2,0])
 pennant(y,0,2.55,-1.36,coral)
 y.tube(navy,[[-.55,1.1,-1.2],[-.55,.94,-1.2]],.01,5)
 y.lathe((_,h)=>h>.05&&h<.17?0xffe08a:navy,[[0,0],[.07,0],[.075,.05],[.065,.06],[.065,.16],[.08,.17],[.03,.23],[0,.23]],[-.55,.72,-1.2],undefined,10)
 for(const s of [-1,1]){
  y.slab(bark,[s*.95,.24,.12],[.1,.14,.16],.03);y.ring(rope,.085,.024,[s*.95,.36,.12],[Math.PI/2,0,0])
  y.tube(honey,[[s*.42,.62,.34],[s*.95,.37,.12],[s*1.62,.04,-.18]],.036)
  y.put(sheet(6,8,(u,v)=>{const a=v*Math.PI*2,w=.03+.1*Math.sin(Math.min(1,u*1.2)*Math.PI*.55);return [s*(1.55+u*.52),.075-u*.27+.028*Math.sin(a),-.15-u*.23+Math.cos(a)*w]}),(x)=>Math.abs(x)>1.93?coral:0xe5b36d)
 }
}
function bananaBody(y:Yard){
 const rows=40,centre=(u:number):V=>{const q=u*2-1;return [0,.17+.92*Math.abs(q)**3.1,-3.25+u*4.2-.22*Math.sign(q)*Math.abs(q)**6]}
 const size=(u:number)=>.075+.44*(1-Math.abs(u*2-1)**3.4)**.62
 // Five soft ridges along the fruit; both tips dip in chocolate brown.
 y.put(sheet(rows,40,(u,v)=>{
  const a=v*Math.PI*2,[,cy,cz]=centre(u),[,ay,az]=centre(Math.max(0,u-.01)),[,by,bz]=centre(Math.min(1,u+.01)),l=Math.hypot(by-ay,bz-az),r=size(u)*(1+.05*Math.cos(5*a))
  const side=Math.sin(a)*r,up=Math.cos(a)*r
  return [side,cy+up*(bz-az)/l,cz-up*(by-ay)/l]
 }),0xffd044)
 for(const u of [0,1]){const [,h,z]=centre(u),s=u?1:-1;y.lathe(0x7a5230,[[0,-.05],[.085,-.05],[.07,.03],[.055,.12],[.06,.17],[0,.18]],[0,h,z],[s*.75,0,0],10)}
 for(const s of [-1,1]){
  y.put(sheet(24,14,(u,v)=>{
   const q=u*2-1,r=.235*Math.sqrt(Math.max(0,1-Math.abs(q)**5)),a=v*Math.PI*2
   return [s*.67+Math.sin(a)*r,.0+.2*Math.abs(q)**4+Math.cos(a)*r,-1.15+q*1.82]
  }),(_x,_h,z)=>Math.abs(Math.abs(z+1.15)-1.2133)<.1517?cream:coral)
  for(const z of [-2.2,-1.15,-.1])y.slab(0xf6b92f,[s*.46,.1,z],[.26,.09,.42],.04)
  for(const z of [-2.02,-.86,.14]){y.tube(navy,[[s*.33,.5,z-.15],[s*.4,.66,z],[s*.33,.5,z+.15]],.032);for(const e of [-.15,.15])y.slab(teal,[s*.35,.5,z+e],[.05,.12,.12],.02,[0,0,-s*.7])}
 }
 for(const z of [-2.3,-1.14,.02])y.put(sheet(6,8,(u,v)=>{const a=(v-.5)*1.5;return [Math.sin(a)*.5,.17+Math.cos(a)*.5,z+(u-.5)*.44]}),teal)
}
function gullPilot(){
 return sculpt([
  {form:melt(.07,ball(0,.72,-.42,.24,.3,.23),ball(0,1.1,-.38,.25,.24,.24),limb([[0,.62,-.6],[0,.6,-.9]],[.12,.035])),paint:(_,h)=>h<.86&&h>.54?coral:cream,cell:.045},
  {form:melt(.03,ball(0,1.07,-.1,.085,.045,.1),ball(0,1.05,.0,.045,.05,.045)),paint:gold,cell:.022},
  {form:melt(.05,limb([[-.2,.86,-.4],[-.33,.76,-.12],[-.3,.8,.14]],[.09,.07,.04]),limb([[.2,.86,-.4],[.33,.76,-.12],[.3,.8,.14]],[.09,.07,.04])),paint:0x9fb3bd,cell:.04},
  {form:ball(-.105,1.14,-.17,.034,.045,.028),paint:0x2b2a33,cell:.014},{form:ball(.105,1.14,-.17,.034,.045,.028),paint:0x2b2a33,cell:.014},
  {form:melt(.04,ball(0,1.27,-.4,.25,.13,.24),ball(0,1.22,-.17,.17,.03,.12)),paint:teal,cell:.035}
 ])
}
function banana(y:Yard){
 bananaBody(y)
 // The towing water scooter and its gull captain.
 const tow=yard(),lines:Lines={length:2.75,beam:1.12,draft:.2,free:.3,sheer:.24,transom:.86,rake:.2}
 const trim=(rise:number)=>(u:number)=>rise+.1*u*u,shape=hullLines(lines)
 buildHull(tow,lines,[[cream,trim(.05)],[coral,trim(.11)],[teal,shape.rim]],teal,navy,undefined,.16,cream,.05)
 tow.put(sheet(16,10,(u,v)=>{const s=v*2-1,l=hullLines(lines),a=.56+u*.42,w=Math.max(0,l.half(a)-.07);return [s*w,l.rim(a)+.2*Math.sin(Math.min(1,u*2.2)*Math.PI/2)*(1-u)*(1-s*s),l.z(a,1)]}),cream)
 tow.slab(cream,[0,.3,-.5],[.52,.34,1.3],.14);tow.slab(navy,[0,.49,-.52],[.46,.12,1.22],.055)
 tow.tube(navy,[[0,.36,.38],[0,.66,.2]],.07);tow.tube(navy,[[-.38,.8,.1],[-.2,.8,.2],[0,.74,.22],[.2,.8,.2],[.38,.8,.1]],.034)
 for(const s of [-1,1])tow.tube(coral,[[s*.27,.8,.165],[s*.4,.8,.09]],.045)
 tow.put(sheet(6,8,(u,v)=>{const a=(v*2-1)*.9;return [Math.sin(a)*.3,.6+u*.26,.46-.12*(1-Math.cos(a))-u*.14]}),0xa9dfe8)
 tow.put(gullPilot(),undefined)
 tow.ring(steel,.06,.018,[0,.27,-1.41])
 const parts=new T.Group();tow.launch(parts)
 y.put((parts.children[0] as T.Mesh).geometry,undefined,[0,0,3.55])
 // The tow line sags a little under its own weight.
 y.tube(rope,Array.from({length:7},(_,i):V=>{const q=i/6;return [0,.42-.15*q-.2*Math.sin(q*Math.PI),.72+q*1.41]}),.026,6)
}
function motorboat(y:Yard,glass:Yard){
 const lines:Lines={length:4.5,beam:2.05,draft:.34,free:.5,sheer:.34,transom:.84,rake:.34},l=hullLines(lines)
 const line=(add:number)=>(u:number)=>.06+add+.2*u**2.4
 buildHull(y,lines,[[cream,line(0)],[gold,line(.075)],[0x2f97a0,l.rim]],0xf3e3c0,0xd9a766,0x9c6a3c,.12,cream,.06)
 // Varnished foredeck, crowned so that spray runs off.
 const fore=(a:number,x:number):V=>{const w=Math.max(.001,l.half(a)-.05),s=Math.min(1,Math.abs(x)/w);return [x,l.rim(a)+.09*(1-s*s)*(1-(a-.6)/.385*.7),l.z(a,1)]}
 y.put(sheet(18,22,(u,v)=>{const a=.6+u*.385;return fore(a,(v*2-1)*Math.max(0,l.half(a)-.05))}),0xc98a4b)
 seams(y,0xf1d6a3,.2,a=>l.half(a)-.05,fore,.6,.985)
 y.slab(cream,[0,.62,.42],[1.7,.24,.16],.06);y.slab(navy,[0,.68,.32],[.62,.2,.12],.05,[-.35,0,0])
 for(const x of [-.17,.17])y.lathe(cream,[[0,0],[.06,0],[.06,.02],[0,.025]],[x,.73,.25],[-.35-Math.PI/2+Math.PI,0,0],14)
 wheel(y,0,.84,.17,.19)
 y.tube(navy,[[0,.66,.32],[0,.84,.17]],.03)
 y.slab(coral,[.42,.8,.33],[.05,.14,.05],.02,[.4,0,0]);y.lathe(coral,[[0,0],[.045,.01],[.05,.045],[0,.08]],[.42,.85,.35],undefined,10)
 const shield=(u:number,v:number):V=>{const a=(v*2-1)*1.16;return [Math.sin(a)*.86,.7+u*.44,.98-.55*(1-Math.cos(a))-u*.24]}
 glass.put(sheet(5,18,shield),0xbfeaf0)
 for(const u of [0,1])y.tube(u?steel:navy,Array.from({length:11},(_,i)=>shield(u,i/10)),u?.027:.035)
 for(const v of [0,.5,1])y.tube(steel,[shield(0,v),shield(1,v)],.022)
 y.slab(cream,[0,.38,-.47],[.78,.5,.62],.08);cushion(y,0,.76,-.45,.8,.66,leather)
 // Bench across the stern, split so that the outboard can tilt.
 y.slab(cream,[0,.29,-1.62],[1.42,.34,.5],.07);for(const s of [-1,1])cushion(y,s*.36,.58,-1.62,.68,.5,s<0?leather:leather)
 // Outboard: cowling, leg, cavitation plate, gearcase and propeller.
 y.slab(steel,[0,.42,-2.3],[.34,.3,.16],.04)
 y.put(sheet(14,20,(u,v)=>{const a=v*Math.PI*2,q=Math.sin(Math.min(1,u*1.02)*Math.PI)**.35,sx=Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6,sz=Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.6;return [sx*.225*q,.5+u*.56,-2.55+sz*.31*q-.06*u]}),(_,h)=>h>.72&&h<.79?gold:navy)
 y.slab(navy,[0,.18,-2.55],[.16,.74,.24],.06);y.slab(navy,[0,-.12,-2.6],[.34,.035,.46],.015)
 y.lathe(navy,[[0,-.24],[.05,-.2],[.085,-.05],[.085,.1],[.05,.22],[0,.25]],[0,-.32,-2.58],[Math.PI/2,0,0],12)
 for(let i=0;i<3;i++){const a=i*2.094;y.slab(gold,[Math.sin(a)*.13,-.32+Math.cos(a)*.13,-2.84],[.1,.19,.022],.01,[0,.5,-a])}
 for(const s of [-1,1]){
  for(const [z,x] of [[-.95,1.0],[.25,.99]] as const)fender(y,s,x,.5,z,cream)
  cleat(y,s*.9,.54,-1.7);cleat(y,s*.34,.86,1.62)
  // Bow rail: bends in at the stem on two short posts each side.
  y.tube(steel,[[s*.76,.66,.98],[s*.72,.92,1.12],[s*.5,1.02,1.65],[s*.16,1.09,2.2],[0,1.1,2.3]],.024)
  y.tube(steel,[[s*.47,.8,1.62],[s*.5,1.02,1.65]],.02)
 }
 y.lathe((x)=>x<0?coral:0x5dbb7a,[[0,0],[.07,0],[.07,.06],[.04,.1],[0,.11]],[0,.84,2.2],undefined,12)
 y.tube(steel,[[.78,.5,-2.12],[.8,1.32,-2.26]],.02);pennant(y,.8,1.2,-2.27,coral,.46)
}
function yacht(y:Yard,glass:Yard,glow:Yard){
 const lines:Lines={length:7,beam:2.45,draft:.42,free:.68,sheer:.4,transom:.7,rake:.5},l=hullLines(lines)
 const level=(h:number)=>(u:number)=>h+.12*u**4,below=(h:number)=>(u:number)=>l.rim(u)-h,teak=0xdcab6d
 const bands:Band[]=[[coral,level(.02)],[cream,level(.1)],[navy,below(.15)],[gold,below(.1)],[navy,l.rim]]
 buildHull(y,lines,bands,cream,teak,0x9c6a3c,.38,0xc58a4d,.058)
 const side=(a:number,x:number):V=>{const s=Math.min(1,Math.abs(x)/Math.max(.001,l.half(a)-.06));return [x,l.rim(a)-.035+.05*(1-s*s),l.z(a,1)]}
 y.put(sheet(26,24,(u,v)=>{const a=.4+u*.58;return side(a,(v*2-1)*Math.max(0,l.half(a)-.06))}),teak)
 seams(y,0x9c6a3c,.16,a=>l.half(a)-.06,side,.4,.98)
 y.put(sheet(1,10,(u,v)=>{const a=.4,w=l.half(a)-.06;return [(v*2-1)*w,.38+u*(l.rim(a)-.4),l.z(a,1)]}),cream)
 // Coachroof: a low rounded cabin, narrower toward the mast.
 const cabin=(u:number,v:number):V=>{
  const a=v*Math.PI*2,c=Math.cos(a),s=Math.sin(a),k=.45,h=Math.min(1,u*1.5),r=u<.667?1-.07*h:(.93*Math.sqrt(Math.max(0,1-((u-.667)/.333)**2)))
  const x=Math.sign(c)*Math.abs(c)**k,z=Math.sign(s)*Math.abs(s)**k
  return [x*(.74-.13*z)*r,.62+.5*Math.min(1,u*1.42)+(u>.667?.05*Math.sin((u-.667)/.333*Math.PI/2):0),.62+z*1.22*r]
 }
 y.put(sheet(24,44,cabin),(_,h)=>h>1.12?0xf3e2bb:cream)
 for(const s of [-1,1]){
  for(const [z,x] of [[-.12,.8],[.52,.735],[1.12,.67]] as const){y.ring(gold,.115,.026,[s*x,.94,z],[0,Math.PI/2-s*.1,0]);glow.lathe(0xffe3a0,[[0,0],[.11,0],[.09,.018],[0,.026]],[s*(x-.012),.94,z],[0,0,-s*Math.PI/2],16)}
  y.tube(0xc58a4d,[[s*.56,1.15,-.35],[s*.55,1.24,-.2],[s*.5,1.24,1.2],[s*.48,1.15,1.35]],.024)
 }
 y.slab(0xc58a4d,[0,1.19,1.25],[.5,.06,.46],.025);glass.slab(0xbfeaf0,[0,1.225,1.25],[.38,.03,.34],.012)
 y.slab(0xb87a42,[0,.75,-.64],[.52,.68,.05],.02);for(const h of [.6,.75,.9])y.slab(0x9c6a3c,[0,h,-.67],[.4,.035,.02],.008)
 // Cockpit: benches along both sides, the helm and its seat on the centre line.
 for(const s of [-1,1]){y.slab(cream,[s*.77,.5,-1.6],[.4,.28,1.5],.05);y.slab(0x5aa7b4,[s*.77,.69,-1.6],[.4,.12,1.46],.05)}
 y.slab(cream,[0,.6,-2.42],[.66,.46,.56],.07);cushion(y,0,.89,-2.4,.7,.6,leather)
 y.lathe(cream,[[0,0],[.15,0],[.1,.07],[.075,.3],[.09,.52],[0,.56]],[0,.38,-1.56],undefined,14)
 wheel(y,0,1.03,-1.66,.27,true)
 y.lathe(gold,[[0,0],[.075,0],[.08,.05],[.05,.09],[0,.1]],[0,.93,-1.53],undefined,12)
 // Rig: a tapered mast with spreaders, boom, stays, and two filled sails.
 const mast:V=[0,1.1,.35],top=6.15
 y.lathe(0xd9a766,[[.075,0],[.072,2.4],[.05,4.6],[.03,5.05],[0,5.08]],mast,undefined,12)
 y.tube(0xd9a766,[[-.42,4.35,.33],[0,4.41,.35],[.42,4.35,.33]],.022)
 y.tube(0xd9a766,[[0,2.42,.3],[0,2.46,-2.05]],.048)
 y.ring(gold,.085,.02,[0,2.42,.35],[Math.PI/2,0,0])
 y.tube(rope,[[0,2.42,-1.9],[.06,1.6,-2.72],[.1,.98,-3.1]],.014,5)
 const belly=(u:number,v:number)=>.34*Math.sin(Math.min(1,v*1.15)*Math.PI*.87)*Math.sin((.12+.88*(1-u))*Math.PI*.62)
 const main=(u:number,v:number):V=>{const foot=2.18*(1-u)**.86+.06;return [belly(u,v),2.52+u*3.45,.27-v*foot]}
 for(const [a,b,color] of [[0,.065,0x5aa7b4],[.065,1,cream]] as const)y.put(sheet(b<.5?2:30,18,(u,v)=>main(a+(b-a)*u,v)),color)
 for(const face of [-1,1]){
  // The emblem is mapped back onto the filled sail before it is sewn down.
  const on=(z:number,h:number):V=>{const u=(h-2.52)/3.45,p=main(u,(.27-z)/(2.18*(1-u)**.86+.06));return [p[0]+face*.012,h,z]}
  sewn(y,gold,Array.from({length:10},(_,i)=>{const r=i%2?.17:.38,a=i*Math.PI/5;return [-.52+Math.sin(a)*r,3.6+Math.cos(a)*r] as const}),on)
 }
 for(const u of [.24,.46,.68])y.tube(0xe6d5ac,[0,.33,.66,1].map(v=>{const p=main(u,v);return [p[0]+.004,p[1],p[2]] as V}),.012,5)
 const jib=(u:number,v:number):V=>{const lead:V=[0,1.42+u*4.05,3.62-u*3.05],w=1.78*(1-u);return [.26*Math.sin(v*Math.PI*.9)*(1-u*.6)*Math.min(1,(1-u)*2.4),lead[1]-.22*v*(1-u),lead[2]-v*w]}
 for(const [a,b,color] of [[0,.06,0x5aa7b4],[.06,1,cream]] as const)y.put(sheet(b<.5?2:26,16,(u,v)=>jib(a+(b-a)*u,v)),color)
 const bow:V=[0,1.12,3.86]
 y.tube(steel,[bow,[0,5.55,.52]],.011,5);y.tube(steel,[[0,top,.33],[0,3.6,-1.62],[0,.78,-3.42]],.011,5)
 for(const s of [-1,1])y.tube(steel,[[s*1.1,.82,.2],[s*.42,4.35,.33],[0,5.7,.35]],.011,5)
 // Starlight strung down the backstay gives the boat its name.
 for(let i=1;i<11;i++){const q=i/11,a:V=[0,top+(3.6-top)*Math.min(1,q*2),.33+(-1.62-.33)*Math.min(1,q*2)],b:V=q>.5?[0,3.6+(.78-3.6)*(q*2-1),-1.62+(-3.42+1.62)*(q*2-1)]:a;glow.lathe(0xffe7a6,[[0,-.05],[.04,-.02],[.045,.02],[.02,.055],[0,.06]],[b[0],b[1]-.06,b[2]],undefined,8)}
 // Guard rails with sagging lifelines, a pushpit and the bow pulpit.
 for(const s of [-1,1]){
  const posts=[.06,.24,.44,.62,.8].map((u):V=>[s*(l.half(u)-.06),l.rim(u),l.z(u,1)])
  for(const [x,h,z] of posts)y.tube(steel,[[x,h,z],[x,h+.46,z]],.018,6)
  for(const up of [.24,.45])y.tube(steel,posts.map(([x,h,z]):V=>[x,h+up,z]),.01,5)
  const [x,h,z]=posts.at(-1)!
  y.tube(steel,[[x,h+.45,z],[s*.3,h+.56,3.35],[0,h+.6,3.85]],.02);y.tube(steel,[[s*.2,1.06,3.4],[s*.22,h+.57,3.45]],.018,6)
  for(const [z,x] of [[-1.35,1.2],[.55,1.2]] as const)fender(y,s,x,.72,z,cream)
  cleat(y,s*.72,.72,-3.2);cleat(y,s*.3,1.1,2.85)
 }
 y.tube(steel,[[-.76,1.14,-3.36],[0,1.17,-3.44],[.76,1.14,-3.36]],.018,6)
 lifeRing(y,[.42,1.0,-3.44],[0,0,0],.19)
 y.tube(0xc58a4d,[[-.55,.72,-3.44],[-.55,1.75,-3.66]],.02);pennant(y,-.55,1.58,-3.63,coral,.44)
 y.lathe(gold,[[0,0],[.05,.01],[.055,.05],[0,.1]],[0,top,.35],undefined,8)
}
export function watercraftModel(id:Watercraft){
 const root=new T.Group();root.name='watercraft-'+id
 const build=group(root),body=yard(),glass=yard(),glow=yard()
 const designs={raft,banana,motorboat,yacht};designs[id](body,glass,glow)
 body.launch(build,id==='raft'?.86:.55)
 if(id==='motorboat'||id==='yacht'){
  const pane=glass.launch(build,.12),m=pane.material
  m.transparent=true;m.opacity=.5;m.depthWrite=false;pane.castShadow=false
 }
 if(id==='yacht'){const lit=glow.launch(build,.5);lit.material.emissive.setHex(0xffc45e);lit.material.emissiveIntensity=.55;lit.castShadow=false}
 // Rider root uses the seated skeleton (hip .4 above root). Match the seat
 // top and keep feet above the deck or the soft flotation tubes.
 const seatPosition:Record<Watercraft,[number,number,number]>={
  raft:[0,.13,-.15],banana:[0,.27,-1.12],motorboat:[0,.36,-.45],yacht:[0,.49,-2.4]
 }
 return {root,seat:new T.Vector3(...seatPosition[id])}
}
