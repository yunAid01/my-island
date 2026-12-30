import * as T from 'three'
import {box,group,oval,shape} from '../pets/toys.ts'
import {islandGear} from '../../world/gear-dungeon/gear.ts'
import type {IslandId} from '../../world/land/islands.ts'
const gem=new T.IcosahedronGeometry(1,0),ring=new T.TorusGeometry(1,.09,8,24)
function starGeometry(){
 const s=new T.Shape()
 for(let i=0;i<10;i++){const a=Math.PI*.5+i*Math.PI/5,r=i%2?.46:1,x=Math.cos(a)*r,y=Math.sin(a)*r;i?s.lineTo(x,y):s.moveTo(x,y)}
 s.closePath();return new T.ExtrudeGeometry(s,{depth:.22,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:2,steps:1})
}
const star=starGeometry()
export function icon(parent:T.Object3D,id:IslandId,x:number,y:number,z:number,size=.3){
 const {accent,glow,base}=islandGear[id],g=group(parent,x,y,z);g.scale.setScalar(size)
 switch(id){
 case 'lava':
  for(const [xx,yy,rr] of [[-.38,-.03,.54],[.03,.28,.75],[.41,-.08,.47]] as const)oval(g,accent,xx,yy,0,rr,rr*1.2,rr*.36)
  oval(g,glow,0,-.24,.28,.45,.62,.26);break
 case 'sky':
  for(const [xx,yy,r] of [[-.51,-.12,.45],[0,.12,.64],[.56,-.08,.48]] as const)oval(g,accent,xx,yy,0,r,r*.7,r*.46)
  shape(g,star,glow,.44,-.35,.35,.29,.29,.29);break
 case 'ice':
  for(let i=0;i<3;i++)box(g,accent,0,0,0,.16,1.82,.28).rotation.z=i*Math.PI/3
  for(let i=0;i<6;i++){const a=i*Math.PI/3;shape(g,gem,glow,Math.sin(a)*.7,Math.cos(a)*.7,0,.13,.23,.14).rotation.z=-a}
  shape(g,gem,glow,0,0,.18,.32,.43,.24);break
 case 'amazon':
  for(const s of [-1,1]){const p=oval(g,accent,s*.3,.1,0,.43,.73,.19);p.rotation.z=s*-.52}
  box(g,base,0,-.25,0,.12,1.3,.11);oval(g,glow,0,.2,.19,.24,.24,.12);break
 case 'deep':
  for(const s of [-1,1]){const b=box(g,accent,s*.35,.15,0,.18,1.12,.28);b.rotation.z=s*-.56;oval(g,glow,s*.61,.52,.04,.19,.23,.18)}
  box(g,accent,0,0,0,.22,1.52,.28);oval(g,glow,0,.73,.1,.28,.28,.24);break
 case 'desert':
  shape(g,ring,accent,0,0,0,.8,.88,.32)
  shape(g,star,glow,.26,.12,.12,.47,.47,.45);break
 case 'squirrel':
  oval(g,accent,0,-.23,0,.55,.7,.38);oval(g,base,0,.31,0,.64,.41,.42)
  for(let i=0;i<3;i++)box(g,glow,-.37+i*.37,.34,.43,.21,.11,.04)
  box(g,base,.1,.8,0,.16,.32,.16).rotation.z=-.32;break
 case 'moon':
  shape(g,star,accent,0,0,0,.91,.91,.8);shape(g,star,glow,0,.06,.25,.42,.42,.42);break
 }
 return g
}
export function jewel(parent:T.Object3D,color:number,x:number,y:number,z:number,size:number){
 return shape(parent,gem,color,x,y,z,size,size*1.22,size*.65)
}
