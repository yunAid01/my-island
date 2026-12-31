import * as T from 'three'
import {turned} from '../../island-rail/parts.ts'
import type {Joiner} from '../../parts/house-kit.ts'
import {rose,tulip,daisy} from '../../flowers/heads.ts'
import {bead,clipped,floret,garden,greens,leafage,painter,pebble,vec} from '../../parts/soft-shapes.ts'

const {sin,cos,abs,sign,PI}=Math,run=1.6,half=.25,tall=.93,deep=-.5
// The clipped outline of the hedge, from the lawn on one side over to the other.
// It repeats with every piece, so a long hedge shows no joint.
function outline(x:number,t:number){
 const a=(t*1.36-.18)*PI,c=cos(a),s=sin(a),l=(abs(c)**3.4+abs(s)**3.4)**(-1/3.4),w=2*PI*x/run
 const swell=1+.045*sin(w*2+t*5)+.03*sin(w*3-t*11)
 const o=vec(x,.44+(tall-.44)*l*s*swell,half*l*c*swell)
 return {o,out:vec(.12*cos(w*2+t*5),sign(s)*abs(l*s)**2.4*.9,sign(c)*abs(l*c)**2.4).normalize()}
}
export function hedge(k:Joiner){
 const p=painter(k),tone=greens({low:0x34682f,mid:0x4c8a3c,high:0x74b04c}),columns=8,rows=12
 const shade=(y:number)=>.62+.38*Math.min(1,Math.max(0,y/.75))
 // Both ends close in a shallow dome that a neighbour swallows whole.
 const rings=[[-.93,.55],[-.88,.86],...Array.from({length:columns+1},(_,i)=>[-run/2+i*run/columns,1]),[.88,.86],[.93,.55]] as [number,number][]
 const at=rings.map(([x,s])=>Array.from({length:rows+1},(_,j)=>{
  const {o,out}=outline(x,j/rows),edge=abs(x)>.81
  o.y=.42+(o.y-.42)*s;o.z*=s;if(edge)out.x=sign(x)*(1.6-s)
  return p.dot(o,out,tone(o.y),shade(o.y))
 }))
 for(let i=1;i<at.length;i++)for(let j=1;j<=rows;j++){const a=at[i-1]!,b=at[i]!;p.face(a[j-1]!,b[j-1]!,b[j]!,a[j-1]!,b[j]!,a[j]!)}
 for(const e of [0,at.length-1]){
  const ring=at[e]!,s=e?1:-1,m=p.dot(vec(s*.95,.5,0),vec(s,0,0),tone(.5),.9)
  for(let j=1;j<=rows;j++)p.face(...(e?[m,ring[j]!,ring[j-1]!]:[m,ring[j-1]!,ring[j]!]))
 }
 p.done()
 // Leaves run on below the lawn, so a hedge down a bank never shows its feet.
 k.box(0x3c6a33,0,deep/2+.06,0,1.64,-deep+.12,.42)
 const spots=[]
 for(let j=0;j<13;j++)for(let i=0;i<11;i++){
  const {o,out}=outline(((i+(j%2)*.5+.25)/11-.5)*run,(j+.5)/13)
  spots.push({o,out,t:o.y/tall*.72+out.y*.28})
 }
 for(const s of [-1,1])for(let i=0;i<13;i++){
  const r=.24*Math.sqrt((i+.5)/13),a=i*2.4
  spots.push({o:vec(s*(.94-r*.25),.5+r*1.7*sin(a),r*cos(a)),out:vec(s,sin(a)*r*1.6,cos(a)*r*2.4).normalize(),t:.45+.8*r*sin(a)})
 }
 leafage(k,spots,.2,.84)
 for(const [x,t] of [[-.62,.2],[-.3,.31],[.08,.16],[.5,.27],[.68,.52],[-.05,.55],[-.52,.68],[.3,.74],[-.18,.84],[.62,.8]] as const){const {o,out}=outline(x,t);floret(k,0xfff6ee,o.addScaledVector(out,.045),out,.05)}
}
// A thrown pot with a thick lip, on a saucer that sits in the grass.
export function pot(k:Joiner,c:number,r:number,h:number){
 turned(k,0xc97f5b,0,0,0,[[0,-.06],[r*1.02,-.06],[r*1.08,.02],[r*1.02,.045],[0,.045]],16)
 turned(k,c,0,0,0,[[r*.66,.03],[r*.76,.05],[r*.97,h*.72],[r*.99,h*.76],[r*1.13,h*.77],[r*1.17,h*.82],[r*1.16,h*.95],[r*1.1,h],[r*.96,h],[r*.92,h*.9]],16)
 turned(k,0x5f4030,0,0,0,[[r*.95,h*.9],[r*.5,h*.94],[0,h*.95]],10)
}
export function topiary(k:Joiner){
 pot(k,0xe39a72,.26,.38)
 for(const [r,y] of [[.215,.15],[.235,.21]] as const)turned(k,0xf6d9b8,0,y,0,[[r+.008,0],[r+.016,.014],[r+.014,.028]],16)
 k.tube(0x9a6a45,.04,[[0,.3,0],[.03,.44,.012],[-.02,.56,-.01],[0,.72,0]],7)
 for(let i=0;i<5;i++){const a=i*1.26+.3;bead(k,i%2?0x86bd58:0x6aa648,.14*cos(a),.38,.14*sin(a),.06,.04,.06,0)}
 clipped(k,0,1.01,0,.405,.135,{low:0x3f7f4e,mid:0x5fa35c,high:0x93c77a})
 for(let i=0;i<9;i++){const v=.72-i*.15,a=i*2.4+.5,q=Math.sqrt(1-v*v),out=vec(q*cos(a),v,q*sin(a));floret(k,i%3?0xfff6ee:0xffc2d0,vec(0,1.01,0).addScaledVector(out,.435),out,.05)}
}
export function planter(k:Joiner){
 const wood=0xd39a64,pale=0xe9bd88
 k.box(0x7c5336,0,.17,0,1.12,.42,.38)
 for(const s of [-1,1]){
  for(let j=0;j<2;j++){k.box([wood,0xdca873][j]!,0,.1+j*.165,s*.2,1.08,.15,.045,undefined,.06);k.box([0xdca873,wood][j]!,s*.565,.1+j*.165,0,.045,.15,.36,undefined,.06)}
  for(const e of [-1,1]){k.box(pale,s*.555,.17,e*.19,.09,.46,.09);bead(k,pale,s*.555,.42,e*.19,.055,.045,.055,1)}
  k.box(pale,0,.36,s*.205,1.02,.045,.075);k.box(pale,s*.565,.36,0,.075,.045,.3)
 }
 k.box(0x5f4030,0,.35,0,1.06,.05,.36)
 const colours=[0xf2607c,0xffc94a,0xfff3e6,0xf79ab4,0xb79cec]
 for(let i=0;i<11;i++){const x=-.45+i*.09,z=i%2?.085:-.08;clipped(k,x,.405,z,.075,.085,garden,.06)}
 for(let i=0;i<9;i++){
  const x=-.44+i*.11,z=[.09,-.07,.02][i%3]!,y=.56+.055*((i*2)%3),c=colours[(i*2)%5]!
  if(i%3===1)tulip(k,c,x,y+.06,z,.95)
  else if(i%3)k.within(x,y,z,{rx:-.7,ry:(k.roll()-.5)*.9},()=>daisy(k,c,0,0,0,.72))
  else rose(k,c,x,y-.02,z,.85)
  if(i%3!==1)k.pole(0x5c9a45,x,y-.09,z,.012,.2)
 }
}
export function steppingStone(k:Joiner){
 pebble(k,0xe5ddcd,0,0,.79,.75,.045)
 for(const [x,z,s] of [[.33,.22,1],[-.3,-.27,.8],[-.36,.12,.6]] as const)for(let i=0;i<3;i++)k.cone(i%2?0x86bd58:0x6aa648,x+(i-1)*.03,.045*s,z+.02*(i%2),.013,.12*s,{rz:(1-i)*.4})
}
