import type * as T from 'three'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {along,crossings,islet,rest,restBenches,tower} from '../../world/homestead/lighthouse.ts'
import {atelierMesh} from '../atelier/atelier.ts'
import {lamps,lathe} from '../grand-station/kit.ts'
import {shoreRockGeometry,shoreRockShade} from '../land/shore-rock.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {batch,group} from '../pets/toys.ts'

// The two rocks the bridges stand on: boulders in the surf, a white picket fence
// with sea pinks round the top, and a paved resting place on the small one.
const cap=0xfff6e4,L=highlandLevel
type Rock={x:number,z:number,r:number}
const small:Rock=rest,great:Rock={x:tower.x,z:tower.z,r:islet}
/** Is this spot where a bridge comes in? */
const mouth=(x:number,z:number,room:number)=>crossings.some(b=>{const {s,w}=along(b,x,z);return s>-6&&s<b.long+6&&Math.abs(w)<b.half+room})
function boulders(k:Joiner,{x,z,r}:Rock,n:number){
 for(let i=0;i<n;i++){
  const a=i*2.399,d=r+2.3+(r*.18+1.1)*Math.abs(Math.sin(i*5.1)),u=x+d*Math.sin(a),v=z+d*Math.cos(a),w=(.8+1.3*Math.abs(Math.sin(i*3.7)))*(r>12?1.25:1)
  if(mouth(u,v,2))continue
  const y=-1.7+.7*Math.abs(Math.sin(i*2.1)),g=shoreRockGeometry(i,w,w*.72,w*.9)
  k.put(g,i%3?0x9c9088:0x857c7c,u,y,v,{ry:a},.05,p=>shoreRockShade(y,p,0,a));g.dispose()
 }
}
function fence(k:Joiner,garden:T.Group,{x,z,r}:Rock){
 const R=r-.5,n=Math.round(R*Math.PI*2/1.55),at=(i:number)=>{const a=i/n*Math.PI*2;return {a,u:x+R*Math.sin(a),v:z+R*Math.cos(a)}}
 for(let i=0;i<n;i++){
  const {a,u,v}=at(i),next=at(i+1);if(mouth(u,v,.75))continue
  k.pole(cap,u,L+.45,v,.08,.95);k.ball(i%2?0xffd9a0:cap,u,L+.98,v,.12)
  if(!mouth(next.u,next.v,.75))k.within((u+next.u)/2,L,(v+next.v)/2,{ry:Math.atan2(next.u-u,next.v-v)},()=>{for(const h of [.4,.74])k.box(cap,0,h,0,.05,.09,Math.hypot(next.u-u,next.v-v))})
  if(i%2){const m=atelierMesh('posy');m.position.set(x+(R-.75)*Math.sin(a),L,z+(R-.75)*Math.cos(a));m.rotation.y=i;garden.add(m)}
 }
}
// Where the light once stood: a round of paving, a bed of roses with a lamp in
// the middle, and two benches that look out to sea.
function restingPlace(k:Joiner,root:T.Group){
 const {x,z,paved,bed}=rest
 lathe(k,0xc9b79a,x,L-.3,z,[[0,0],[paved+.12,0],[paved+.12,.31],[paved,.33],[0,.33]],44)
 for(const [from,to,n] of [[bed,2.35,18],[2.35,3.35,26],[3.35,paved-.04,34]] as const)for(let i=0;i<n;i++){
  const a=(i+(n%4?.5:0))/n*Math.PI*2,r=(from+to)/2
  k.box([0xe6dac2,0xd9cab0,0xeadfca,0xd2c1a5][(i*3+n)%4]!,x+r*Math.sin(a),L+.02,z+r*Math.cos(a),2*Math.PI*r/n-.05,.06,to-from-.05,{ry:a},.05)
 }
 lathe(k,0xf0e3cb,x,L,z,[[bed-.24,0],[bed,0],[bed+.04,.36],[bed-.02,.44],[bed-.22,.44],[bed-.24,.3],[0,.3]],36)
 for(let i=0;i<54;i++){const a=i*2.399,r=(bed-.34)*Math.sqrt((i+.5)/54);k.ball(i%2?0x4f9150:0x76b35e,x+r*Math.sin(a),L+.42+.12*Math.sin(i),z+r*Math.cos(a),.2,.18,.2);k.ball([0xff8fab,0xfff4ea,0xf2607a,0xffd9a0][i%4]!,x+r*Math.sin(a+.1),L+.6+.12*Math.sin(i),z+r*Math.cos(a+.1),.11)}
 k.pole(0x33475c,x,L+1.7,z,.075,2.8);k.pole(0xeab54c,x,L+.62,z,.13,.12);k.pole(0x33475c,x,L+3.08,z,.22,.06);k.cone(0xd8332f,x,L+3.72,z,.34,.32);k.ball(0xeab54c,x,L+3.92,z,.07)
 lamps(root,0xffe6ae,[[x,L+3.34,z]],.24,.5,2.8)
 for(const b of restBenches)k.within(b.x,L+.04,b.z,{ry:b.yaw},()=>{
  for(const e of [-.72,.72]){k.box(0xf0e3cb,e,.2,0,.2,.4,.52,undefined,.04);k.box(0xb9814f,e,.62,-.27,.09,.62,.09,{rx:-.14})}
  for(let i=0;i<4;i++)k.box([0xc98f5c,0xd69c68][i%2]!,0,.43,-.2+i*.135,1.86,.07,.12)
  for(let i=0;i<3;i++)k.box([0xd69c68,0xc98f5c][i%2]!,0,.62+i*.15,-.25-i*.022,1.86,.12,.05,{rx:-.14})
 })
}
export function rocks(root:T.Group){
 const k=joiner(991),garden=group(root)
 boulders(k,small,34);boulders(k,great,58);fence(k,garden,small);fence(k,garden,great);restingPlace(k,root)
 batch(garden);root.add(k.bake('sea-rocks'))
}
