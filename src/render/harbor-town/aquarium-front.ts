import * as T from 'three'
import {joiner} from '../parts/house-kit.ts'
import {aquariumWindowSchool} from './aquarium-window-school.ts'
import {wallSign,type Kit} from '../shops/shop-room.ts'
import {whaleShark} from '../fishing/aquarium/aquarium-whale.ts'
import {archShape,archTrim,blue,brass,dome,lamps,stone,turned,type Lamps} from './masonry.ts'

// The great aquarium: one long low hall of white stone, a tiled dome over the
// big tank, and a wave of blue roof that rolls away to both sides.
const w=10,d=4.9,high=3.7
function waveRoof(k:Kit,s:number){
 // Three rolling crests, lower towards the end of the building.
 const steps=26,x0=4.1,x1=w+.35,top=(u:number)=>high+.35+1.35*(1-.55*u)*Math.abs(Math.sin(u*Math.PI*2.5+.35))**.8
 for(let i=0;i<steps;i++){
  const u=(i+.5)/steps,x=x0+(x1-x0)*u,a=top(i/steps),b=top((i+1)/steps),run=(x1-x0)/steps
  k.box([blue.roof,blue.light,blue.roof,blue.deep][i%4]!,s*x,(a+b)/2,0,Math.hypot(run,b-a)+.03,.17,d*2+.55,{rz:s*Math.atan2(b-a,run)},.03)
  for(const e of [-1,1])k.box(stone.white,s*x,(a+b)/2-.02,e*(d+.31),Math.hypot(run,b-a)+.05,.3,.12,{rz:s*Math.atan2(b-a,run)},.01)
  for(const e of [-1,1])k.box(stone.white,s*x,(high+(a+b)/2)/2-.05,e*(d-.12),run+.02,Math.max(.05,(a+b)/2-high),.2,undefined,.01)
 }
}
function hall(k:Kit,glow:Lamps){
 k.stones(stone.shade,0,-.05,0,w*2,.62,d*2,2,1.1,0xa9a99f)
 // Recess the same hall shell, then close every front-wall section except the two glass bays.
 k.box(stone.white,0,high/2+.2,-.41,w*2-.3,high-.3,d*2-1.02,undefined,.01)
 const front=d-.56
 for(const [x,wide] of [[0,10.8],[-9.675,.35],[9.675,.35]] as const)k.box(stone.white,x,high/2+.2,front,wide,high-.3,.72,undefined,.01)
 for(const side of [-1,1]){k.box(stone.white,side*7.45,.535,front,4.1,.37,.72);k.box(stone.white,side*7.45,3.51,front,4.1,.48,.72)}
 k.box(stone.warm,0,high+.02,0,w*2+.12,.24,d*2+.12);k.box(blue.roof,0,high-.16,0,w*2-.18,.12,d*2-.18)
 for(const s of [-1,1]){waveRoof(k,s);for(const e of [-1,1])for(const x of [w-.12,5.05])k.box(stone.warm,s*x,high/2+.2,e*(d-.1),.5,high-.3,.42)}
 // Side and back walls carry round-headed windows too.
 for(const s of [-1,1])for(const z of [-2.6,0,2.6]){
  glow.arch(1.15,2,s*(w-.13),1,z,s*Math.PI/2);k.within(s*(w-.15),1,z,{ry:s*Math.PI/2},()=>{archTrim(k,blue.roof,1.15,2,.05);k.box(blue.deep,0,1,.06,.06,1.95,.06)})
 }
 for(let i=-4;i<=4;i++){glow.arch(1.15,2,i*2.1,1,-d+.13,Math.PI);k.within(i*2.1,1,-d+.15,{ry:Math.PI},()=>archTrim(k,blue.roof,1.15,2,.05))}
}
// Two picture windows straight into the tanks behind the front wall.
function showcase(k:Kit,g:T.Group,s:number){
 const cw=4.1,ch=2.55
 k.within(s*7.45,.72,d-.15,{},()=>{
  k.box(stone.white,0,-.09,.24,cw+.7,.2,.72)
  for(const e of [-1,1])k.box(blue.roof,e*(cw/2+.12),ch/2,.12,.24,ch+.1,.36);k.box(blue.roof,0,ch+.1,.12,cw+.48,.24,.36)
  for(const e of [-1,1])k.box(brass,e*cw/6,ch/2,.2,.05,ch,.05)
  // Return walls and floor reveal a real recessed water volume.
  for(const e of [-1,1])k.box(blue.deep,e*cw/2,ch/2,-.36,.08,ch,.8)
  k.box(blue.deep,0,.02,-.36,cw,.08,.8)
  k.within(0,0,-.69,{},()=>{
  // Coral and kelp stand against the lit back wall.
  for(let i=0;i<11;i++){const x=-cw/2+.25+i*.36,c=[0xf58d77,0xf7c25b,0x4fb58e,0xef78a0][i%4]!;if(i%4===2)k.tube(c,.045,[[x,.05,.06],[x+.1,.4,.08],[x-.07,.8,.06],[x+.06,1.15+.2*(i%3),.08]],5);else for(let j=-1;j<=1;j++)k.pole(c,x+j*.09,.24+.05*(i%3),.07,.045,.42+.12*(i%3),{rz:-j*.35})}
  for(let i=0;i<14;i++)k.ball(i%3?0xf3dcae:0xe9c98f,-cw/2+.16+i*.29,.05,.08,.2,.1,.1)
  })
 })
 const water=new T.Mesh(new T.PlaneGeometry(cw,ch),new T.MeshStandardMaterial({color:0x1e8fb5,emissive:0x1a86b4,emissiveIntensity:.55,roughness:.4}));water.position.set(s*7.45,.72+ch/2,d-.87);water.name="aquarium-window-back";g.add(water)
 const glass=new T.Mesh(new T.PlaneGeometry(cw,ch),new T.MeshStandardMaterial({color:0xcdf6ff,transparent:true,opacity:.16,roughness:.05,depthWrite:false}));glass.position.set(s*7.45,.72+ch/2,d+.09);glass.name="aquarium-window-glass";g.add(glass)
}
function entrance(k:Kit,g:T.Group,glow:Lamps){
 // A shell-ribbed porch standing forward of the hall.
 k.box(stone.white,0,2.2,d-.35,7.6,4.4,1.1,undefined,.01);k.box(stone.warm,0,4.45,d-.33,8,.26,1.4);k.box(blue.roof,0,4.27,d-.33,7.7,.12,1.2)
 for(const s of [-1,1]){
  turned(k,stone.white,s*3.35,0,d+.28,[[.42,0],[.42,.3],[.31,.38],[.27,3.5],[.4,3.66],[.4,3.85],[0,3.85]],20);k.box(stone.warm,s*3.35,4.05,d+.2,.9,.42,1)
  for(let i=0;i<4;i++)k.box(blue.light,s*3.35,.9+i*.75,d+.56,.3,.1,.04)
 }
 for(let i=0;i<3;i++)archTrim2(k,2.9+i*.42,2.95+i*.24,d+.2+i*.07,[brass,stone.white,blue.roof][i]!)
 glow.arch(2.9,2.95,0,0,d+.215)
 k.within(0,0,d+.27,{},()=>{for(const x of [-.72,0,.72])k.box(blue.deep,x,1.32,0,.09,2.6,.08);k.box(blue.deep,0,2.12,0,2.8,.1,.08);for(const s of [-1,1])k.pole(brass,s*.13,1.12,.1,.035,.7)})
 for(let i=0;i<2;i++)k.box(i?stone.white:stone.warm,0,.03+i*.0,d+.75+i*.35,4.6-i*.3,.08,.5)
 const sign=wallSign(g,'꾸익 아쿠아리움',4.6,.72,0,4.92,d+.18,['#23508a','#e9b44a','#fff8e6']);sign.name='aquarium-sign'
 k.box(brass,0,4.92,d+.12,4.8,.9,.08);for(const s of [-1,1])k.box(stone.white,s*2.1,4.75,d-.05,.2,.7,.2)
}
function archTrim2(k:Kit,wide:number,tall:number,z:number,c:number){
 const s=archShape(wide+.42,tall+.21);s.holes.push(new T.Path(archShape(wide,tall).getPoints(16)))
 const g=new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false,curveSegments:20});k.put(g,c,0,0,z-.15);g.dispose()
}
export function aquariumFront(g:T.Group){
 const k=joiner(929),glow=lamps()
 hall(k,glow);for(const s of [-1,1])showcase(k,g,s);entrance(k,g,glow)
 // Dome, its drum of round lights, and a pair of small turrets.
 k.box(stone.white,0,high+.6,-.9,7.4,1.2,7.2);k.box(stone.warm,0,high+1.22,-.9,7.7,.16,7.5)
 dome(k,0,high+1.25,-.9,3.25,.95,.62,.82)
 for(let i=0;i<14;i++){const a=(i+.5)*Math.PI/7,x=3.04*Math.sin(a),z=-.9+3.04*Math.cos(a);glow.add(new T.CircleGeometry(.24,16),x,high+1.68,z,a);const r=new T.TorusGeometry(.26,.06,6,16);k.put(r,brass,x,high+1.68,z,{ry:a});r.dispose()}
 for(const s of [-1,1]){turned(k,stone.white,s*4.5,high+.1,d-1,[[.78,0],[.78,1.5],[.9,1.6],[.9,1.75],[.7,1.75]],20);dome(k,s*4.5,high+1.8,d-1,.86,0,.3,.95)}
 g.add(k.bake('aquarium-hall'));glow.light(g,0xbfeeff,.12,.9)
 aquariumWindowSchool(g)
 // The whale shark that swims above the porch, cast to a third of life size.
 const whale=new T.Group(),swim=whaleShark(whale);whale.position.set(0,5.95,d+.1);whale.scale.setScalar(.62);whale.rotation.set(.1,.16,.05);g.add(whale);swim(1.4)
 k.box(brass,0,5.4,d,.1,.5,.1)
}
