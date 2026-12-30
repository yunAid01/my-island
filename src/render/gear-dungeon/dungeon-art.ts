import * as T from 'three'
import {box,oval,shape,group,batch} from '../pets/toys.ts'
import type {IslandId} from '../../world/land/islands.ts'
import {islandGear} from '../../world/gear-dungeon/gear.ts'
const rock=new T.DodecahedronGeometry(1,0),crystal=new T.IcosahedronGeometry(1,0),cyl=new T.CylinderGeometry(.5,.5,1,10),ring=new T.TorusGeometry(.5,.08,7,20)
export function terrainProp(parent:T.Object3D,id:IslandId,x:number,y:number,z:number,scale=1){
 const g=group(parent,x,y,z);g.scale.setScalar(scale)
 const {base,accent,glow}=islandGear[id]
 switch(id){
 case 'lava':
  for(let i=0;i<3;i++){shape(g,rock,base,(i-1)*.31,.42+i*.2,0,.38,.65+i*.2,.36);box(g,accent,(i-1)*.31,.4+i*.18,.31,.1,.63,.05)}
  break
 case 'sky':
  for(let i=0;i<4;i++)oval(g,i%2?accent:0xf5f5ed,(i-1.5)*.33,.13+Math.sin(i)*.1,0,.47,.31,.39)
  shape(g,cyl,base,0,.66,0,.15,.9,.15);oval(g,glow,0,1.15,0,.3,.19,.29);break
 case 'ice':
  for(let i=0;i<4;i++){const b=shape(g,crystal,i%2?accent:glow,(i-1.5)*.32,.5+i*.16,0,.25,.56+i*.14,.26);b.rotation.z=(i-1.5)*.19}
  break
 case 'amazon':
  shape(g,cyl,base,0,.65,0,.31,1.3,.31)
  for(let i=0;i<4;i++)oval(g,i%2?accent:0x6b9a63,Math.sin(i*1.6)*.39,1.25+Math.cos(i)*.13,Math.cos(i*1.6)*.28,.46,.25,.44)
  for(const s of [-1,1])oval(g,glow,s*.38,.17,0,.2,.14,.18);break
 case 'deep':
  for(let i=0;i<4;i++){const a=(i-1.5)*.28,b=box(g,i%2?accent:glow,a,.55+i*.06,0,.18,.92+i*.15,.18);b.rotation.z=-a*.63;oval(g,i%2?glow:accent,a*1.7,1.13+i*.06,0,.12,.15,.11)}
  for(let i=0;i<3;i++)oval(g,glow,.65,.13+i*.32,.3,.05+i*.025,.05+i*.025,.05+i*.025);break
 case 'desert':
  for(let i=0;i<4;i++)box(g,i%2?accent:base,0,.18+i*.34,0,.72-i*.065,.31,.68-i*.063)
  shape(g,ring,glow,0,1.59,0,.6,.6,.40);break
 case 'squirrel':
  shape(g,cyl,base,0,.72,0,.49,1.44,.52)
  oval(g,accent,0,1.27,0,.72,.41,.62);oval(g,glow,-.31,.15,.21,.21,.19,.19);oval(g,accent,.35,.2,.16,.25,.24,.22)
  break
 case 'moon':
  for(let i=0;i<3;i++)shape(g,rock,i%2?base:accent,(i-1)*.4,.27+i*.07,0,.33,.35+i*.12,.32)
  shape(g,ring,glow,0,1,0,.73,.73,.35).rotation.y=.5
  shape(g,crystal,accent,0,1,0,.22,.38,.24);break
 }
 batch(g,true);return g
}
export function guardian(parent:T.Object3D,island:IslandId,x:number,y:number,z:number){
 const g=group(parent,x,y,z),{base,accent,glow}=islandGear[island]
 // Friendly, toy-like magical blob; pattern cue is UI, no realistic fighting.
 oval(g,base,0,.65,0,.56,.61,.48);oval(g,accent,0,1.14,0,.64,.49,.49)
 for(const s of [-1,1]){oval(g,glow,s*.24,1.24,.44,.12,.18,.08);oval(g,0x463e50,s*.235,1.24,.51,.055,.08,.04);oval(g,accent,s*.46,.65,0,.21,.28,.21);oval(g,base,s*.27,.18,.1,.24,.18,.28)}
 oval(g,glow,0,1.04,.49,.18,.07,.04)
 terrainProp(g,island,0,1.68,0,.42)
 batch(g,true);return g
}
