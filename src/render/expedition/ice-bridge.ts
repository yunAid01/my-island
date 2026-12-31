import * as T from 'three'
import {bedUnder,bridgeHalf,bridgeTop,drift,iceBridge,type IceBridge} from '../../world/expedition/ice-bridge.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {mason,type Mason,type P3,PI,abs,sin,cos,sides,tau} from '../sky/landmarks/mason.ts'
import {crystals,icicles} from '../sea/dock/ice.ts'

// The arch of ice over the fjord of 얼음섬: sawn blocks round a solid heart, a
// snowed path of ice flags and a balustrade between four lit pillars. Walkers
// stand on `bridgeTop`, which this only dresses.
const snow=0xf6fbff,shade=0xdcedf8,sawn=[0xa9dcf2,0x93cfec,0xbce6f7,0x7fc1e6],deep=0x4f9dd0,face=bridgeHalf+.16
type Arch=IceBridge&{seed:number,top:(x:number)=>number,tilt:(x:number)=>number,under:(x:number)=>number,bed:(x:number)=>number}
export function iceBridgeModel(parent:T.Object3D,seed:number){
 const b=iceBridge(seed),k=mason(seed*3+5),top=(x:number)=>bridgeTop(b,x),bed=(x:number)=>Math.min(...[-1,0,1].map(s=>bedUnder(seed,x,b.z+s*bridgeHalf)))
 const a:Arch={...b,seed,top,bed,tilt:x=>Math.atan2(top(x+.2)-top(x-.2),.4),
  // Thick where it leans on the banks, slim over the middle of the water.
  under:x=>{const u=T.MathUtils.clamp((x-b.west)/(b.east-b.west),0,1);return Math.max(top(x)-.95-5.2*abs(2*u-1)**3.2,bed(x)-.6)}}
 k.within(0,0,b.z,{},()=>{heart(k,a);walls(k,a);path(k,a);balustrade(k,a);for(const e of sides)pillars(k,a,e)})
 const mesh=k.finish(parent,'ice-bridge',{cap:snow,grain:.22,day:.2});mesh.scale.set(1/span,1/rise,1/span)
 return mesh
}
// One closed body: snow on top, dark clear ice at the sides and below.
function heart(k:Mason,a:Arch){
 const from=a.west-drift,to=a.east+drift,n=64,pos:number[]=[],ix:number[]=[],w=bridgeHalf+.1,m=8
 for(let i=0;i<=n;i++){
  const x=from+(to-from)*i/n,y=a.top(x),low=Math.min(a.under(x),y-.7),end=x<a.west||x>a.east?.25:0
  for(const [z,h] of [[-w-end,y-.16-end*.5],[-w*.6,y-.03],[0,y],[w*.6,y-.03],[w+end,y-.16-end*.5],[w,low],[0,low],[-w,low]] as const)pos.push(x,h,z)
  if(i)for(let j=0;j<m;j++){const p=(i-1)*m+j,q=(i-1)*m+(j+1)%m;ix.push(p,q,p+m,p+m,q,q+m)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix)
 const flat=g.toNonIndexed();flat.computeVertexNormals()
 k.steady(0,()=>k.as({gloss:.25},()=>k.put(flat,(_,q)=>q.y>.6?snow:deep)))
}
function walls(k:Mason,a:Arch){
 const l=a.east-a.west,long=1.55,ring:[x:number,turn:number][]=[],step=.04
 // Stones of one length, measured along the curve and not along the water.
 for(let x=a.west,run=.5;x<a.east;x+=step){
  const rise=a.under(x+step)-a.under(x);run+=Math.hypot(step,rise)
  if(run>=1.02){run-=1.02;ring.push([x,Math.atan2(a.under(x+.3)-a.under(x-.3),.6)])}
 }
 for(const s of sides){
  const z=s*face
  // The ring of the arch, each stone square to the curve it follows.
  for(const [x,turn] of ring){
   if(a.under(x)<a.bed(x)-.2)continue
   k.as({gloss:.6,glow:.06},()=>k.block(k.pick(sawn),x-.2*sin(turn),a.under(x)+.2*cos(turn)-.26,z+s*.05,.97,.52,.34,{rz:turn},.05))
  }
  // Courses hang parallel to the path, joints never in line.
  const m=Math.round(l/long)
  for(let r=0;r<8;r++)for(let i=0;i<=m;i++){
   const x=a.west+(i+(r%2)*.5)*l/m;if(x>a.east)continue
   const y=a.top(x)-.34-.56*(r+1);if(y<a.under(x)+.3||y+.5<a.bed(x))continue
   k.as({gloss:.6,glow:.05},()=>k.block(k.pick(sawn),x,y,z+s*.03*k.roll(),l/m-.05,.52,.24,{rz:a.tilt(x)},.045))
  }
  // A string course carries the balustrade, and the drips hang from it.
  const c=Math.round(l/1.9)
  for(let i=0;i<c;i++){const x=a.west+(i+.5)*l/c;k.as({gloss:.4,cap:.5},()=>k.block(shade,x,a.top(x)-.32,z+s*.12,l/c-.03,.27,.52,{rz:a.tilt(x)},.06))
   if(a.under(x)>a.bed(x)+1&&k.roll()>.35)k.within(x,a.top(x)-.3,z+s*.3,{ry:PI/2},()=>icicles(k,0,0,0,4,.2,.75))}
 }
 // Frozen spray where the arch stands in the water.
 for(const e of sides)for(const s of sides){
  let x=e<0?a.west:a.east;while(a.under(x)<-1.2&&abs(x-(e<0?a.west:a.east))<14||a.bed(x)>-1.3&&abs(x-(e<0?a.west:a.east))<14)x-=e*.3
  k.as({gloss:.8,cap:.4},()=>{for(let i=0;i<5;i++)k.prism(k.pick(sawn),x+(i-2)*.42,-2.6,s*(face+.2),.3,.1,1.5+.7*k.roll(),5,{ry:i,rx:s*.12},.04,.1)})
 }
}
function path(k:Mason,a:Arch){
 const n=Math.round((a.east-a.west)/.92)
 for(let i=-3;i<n+3;i++){
  const x=a.west+(i+.5)*(a.east-a.west)/n,cuts=i%2?[-1.35,-.2+.3*k.roll(),1.35]:[-1.35,-.55+.2*k.roll(),.4+.2*k.roll(),1.35]
  for(let j=1;j<cuts.length;j++){
   // Now and then a flag is still under the snow.
   if(k.roll()<.14)continue
   const p=cuts[j-1]!,q=cuts[j]!,z=(p+q)/2
   k.as({gloss:.5,cap:.12},()=>k.tile(k.pick([0xc3e6f5,0xb0dcf0,0xd2eefa]),x,a.top(x)-.03*abs(z)/1.2+.022,z,.8+.06*k.roll(),q-p-.09,{rz:a.tilt(x),ry:(k.roll()-.5)*.05},.05))
  }
 }
}
function balustrade(k:Mason,a:Arch){
 const l=a.east-a.west,n=Math.round(l/2.9),z=bridgeHalf+.27
 for(const s of sides)for(let i=0;i<n;i++){
  const p=a.west+l*i/n,q=a.west+l*(i+1)/n,line=Array.from({length:5},(_,j):P3=>{const x=p+(q-p)*j/4;return [x,a.top(x)+.72,s*z]})
  if(i){
   k.as({gloss:.6,glow:.05},()=>k.prism(sawn[i%4]!,p,a.top(p)-.08,s*z,.23,.19,1.02,6,{},.04))
   k.steady(.01,()=>k.lathe(snow,p,a.top(p)+.91,s*z,[[0,0],[.21,0],[.24,.06],[.18,.17],[.07,.23],[0,.24]],9))
  }
  k.as({gloss:.6,glow:.05},()=>{
   k.sweep(sawn[1]!,line,()=>.085,4,6)
   for(let j=1;j<6;j++){const x=p+(q-p)*j/6;k.lathe(sawn[j%3]!,x,a.top(x)-.06,s*z,[[.1,0],[.055,.15],[.085,.38],[.045,.62],[.07,.76]],6)}
  })
  // Snow that settled on the rail, thicker in places.
  k.steady(.01,()=>k.sweep(snow,line.map(([x,y,w],j):P3=>[x,y+.075,w+.01*(j%2)]),u=>.075+.03*sin(u*9+i*2),6,6))
 }
}
function pillars(k:Mason,a:Arch,e:number){
 const x=e<0?a.west:a.east,y=a.top(x)
 for(const s of sides){
  const z=s*(bridgeHalf+.42)
  k.as({gloss:.6,glow:.05,cap:.2},()=>{
   k.block(sawn[1]!,x,y-1.9,z,1.02,2.22,1.02,{ry:.04*s},.08);k.block(sawn[0]!,x,y+.34,z,.78,.56,.78,{ry:-.06},.07);k.block(sawn[2]!,x,y+.92,z,.7,.52,.7,{ry:.05},.07)
  })
  k.as({cap:1},()=>k.block(shade,x,y+1.45,z,.94,.16,.94,{},.05))
  // A light frozen into the crown.
  k.as({glow:1,gloss:.7},()=>k.prism(0xe2f8ff,x,y+1.6,z,.19,.14,.62,6,{},.05,.05))
  k.as({gloss:.8,glow:.12},()=>{for(let i=0;i<5;i++){const t=i*tau/5+.3;k.prism(sawn[i%4]!,x+.27*sin(t),y+1.58,z+.27*cos(t),.09,.06,.5+.2*k.roll(),5,{rx:-.2*cos(t),rz:.2*sin(t),ry:t},.03,.08)}})
  // Both lie on the bank itself, which falls away beside the path.
  const land=(u:number,w:number)=>bedUnder(a.seed,u,a.z+w)
  k.steady(.01,()=>{for(let i=0;i<5;i++){const u=x+(k.roll()-.5)*.9,w=z+s*.4+(k.roll()-.5)*.6;k.orb(snow,u,land(u,w)+.04,w,[.42,.24,.36],9)}})
  crystals(k,x+e*.95,land(x+e*.95,z+s*.3)-.12,z+s*.3,1.15,5)
 }
}
