import * as T from 'three'
import {benches,benchLong} from '../../world/cruise/timetable.ts'
import {planters} from '../../world/cruise/stroll.ts'
import {hullLines,sheet,yard,type V} from '../boats/boat-form.ts'
import {raised,sun} from './decks.ts'
import {paint} from './paint.ts'

type Yard=ReturnType<typeof yard>
const {PI,sin,cos}=Math
// Two raked funnels with the island's pig-nose badge.
export function funnels(y:Yard,bulbs:Yard){
 for(const [z,size] of [[1.7,1],[-3.1,1]] as const){
  const high=3.5*size,wide=1.02*size,lean=.2,skin=(from:number,to:number,out:number,color:number)=>y.put(sheet(2,28,(q,k)=>{const h=from+(to-from)*q,a=k*PI*2;return [(wide+out)*.86*cos(a),sun+h,z-h*lean+(wide+out)*1.22*sin(a)]}),color)
  y.slab(paint.white,[0,sun+.22,z],[2.5,.5,3.5],.16);y.slab(paint.gold,[0,sun+.5,z],[2.56,.08,3.56],.04)
  skin(.4,high*.62,0,paint.red);skin(high*.62,high*.8,.015,paint.cream);skin(high*.8,high,0,paint.navy);skin(high-.06,high+.08,.07,paint.gold)
  y.put(sheet(1,28,(q,k)=>{const a=k*PI*2;return [wide*.84*cos(a)*q,sun+high-.02,z-high*lean+wide*1.2*sin(a)*q]}),0x2b2f38)
  for(const s of [-1,1]){
   const h=high*.4,x=s*(wide*.86+.02),c=z-h*lean
   y.put(new T.CylinderGeometry(.56,.56,.09,26),paint.cream,[x,sun+h,c],[0,0,PI/2]);y.ring(paint.gold,.56,.05,[x+s*.03,sun+h,c],[0,PI/2,0])
   const nose=new T.SphereGeometry(1,18,12);nose.scale(.1,.27,.36);y.put(nose,0xf4a3a8,[x+s*.07,sun+h-.04,c])
   for(const d of [-1,1]){const dot=new T.SphereGeometry(1,8,6);dot.scale(.04,.09,.055);y.put(dot,0xb4596a,[x+s*.155,sun+h-.04,c+d*.13]);y.put(new T.ConeGeometry(.13,.2,8),0xf4a3a8,[x+s*.06,sun+h+.33,c+d*.27],[d*.5,0,0])}
  }
  // Air scoops with red mouths at the foot of each funnel.
  for(const s of [-1,1]){y.lathe(paint.white,[[.15,0],[.15,.75],[.2,.8]],[s*1.72,sun,z+1.35],undefined,12);y.put(new T.SphereGeometry(.27,14,10),paint.white,[s*1.72,sun+.98,z+1.38]);y.put(new T.CylinderGeometry(.2,.2,.08,14),paint.red,[s*1.72,sun+.99,z+1.62],[PI/2,0,0])}
  bulbs.put(new T.SphereGeometry(.09,8,6),undefined,[0,sun+high+.2,z-high*lean+1.1])
 }
}
export function trimmings(y:Yard,panes:Yard,bulbs:Yard,lines:ReturnType<typeof hullLines>){
 // Foremast on the bow and mainmast behind the wheelhouse, with signal flags.
 const fore:V=[0,2.4,12.4],main:V=[0,sun+2.6,5.6]
 y.lathe(paint.oak,[[.13,0],[.07,6.6],[0,6.65]],fore,undefined,10);y.lathe(paint.oak,[[.12,0],[.06,4.3],[0,4.35]],main,undefined,10)
 y.tube(paint.oak,[[-1.1,main[1]+2.7,main[2]],[1.1,main[1]+2.7,main[2]]],.04,6)
 for(const m of [fore,main]){const h=m===fore?6.75:4.45;y.put(new T.SphereGeometry(.11,10,8),paint.gold,[0,m[1]+h,m[2]])}
 // Strings of warm bulbs from bow to stern over masts and funnels.
 const stern:V=[0,sun+1.5,-15.1],bow:V=[0,lines.rim(1)-raised+.5,lines.z(1,1)-.2],tops:V[]=[bow,[0,fore[1]+6.4,fore[2]],[0,main[1]+4.1,main[2]],[0,sun+3.75,-2.3],stern],flags=[paint.red,paint.gold,paint.teal,paint.cream,paint.navy]
 tops.slice(1).forEach((b,i)=>{
  const a=tops[i]!,l=Math.hypot(b[1]-a[1],b[2]-a[2]),n=Math.round(l/.85),at=(k:number):V=>[0,a[1]+(b[1]-a[1])*k-.07*l*sin(PI*k),a[2]+(b[2]-a[2])*k]
  y.tube(paint.dark,Array.from({length:9},(_,j)=>at(j/8)),.018,4)
  for(let j=1;j<n;j++){const p=at(j/n);if(j%2)bulbs.put(new T.SphereGeometry(.1,8,6),undefined,[0,p[1]-.1,p[2]]);else{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,-.24,0,0,.24,0,-.52,0],3));g.computeVertexNormals();y.put(g,flags[(i*3+j)%5]!,p)}}
 })
 // Lifeboats under curved davits, two a side, outside the promenade.
 for(const s of [-1,1])for(const z of [3.9,-.6,-5.1]){
  const x=s*3.74,h=sun-.55,part=(from:number,to:number,color:number)=>{const g=new T.SphereGeometry(1,18,3,0,PI*2,from,to-from);g.scale(.56,.62,1.6);y.put(g,color,[x,h,z])}
  part(PI/2,1.95,paint.white);part(1.95,PI,paint.red);const cover=new T.SphereGeometry(1,18,8,0,PI*2,0,PI/2);cover.scale(.57,.27,1.61);y.put(cover,0xf0a13c,[x,h,z])
  y.tube(paint.rope,[[x,h+.02,z-1.6],[x+s*.58,h-.02,z],[x,h+.02,z+1.6]],.035,5)
  for(const d of [-1.05,1.05])y.tube(paint.white,[[s*3.1,sun+.02,z+d],[s*3.12,sun+.72,z+d],[s*3.45,sun+1.02,z+d],[x,sun+.92,z+d],[x,h+.1,z+d]],.05,6)
 }
 // The wheelhouse: a wheel behind the glass, side wings and running lights.
 for(const s of [-1,1]){y.slab(paint.white,[s*2.95,sun+.5,6.6],[1,1,1.1],.12);y.slab(paint.oak,[s*2.95,sun+1.04,6.6],[1.06,.09,1.16],.04);bulbs.put(new T.SphereGeometry(.13,8,6),undefined,[s*3.36,sun+1.24,6.6])}
 y.ring(paint.gold,.5,.05,[0,sun+1.2,7.72],[0,0,0])
 terrace(y,panes,bulbs)
 // Foredeck: bollards, a hatch and the anchor winch.
 for(const s of [-1,1])for(const z of [11,13.6])y.lathe(0x39424d,[[.17,0],[.13,.1],[.13,.34],[.2,.42],[0,.46]],[s*(z>12?.95:1.75),2.36,z],undefined,12)
 y.slab(paint.oak,[0,2.55,10.9],[1.5,.34,1.1],.06);y.put(new T.CylinderGeometry(.26,.26,1.1,14),0x39424d,[0,2.72,13.9],[0,0,PI/2])
 // Stern flag.
 y.tube(paint.oak,[[0,sun+.02,-14.95],[0,sun+2,-15.5]],.05,6);for(const [i,c] of [paint.teal,paint.cream,paint.red].entries())y.put(sheet(1,10,(a,b)=>[.09*sin(b*7),sun+1.15+(i+a)*.24,-15.4-(i+a)*.06-b*1.25]),c)
}
// Where passengers sit: benches facing the island, parasols, planters, a small
// round pool and a striped awning toward the funnels.
function terrace(y:Yard,panes:Yard,bulbs:Yard){
 for(const [n,b] of [benches.slice(0,2),benches.slice(2)].entries()){
  const z=(b[0]!.z+b[1]!.z)/2,x=b[0]!.x,seat=sun+.62,long=benchLong[n]!
  for(let i=0;i<4;i++)y.put(new T.BoxGeometry(.16,.09,long),i%2?0xe5b57d:0xd59d64,[x-.27+i*.18,seat-.05,z])
  for(let i=0;i<3;i++)y.put(new T.BoxGeometry(.07,.16,long),i%2?0xe5b57d:0xd59d64,[x-.44-.03*i,seat+.22+i*.2,z])
  for(const d of [.2-long/2,long/2-.2]){y.tube(paint.navy,[[x+.3,sun,z+d],[x+.24,seat-.1,z+d],[x-.36,seat-.1,z+d],[x-.36,sun,z+d]],.045,6);y.tube(paint.navy,[[x-.34,seat-.1,z+d],[x-.55,seat+.75,z+d]],.045,6);y.tube(paint.gold,[[x-.42,seat+.3,z+d],[x+.1,seat+.32,z+d],[x+.28,seat-.08,z+d]],.035,6)}
 }
 // Round table and parasol on the other side.
 for(const [z,c] of [[-13,paint.red],[-9.4,paint.teal]] as const){
  y.lathe(paint.white,[[.3,0],[.06,.08],[.06,2.5],[0,2.55]],[-1.75,sun,z],undefined,12);y.lathe(paint.oak,[[0,.72],[.66,.72],[.68,.78],[0,.8]],[-1.75,sun,z],undefined,22)
  y.put(sheet(5,40,(q,k)=>{const a=k*PI*2,r=1.45*q;return [r*cos(a),sun+2.62-.55*q**1.6-(q>.98?.06*Math.abs(sin(a*10)):0),r*sin(a)]}),(px,_h,pz)=>Math.floor((Math.atan2(pz,px)/PI+1)*5+.001)%2?c:paint.cream,[-1.75,0,z])
  for(const a of [.6,2.7,4.8]){y.lathe(c,[[0,0],[.24,0],[.2,.4],[.27,.46],[0,.5]],[-1.75+1.05*cos(a),sun,z+1.05*sin(a)],undefined,14)}
 }
 y.lathe(paint.white,[[1.02,0],[1.1,.06],[1.1,.4],[.94,.46],[.9,.34],[.9,.3]],[-1.3,sun,-5.95],undefined,30);y.put(new T.CylinderGeometry(.92,.92,.04,30),0x7fd8e2,[-1.3,sun+.33,-5.95])
 for(const [x,z] of planters){y.lathe(paint.teal,[[.24,0],[.32,.42],[.36,.46],[0,.44]],[x,sun,z],undefined,14);for(let i=0;i<7;i++)y.put(new T.SphereGeometry(.15,8,6),i%3?0x4f9b51:[0xff8fae,0xffd55f,0xfff6ec][i%2]!,[x+.17*cos(i*.9),sun+.56+.06*(i%3),z+.17*sin(i*.9)])}
 // Lamp posts at the four corners of the terrace.
 for(const x of [-3.05,3.05])for(const z of [-14.1,-8.4])if(Math.abs(x)>0){y.tube(paint.navy,[[x,sun,z],[x,sun+1.9,z]],.045,6);bulbs.put(new T.SphereGeometry(.17,10,8),undefined,[x,sun+2.05,z])}
 panes.put(new T.BoxGeometry(.01,.01,.01),undefined,[0,sun-.5,0])
}
