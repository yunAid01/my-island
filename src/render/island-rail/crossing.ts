import * as T from 'three'
import {brass,cream,darkOak,hoop,iron,oak,red,stone,turned,railJoiner} from './parts.ts'
import {railTop} from './track.ts'

const near=2.35,post=1.95,armLength=3.55,closed=-.02,open=1.47
const lampOff=0x7c2f2b
function boards(){
 const k=railJoiner(31)
 // Planks fill the four-foot and ramp down to the path on both sides.
 for(let i=0;i<8;i++){
  const x=(i-3.5)*.42
  k.box(i%3?oak:0x8b5a38,x,railTop-.05,0,.4,.1,.98,undefined,.08)
  for(const s of [-1,1])k.box(i%3?oak:0x8b5a38,x,railTop-.12,s*1.2,.4,.1,1.02,{rx:s*.16},.08)
 }
 for(const s of [-1,1])k.box(darkOak,0,railTop-.02,s*.47,3.4,.05,.07)
 return k.bake('crossing-boards')
}
// The keeper's post: stone foot, turned column, bell under a little tiled hat.
function column(){
 const k=railJoiner(37)
 for(const s of [-1,1])k.within(s*post,0,s*near,{ry:s>0?0:Math.PI},()=>{
  turned(k,stone,0,0,0,[[.36,-.2],[.36,.16],[.3,.24],[.2,.26]],12);turned(k,cream,0,.26,0,[[.13,0],[.1,.12],[.1,1.98],[.14,2.06]],14)
  for(const y of [.5,1.5])hoop(k,red,0,y,0,.108,.032,{rx:Math.PI/2})
  // Lamp board with two hooded eyes, facing the walker.
  k.box(iron,0,1.8,.13,.86,.09,.06);for(const e of [-1,1]){k.pole(iron,e*.29,1.8,.17,.165,.1,{rx:Math.PI/2});hoop(k,cream,e*.29,1.8,.225,.15,.02);hoop(k,iron,e*.29,1.8,.26,.165,.03,undefined,Math.PI)}
  // Crossed boards.
  for(const e of [-1,1])k.box(e>0?cream:0xf6e3bd,0,2.36,.03+e*.025,1.02,.17,.04,{rz:e*.62});for(const e of [-1,1])for(const f of [-1,1])k.box(red,e*.36,2.36+f*e*.257,.03+f*.025+.022,.17,.172,.012,{rz:f*.62})
  // The bell hangs from a bracket inside the hat.
  k.pole(iron,0,2.72,0,.025,.6);for(let i=0;i<6;i++)k.within(0,3.02,0,{ry:i*Math.PI/3},()=>k.box(i%2?0xc8543f:0xb64836,0,0,.17,.27,.05,.36,{rx:.62},.05))
  k.ball(brass,0,3.16,0,.06);turned(k,brass,0,2.64,0,[[0,.26],[.06,.25],[.1,.16],[.12,.05],[.17,0],[.145,0]],14);k.ball(iron,0,2.63,0,.035)
  // Winding box and wheel at the foot of the arm.
  k.box(0x3f6f62,0,.82,-.02,.34,.46,.3);k.box(brass,0,1.06,-.02,.38,.04,.34);hoop(k,brass,.2,.82,-.02,.13,.018,{ry:Math.PI/2})
  k.pole(iron,.0,.97,.2,.075,.24,{rx:Math.PI/2})
 })
 return k.bake('crossing-posts')
}
function arm(){
 const k=railJoiner(41),n=9
 for(let i=0;i<n;i++)k.box(i%2?cream:red,.14+(i+.5)*armLength/n,0,0,armLength/n+.002,.13-.004*i,.07-.002*i,undefined,.01)
 k.box(iron,-.32,0,0,.62,.1,.08);k.pole(iron,-.62,-.02,0,.19,.2,{rx:Math.PI/2});k.pole(brass,-.62,-.02,0,.06,.23,{rx:Math.PI/2});k.pole(brass,0,0,.06,.07,.08,{rx:Math.PI/2})
 // A fringe of little pennants hangs below the bar.
 for(let i=0;i<10;i++){const x=.42+i*.33,s=new T.Shape();s.moveTo(-.1,0);s.lineTo(.1,0);s.lineTo(0,-.2);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false});k.put(g,[0xf2b84b,0xfbf0d9,0x5fa69a][i%3]!,x,-.05,0);g.dispose()}
 k.ball(brass,armLength+.16,0,0,.06)
 const mesh=k.bake('crossing-arm');mesh.receiveShadow=false;return mesh
}
// A path crosses along z, the line runs along x. `shut` goes from 0, arms up,
// to 1, arms down; the bell and lamps answer to it by themselves.
export function levelCrossing(){
 const root=new T.Group();root.name='level-crossing';root.add(boards(),column())
 const first=arm(),arms=[first,new T.Mesh(first.geometry,first.material)],eyes=[0,1].map(()=>new T.MeshStandardMaterial({color:lampOff,emissive:0xff3b22,emissiveIntensity:0,roughness:.35}))
 arms.forEach((m,i)=>{const s=i?-1:1,hinge=new T.Group();m.castShadow=true;m.name='crossing-arm-'+i;hinge.position.set(s*post,.97,s*(near+.2));hinge.rotation.y=s>0?Math.PI:0;hinge.add(m);root.add(hinge)})
 const pupil=new T.SphereGeometry(.125,12,8).scale(1,1,.45)
 for(const s of [-1,1])for(const e of [0,1]){const m=new T.Mesh(pupil,eyes[e]);m.position.set(s*post+(e?.29:-.29),1.8,s*(near+.22));root.add(m)}
 return {root,tick(t:number,shut:number){
  const a=T.MathUtils.clamp(shut,0,1),ease=a*a*(3-2*a),settle=a>.96?Math.sin(t*22)*.006*(1-(a-.96)/.04):0
  for(const m of arms)m.rotation.z=T.MathUtils.lerp(open,closed,ease)+settle
  eyes.forEach((m,i)=>m.emissiveIntensity=a>.02&&(Math.floor(t*2.4)+i)%2?2.1:0)
 }}
}
