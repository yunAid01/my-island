import type * as T from 'three'
import {shipDetail} from './tall-ship-detail.ts'
import {clothYard} from './tall-ship-cloth.ts'
import {buildHull,hullLines,sheet,yard,type Band,type V} from '../boats/boat-form.ts'
import {group} from '../pets/toys.ts'

// The harbour's old trader: a round-bellied three-master with cream sails and a
// wave on the main course. Built at launch size, then scaled up to full length.
const cream=0xfff3d9,navy=0x274d7d,gold=0xe5ad45,oak=0x9b613a,dark=0x6b4128,red=0xd95f4b,sky=0x5fa5d8
const lines={length:6,beam:1.95,draft:.55,free:.62,sheer:.42,transom:.72,rake:.42}
const l=hullLines(lines)
type Ship=ReturnType<typeof yard>
// The yards are swung round to catch a wind from the quarter, which also turns
// the sails towards the quay.
const swing=.72,braced=(x:number,y:number,z:number,out:number):V=>[x*Math.cos(swing)+out*Math.sin(swing),y,z-x*Math.sin(swing)+out*Math.cos(swing)]
// A square sail filled from behind: its yard is straight, its foot is cut in.
function squareSail(y:Ship,cloth:ReturnType<typeof clothYard>,z:number,top:number,foot:number,wide:number,low:number,mark=false){
 const belly=.36*(top-foot)
 const at=(u:number,v:number):V=>{const s=v*2-1,w=(low+(wide-low)*u)/2,arch=.1*(top-foot)*(1-u)*(1-s*s);return braced(s*w,foot+(top-foot)*u+arch,z,.07+belly*Math.sin(Math.PI*Math.min(1,u*.82+.12))*(1-s*s*.55))}
 cloth.sail(mark?36:14,mark?32:18,at,(px,h,pz)=>{const x=px*Math.cos(swing)-(pz-z)*Math.sin(swing)
  if(mark){const v=(h-foot)/(top-foot);if(Math.abs(v-.5-.11*Math.sin(x*6.2))<.085)return sky;if(Math.abs(v-.32-.11*Math.sin(x*6.2+.9))<.045)return navy}
  return Math.abs((x*3.4+50)%1-.5)>.47?0xead9b4:cream
 },mark)
 y.tube(dark,[braced(-wide*.56,top+.02,z,.05),braced(0,top+.04,z,.06),braced(wide*.56,top+.02,z,.05)],.034,7)
 for(const s of [-1,1]){const u=Math.max(.08,Math.min(.92,(z-.45+3)/6));y.tube(0xd7bf90,[at(0,s<0?0:1),[s*(l.half(u)-.06),l.rim(u)+.025,l.z(u,1)]],.009,4)}
}
export function tallShip(parent:T.Object3D){
 const y=yard(),cloth=clothYard(),line=(o:number)=>(u:number)=>o+lines.sheer*u**2.2*.85
 const bands:Band[]=[[0x7a3f38,()=>-.12],[navy,line(.2)],[gold,line(.27)],[oak,line(.48)],[gold,line(.53)],[cream,u=>l.rim(u)]]
 buildHull(y,lines,bands,0xc48e58,0xd2a265,0x8a5a37,.42,dark,.055)
 // Raised quarterdeck and forecastle follow the hull's own outline.
 const castle=(from:number,to:number,high:number)=>{
  const edge=(u:number,s:number,h:number):V=>[s*(l.half(u)-.015),l.rim(u)+h,l.z(u,1)]
  for(const s of [-1,1])y.put(sheet(10,3,(a,v)=>edge(from+(to-from)*a,s,high*v)),(_x,h)=>h>l.rim(from)+high*.72?gold:cream)
  y.put(sheet(10,8,(a,v)=>{const u=from+(to-from)*a;return [(v*2-1)*(l.half(u)-.02),l.rim(u)+high*.86,l.z(u,1)]}),0xc99558)
  for(const u of [from,to])y.put(sheet(3,8,(a,v)=>[(v*2-1)*(l.half(u)-.02),l.rim(u)+high*a,l.z(u,1)]),oak)
  for(const s of [-1,1])y.tube(dark,[0,.25,.5,.75,1].map(a=>edge(from+(to-from)*a,s,high+.01)),.035)
 }
 castle(.0,.27,.62);castle(.8,.955,.24);shipDetail(y,lines)
 // Stern gallery: three lit windows under a carved shell board.
 const back=l.z(0,1)-.03
 for(let i=-1;i<=1;i++){y.slab(gold,[i*.38,l.rim(0)+.24,back],[.32,.4,.06],.03);y.slab(0xffdf95,[i*.38,l.rim(0)+.24,back-.03],[.23,.31,.05],.02);y.slab(gold,[i*.38,l.rim(0)+.24,back-.055],[.025,.31,.03],.01)}
 for(let i=-3;i<=3;i++)y.tube(gold,[[0,l.rim(0)-.18,back-.02],[i*.17,l.rim(0)-.02-.012*i*i,back-.04]],.03,6)
 for(const s of [-1,1])for(const u of [.33,.45,.57,.69]){y.ring(gold,.085,.024,[s*(l.wide(u,.46)+.004),.46+.2*u*u,l.z(u,.75)],[0,Math.PI/2,0]);y.lathe(0x23344f,[[0,0],[.075,0],[.075,.02],[0,.025]],[s*l.wide(u,.46)-s*.005,.46+.2*u*u,l.z(u,.75)],[0,0,-s*Math.PI/2],12)}
 // Three masts with their tops, the bowsprit and a gilded wave for a figurehead.
 const masts=[[-1.95,3.9],[-.15,4.75],[1.55,4.15]] as const
 for(const [z,high] of masts){
  y.lathe(dark,[[.085,.35],[.07,2],[.04,high],[0,high]],[0,0,z],undefined,10)
  y.lathe(oak,[[.07,0],[.17,.09],[.19,.2],[.17,.2],[.15,.1],[0,.05]],[0,high*.66,z],undefined,14)
  y.lathe(gold,[[0,0],[.05,.03],[.05,.09],[0,.12]],[0,high,z],undefined,10)
  for(const s of [-1,1]){
   for(const d of [-.28,0,.28]){
    const u=Math.max(.035,Math.min(.92,(z+d-.12+3)/6))
    y.tube(0x5b4636,[[s*(l.half(u)-.035),l.rim(u)+.025,l.z(u,1)],[s*.05,high*.68,z]],.011,4)
   }
   for(let j=1;j<6;j++){
    const t=j/7,end=(d:number):V=>{const u=Math.max(.035,Math.min(.92,(z+d-.12+3)/6));return [s*((l.half(u)-.035)*(1-t)+.05*t),(l.rim(u)+.025)*(1-t)+high*.68*t,l.z(u,1)*(1-t)+z*t]}
    y.tube(0x5b4636,[end(-.28),end(.28)],.007,3)
   }
  }
 }
 squareSail(y,cloth,1.55,2.55,1.32,1.75,1.95);squareSail(y,cloth,1.55,3.65,2.68,1.2,1.65)
 squareSail(y,cloth,-.15,2.95,1.35,2.05,2.25,true);squareSail(y,cloth,-.15,4.2,3.08,1.4,1.9)
 // Mizzen: one fore-and-aft sail on a slanting yard.
 cloth.sail(16,14,(u,v)=>{const w=1-u*.72;return [.16*Math.sin(Math.PI*v)*Math.sin(Math.PI*(u*.8+.1)),1.75+1.75*u+.3*v*(1-u),-1.95-.04-w*1.35*v]},(_,h)=>h>1.9&&h<2.02?sky:cream)
 y.tube(dark,[[0,1.72,-1.9],[0,2.02,-3.35]],.032);y.tube(dark,[[0,3.42,-1.8],[0,3.62,-2.5]],.028)
 const tip:V=[0,1.72,4.15]
 y.tube(dark,[[0,1.02,2.6],[0,1.4,3.4],tip],.05)
 for(const [a,b,c] of [[tip,[0,1.45,2.2],[0,3.5,1.62]],[[0,1.45,3.55],[0,1.3,1.95],[0,2.6,1.62]]] as const){
  const [p,q,r]=[a,b,c] as [V,V,V]
  cloth.sail(14,10,(u,v)=>[.13*Math.sin(Math.PI*v)*Math.sin(Math.PI*Math.min(.98,u+.08)),...[1,2].map(i=>(p[i]!*(1-v)+q[i]!*v)*(1-u)+r[i]!*u)] as unknown as V,cream)
  y.tube(0xd7bf90,[p,r],.011,4)
 }
 y.tube(0xd7bf90,[[0,4.1,1.55],[0,4.7,-.15],[0,3.85,-1.95]],.01,4)
 y.tube(gold,[[0,.62,3.05],[0,.95,3.36],[0,1.32,3.38],[0,1.42,3.18],[0,1.28,3.07],[0,1.2,3.16]],.075,8)
 for(const [z,high,c] of [[-1.95,3.95,red],[-.15,4.8,red],[1.55,4.2,sky]] as const)y.put(sheet(3,12,(u,v)=>[.06*Math.sin(v*7),high+.02+(u-.5)*.26*(1-v),z-.04-v*.85]),c)
 const root=group(parent),mesh=y.launch(root,.72),sails=cloth.launch(root)
 mesh.name='tall-ship';sails.name='tall-ship-cloth';root.scale.setScalar(2.35)
 // Each sail remains pinned to its yard/rig. Only its interior drifts.
 // Grouped geometry remains two draw calls; the nearby harbour tick limits updates.
 return root
}
