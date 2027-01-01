import * as T from 'three'
import {railJoiner} from '../../island-rail/parts.ts'
import {logShape} from '../../../world/build/works-more.ts'
import {moving} from './moving.ts'

const barkTone=0x8a5c40,sawn=0xe7c08c,tau=Math.PI*2,{r,high}=logShape
let hot:T.MeshBasicMaterial|undefined
// Flames give their own light; `transparent` also keeps them from casting a shadow.
const blaze=()=>hot??=new T.MeshBasicMaterial({name:'works-flame',vertexColors:true,transparent:true,opacity:.94})
export function campfireModel(){
 const k=railJoiner(1271),root=new T.Group()
 const ash=new T.CylinderGeometry(.62,.66,.34,20);k.put(ash,0x5a4f4b,0,-.12,0,undefined,.02);ash.dispose()
 for(let i=0;i<11;i++){const a=i/11*tau,g=new T.IcosahedronGeometry(1,1);g.scale(.2+.03*k.roll(),.17,.17);k.put(g,[0xb8b2a6,0xa7a196,0xc7c1b2][i%3]!,.62*Math.sin(a),.07,.62*Math.cos(a),{ry:a},.05);g.dispose()}
 for(let i=0;i<5;i++){const a=i/5*tau+.3;k.pole(i%2?barkTone:0x74492f,.2*Math.sin(a),.25,.2*Math.cos(a),.065,.62,{rx:.72*Math.cos(a),rz:-.72*Math.sin(a)},.1)}
 for(let i=0;i<4;i++)k.ball(0xff8a3c,.17*Math.sin(i*1.7),.09,.17*Math.cos(i*1.7),.09,.05,.08)
 // A sawn log on each side, flat on top, lying on two wedges.
 for(let i=0;i<4;i++){
  const a=Math.PI/4+i*tau/4
  k.within(r*Math.sin(a),0,r*Math.cos(a),{ry:a},()=>{
   const g=new T.CylinderGeometry(.245,.255,1.08,14).rotateZ(Math.PI/2);k.put(g,barkTone,0,high-.27,0,undefined,.05,(p)=>.9+.16*Math.sin(Math.atan2(p.y-high+.27,p.z)*9));g.dispose()
   k.box(sawn,0,high-.045,0,1.06,.05,.36,undefined,.03);for(const s of [-1,1]){k.pole(sawn,s*.545,high-.27,0,.2,.02,{rz:Math.PI/2});k.pole(0xc99a66,s*.556,high-.27,0,.11,.02,{rz:Math.PI/2});k.box(0x74492f,s*.34,-.02,0,.16,.2,.52)}
  })
 }
 // Marshmallows on sticks, a kettle on a flat stone, and spare firewood.
 k.within(-1.62,0,.05,{ry:.5},()=>{k.box(0xb8b2a6,0,.02,0,.52,.16,.4);k.ball(0x5f93b8,0,.24,0,.16,.14,.16);k.ball(0xf0b94a,0,.4,0,.035);k.tube(0x4a5560,.016,[[-.14,.3,0],[0,.52,0],[.14,.3,0]],5);k.tube(0x5f93b8,.03,[[.13,.22,0],[.24,.3,0],[.27,.36,0]],5)})
 k.within(1.6,-.02,-.05,{ry:1.3},()=>k.woodpile(barkTone,sawn,0,0))
 for(const s of [-1,1])k.within(s*.52,0,-.66,{ry:s*.5,rx:-.45},()=>{k.pole(0x9a6b46,0,.34,0,.014,.9);for(const y of [.72,.82])k.pole(0xfff8ee,0,y,0,.05,.075)})
 root.add(k.bake('isle-work-campfire'))
 for(let i=0;i<3;i++)root.add(moving('flame',i,flame(i)))
 return root
}
const built:T.Mesh[]=[]
function flame(i:number){
 if(built[i])return built[i]!.clone()
 const k=railJoiner(1277+i),tongue=(c:number,x:number,z:number,w:number,h:number)=>{const g=new T.LatheGeometry([[0,0],[.7,.08],[1,.26],[.82,.5],[.4,.78],[0,1]].map(([a,b])=>new T.Vector2(a!*w,b!*h)),9);k.put(g,c,x,0,z,undefined,0);g.dispose()}
 if(i===0){tongue(0xff7a2e,0,0,.27,.95)}else if(i===1){tongue(0xffa63a,.13,.05,.17,.66);tongue(0xff8a30,-.15,-.03,.15,.55)}else{tongue(0xffd65c,.02,.12,.17,.5);tongue(0xffc043,-.02,-.17,.13,.42)}
 const m=k.bake('isle-campfire-flame-'+i);(m as T.Mesh).material=blaze();return built[i]=m
}
