import * as T from 'three'
import {ores,ruby} from '../world/mine.ts'
import {joiner} from './house-kit.ts'
import {gem,pickHead} from './town-fronts.ts'
import type {Kit} from './shop-room.ts'

// Five pickaxes, the lamp helmet and the ore itself. A pickaxe stands upright
// here with the hand at its origin; `inHand` lays it along the swing.
const wrap=(k:Kit,c:number,from:number,n:number,r=.052)=>{for(let i=0;i<n;i++)k.pole(c,0,from+i*.042,0,r+.004*(i%2),.04,{rz:.12},.04)}
const shaft=(k:Kit,c:number,r=.042)=>{
 const rows=[[0,-.36],[r*1.25,-.36],[r*1.35,-.31],[r,-.22],[r*.92,.1],[r*1.05,.5],[r*1.2,.86],[0,.86]] as const
 const g=new T.LatheGeometry(rows.map(([a,b])=>new T.Vector2(a,b)),10);k.put(g,c,0,0,0,undefined,.02);g.dispose()
}
const star=(k:Kit,c:number,x:number,y:number,z:number,s:number,ry=0)=>{
 const cut=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?s*.48:s;cut[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
 const g=new T.ExtrudeGeometry(cut,{depth:s*.24,bevelEnabled:true,bevelSize:s*.09,bevelThickness:s*.09,bevelSegments:2});g.translate(0,0,-s*.12)
 k.put(g,c,x,y,z,{ry},0,(_,n)=>.9+.2*Math.max(0,n.y));g.dispose()
}
const makers:readonly ((k:Kit)=>void)[]=[
 k=>{shaft(k,0xc08a55);pickHead(k,0x9a6a40,0,.74,0,.82,0x7a5030)
  for(const s of [-1,1])k.pole(0xe6c08c,s*.4,.635,0,.028,.08,{rz:s*1.1});for(const e of [-1,1])k.tube(0xe9d7ac,.017,[[-.08,.66,.07*e],[.02,.76,.085*e],[.09,.86,.06*e]],5);wrap(k,0xe9d7ac,.6,3,.05)},
 k=>{shaft(k,0xa9703f);pickHead(k,0x9b98a3,0,.74,0,.94,0x85828f);k.box(0xb4b1ba,-.19,.81,.0,.13,.09,.12,{rz:.25},.1);k.box(0x85828f,.2,.8,.01,.12,.09,.11,{rz:-.3},.1)
  for(const e of [-1,1])for(const s of [-1,1])k.tube(0x7a4a2b,.02,[[s*.1,.64,.075*e],[0,.77,.1*e],[-s*.1,.88,.07*e]],5);wrap(k,0x7a4a2b,.56,3,.052)},
 k=>{shaft(k,0x8f5a3b);pickHead(k,0x67717d,0,.76,0,1.04,0x4d565f);k.pole(0x4d565f,0,.62,0,.062,.09);k.ball(0xc3ccd0,0,.78,.095,.03);k.ball(0xc3ccd0,0,.78,-.095,.03);wrap(k,0x3f6f6a,-.2,7,.053)},
 k=>{shaft(k,0xe5d3b3);pickHead(k,0xd3e0ea,0,.77,0,1.12,0xa9bccb);k.pole(0xe8b14a,0,.62,0,.066,.06);k.pole(0xe8b14a,0,.9,0,.07,.05)
  for(const e of [-1,1]){k.ball(0x5fa8d8,0,.79,.1*e,.045);k.tube(0xe8b14a,.011,[[-.3,.74,.047*e],[-.16,.8,.052*e],[-.1,.76,.052*e]],5);k.tube(0xe8b14a,.011,[[.3,.74,.047*e],[.16,.8,.052*e],[.1,.76,.052*e]],5)}
  wrap(k,0x4a86b5,-.2,7,.054);k.tube(0x5fa8d8,.018,[[.04,.6,.05],[.12,.5,.09],[.09,.38,.12],[.16,.27,.1]],5)},
 k=>{shaft(k,0x4a3f73);pickHead(k,0x4b57a6,0,.79,0,1.22,0xf2c65f);k.pole(0xf2c65f,0,.63,0,.07,.07);k.pole(0xf2c65f,0,-.33,0,.066,.05)
  for(const s of [-1,1]){gem(k,0x8fe6ff,s*.5,.66,0,.12,{},s*1.95);for(const e of [-1,1]){k.ball(0xffe89a,s*.2,.83,.058*e,.022);k.ball(0xffffff,s*.31,.785,.05*e,.014)}}
  for(const e of [0,1])star(k,0xffdf7a,0,.81,e?-.13:.13,.12,e*Math.PI);wrap(k,0xf2c65f,-.18,2,.056);wrap(k,0x6c5fb0,-.09,5,.054);star(k,0xffdf7a,0,-.45,0,.075)}
]
const made:(T.BufferGeometry|undefined)[]=[],shine=new T.MeshStandardMaterial({name:'pick-finish',vertexColors:true,roughness:.42,metalness:.12})
export function pickaxe(i:number){
 let g=made[i]
 if(!g){const k=joiner(301+i);makers[i]!(k);const m=k.bake('pick');g=made[i]=m.geometry}
 const m=new T.Mesh(g,shine);m.name='pickaxe-'+i;m.castShadow=true
 return m
}
const along=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,-1,0),new T.Vector3(0,0,1),new T.Vector3(-1,0,0)))
export function inHand(i:number){const g=new T.Group(),m=pickaxe(i);m.quaternion.copy(along);g.add(m);return g}
export function lampHelmet(){
 const k=joiner(331),shell=new T.LatheGeometry([[.97,.17],[1.03,.2],[1.02,.25],[.89,.3],[.87,.46],[.77,.69],[.57,.87],[.3,.97],[0,1]].map(([r,y])=>new T.Vector2(r!,y!)),36)
 k.put(shell,0xf0b43c,0,0,-.03,undefined,0,p=>.94+.1*p.y);shell.dispose()
 // A raised keel from front to back, and the leather band.
 k.tube(0xd8932b,.07,[[0,.38,.86],[0,.72,.68],[0,.95,.28],[0,1.0,-.1],[0,.88,-.52],[0,.55,-.81],[0,.36,-.9]],8)
 const band=new T.TorusGeometry(.895,.045,8,40);k.put(band,0x7a4a2b,0,.31,-.03,{rx:Math.PI/2},0);band.dispose()
 k.box(0x59616b,0,.55,.83,.34,.3,.1,{rx:-.25});k.pole(0xc3ccd0,0,.57,.93,.17,.16,{rx:Math.PI/2-.25});k.pole(0x59616b,0,.585,1.0,.185,.05,{rx:Math.PI/2-.25})
 const g=new T.Group(),m=k.bake('lamp-helmet');m.material=shine;g.add(m)
 const glow=new T.Mesh(new T.SphereGeometry(.145,18,10),new T.MeshBasicMaterial({color:0xfff2b8}));glow.scale.z=.5;glow.position.set(0,.59,1.025);g.add(glow)
 g.name='lamp-helmet-worn';return g
}
// One piece of each ore, as it lies in the hand, on a shelf or in a bag.
export function orePiece(k:Kit,i:number,x:number,y:number,z:number,s=1){
 const c=ores[i]!.color
 if(i>3){
  if(i===ruby){
   const top=new T.CylinderGeometry(.1,.17,.07,8,1),low=new T.ConeGeometry(.17,.2,8);low.rotateX(Math.PI);low.translate(0,-.135,0)
   for(const g of [top,low]){g.scale(s,s,s);k.put(g,c,x,y+.24*s,z,{rx:.25},0,(_,n)=>.78+.5*Math.max(0,n.x*.45+n.y*.75));g.dispose()}
  }else{gem(k,c,x,y+.12*s,z,.2*s,{ry:.4},.12);gem(k,0xc49bee,x+.09*s,y+.07*s,z+.05*s,.13*s,{},-.5);gem(k,0x8f5fc6,x-.09*s,y+.06*s,z+.03*s,.12*s,{},.55)}
  return
 }
 for(let j=0;j<4;j++){const a=j*2.2+i,r=j?.08*s:0,w=(j?.13:.19)*s;k.box(i===2&&j%2?0x8b8791:c,x+Math.cos(a)*r,y+(j?.055:.1)*s,z+Math.sin(a)*r,w,w*.82,w*.9,{rx:.3*j,ry:a,rz:.25*j},.12)}
 if(i===2||i===3)for(let j=0;j<4;j++)k.ball(i===3?0xffe695:0xe8a873,x+.07*s*Math.cos(j*1.7),y+.15*s,z+.07*s*Math.sin(j*1.7),.025*s)
}
