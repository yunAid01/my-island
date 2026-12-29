import * as T from 'three'
import {railJoiner,hoop,turned,star,cut} from '../../island-rail/parts.ts'
import {bounceShape,seesawShape} from '../../../world/build/rides.ts'
import {moving} from './moving.ts'

const white=0xfff6e6,coral=0xee7763,oak=0xd9a56e,dark=0x8a5c3c,gold=0xf0b94a,mint=0x86c9b5,steel=0x66727c,tau=Math.PI*2
export function seesawModel(){
 const k=railJoiner(1039),root=new T.Group(),{half,pivot}=seesawShape
 for(const s of [-1,1]){k.tube(coral,.075,[[-.5,-.25,s*.3],[-.12,pivot-.12,s*.27],[0,pivot-.04,s*.27],[.12,pivot-.12,s*.27],[.5,-.25,s*.3]],8);k.ball(gold,0,pivot-.04,s*.37,.075)}
 k.pole(steel,0,pivot-.04,0,.05,.72,{rx:Math.PI/2});k.box(dark,0,.02,0,1.2,.1,.9)
 // Half buried tyres take the bump at each end.
 for(const s of [-1,1])hoop(k,0x4a4650,s*(half+.12),.02,0,.24,.085,undefined,Math.PI)
 root.add(k.bake('isle-work-seesaw'))
 const p=railJoiner(1049)
 p.box(oak,0,.02,0,half*2+.72,.1,.44,undefined,.03);p.box(mint,0,.08,0,1.3,.03,.3)
 for(const s of [-1,1]){
  p.box(s<0?coral:gold,s*half,.095,0,.58,.05,.46,undefined,0);p.box(white,s*(half+.3),.095,0,.05,.06,.46)
  p.tube(steel,.03,[[s*(half-.52),.06,-.16],[s*(half-.52),.4,-.16],[s*(half-.52),.4,.16],[s*(half-.52),.06,.16]],6)
 }
 root.add(moving('plank',0,p.bake('isle-seesaw-plank')));return root
}
export function bounceModel(){
 const k=railJoiner(1051),root=new T.Group(),{r,mat}=bounceShape,n=12
 for(let i=0;i<6;i++){const a=(i+.5)/6*tau,s=Math.sin(a),c=Math.cos(a);k.pole(steel,s*(r-.12),mat/2-.2,c*(r-.12),.06,mat+.3);k.ball(0x4a4650,s*(r-.12),.03,c*(r-.12),.11,.07,.11)}
 turned(k,0x3f5f86,0,0,0,[[0,mat-.05],[r-.38,mat-.05],[r-.38,mat],[0,mat]],36);k.within(0,mat+.001,0,{rx:-Math.PI/2},()=>cut(k,0xffd76b,star(.95,.5),0,.012,0))
 hoop(k,white,0,mat+.004,0,1.42,.02,{rx:Math.PI/2});hoop(k,steel,0,mat-.02,0,r-.12,.07,{rx:Math.PI/2})
 // The padded edge, in turns of two colours.
 for(let i=0;i<n;i++){const g=new T.TorusGeometry(r-.18,.17,8,5,tau/n);g.scale(1,1,.55);k.put(g,i%2?coral:white,0,mat+.03,0,{rx:Math.PI/2,ry:0,rz:i*tau/n},0);g.dispose()}
 for(const s of [-1,1])k.box(oak,s*.3,.25,r+.02,.07,.85,.07,{rx:-.3});for(const y of [.12,.4])k.box(oak,0,y,r+.12-(y*.28),.62,.06,.17)
 root.add(k.bake('isle-work-bounce'));return root
}
