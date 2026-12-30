import {anatomy,groundForms,airForms} from '../people/anatomy.ts'
import {shape} from '../pets/toys.ts'
import {carve} from '../parts/carvings.ts'
import * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'
const ivory=0xfff6df,ink=0x302442,gold=0xffc847
export function rareAnimal(g:T.Group,id:Region){
 const fox=id==='ice'||id==='desert'
 const ray=id==='deep',bird=id==='lava',dragon=id==='sky',frog=id==='amazon'
 const color={moon:0xdee9ff,home:0xfff7df,ice:0xb4efff,desert:0xffba66,deep:0x7069de,sky:0x49d4c6,amazon:0xffc637,lava:0xfff2a9,squirrel:0xffe5ba}[id]
 const accent=id==='ice'?0x7d79ec:id==='desert'?0xed7650:0xff95a9
 if(ray){
  shape(g,anatomy('ray'),color,0,.58,0,.94,.28,1.19)
  carve('pin',g,0x72e9fe,0,.56,-1.54,.066,.08,1.38)
  for(const s of [-1,1]){
   carve('wing',g,color,s*1.14,.61,0,1.34,.147,.71).rotation.z=s*.16
   carve('eye',g,ink,s*.42,.72,1.19,.084)
   for(let k=0;k<4;k++)carve('spark',g,ivory,s*(.68+.35*k),.8+.027*k,0,.058)
  }
 }else{
  const hare=id==='home'||id==='moon'
  const form=hare?'hare':bird||dragon?airForms[id]:groundForms[id]
  shape(g,anatomy(form),color,0,.55,-.18,frog?.65:.52,frog?.39:.51,fox?.87:.71)
  if(hare)carve('tail',g,ivory,0,.475,-.878,.229,.18,.198)
  carve('chest',g,ivory,0,.43,.265,.36,.37,.26)
  carve('head',g,color,0,1.03,.34,.66,frog?.39:.55,.56)
  for(const s of [-1,1]){
   if(hare){
    shape(g,anatomy('haunch'),color,s*.396,.417,-.274,.266,.39,.489)
    carve('paw',g,color,s*.407,.127,.116,.208,.127,.416)
    carve('paw',g,ivory,s*.22,.417,.406,.123,.255,.148).rotation.z=s*.24
    for(const dx of [-.05,.05])carve('streak',g,accent,s*.407+dx,.131,.526,.012,.044,.012)
    const lean=s>0?-.43:.14
    shape(g,anatomy('lop'),color,s*.34,1.864,.31,.19,s>0?.61:.69,.155).rotation.z=lean
    shape(g,anatomy('lop'),accent,s*.34,1.864,.378,.105,s>0?.448:.505,.114).rotation.z=lean
   }else carve('paw',g,color,s*.27,.158,.14,.225,.161,.27)
   if(fox){
    const w=id==='ice'?.285:.36
    carve('ear',g,color,s*.415,1.639,.29,w,.47,.26).rotation.z=-s*.24
    carve('ear',g,accent,s*.415,1.639,.494,w*.62,.305,.116).rotation.z=-s*.24
    carve('wing',g,ivory,s*.331,.904,.79,.365,.182,.14).rotation.z=s*.26
   }else if(frog){
    carve('cap',g,color,s*.37,1.33,.47,.245)
    carve('paw',g,color,s*.48,.29,-.26,.37,.24,.42)
   }else if(id==='squirrel'){
    const h=.24
    carve('ear',g,color,s*.31,1.42+h*.55,.31,.177,h,.14).rotation.z=-s*.23
    carve('ear',g,accent,s*.31,1.42+h*.55,.401,.104,h*.76,.068).rotation.z=-s*.23
   }else if(!hare){
    for(let k=0;k<4;k++)
     carve('wing',g,dragon?[0xf99094,0xffcf5c,0x7fd58e,0x9c9cfa][k]!:k%2?gold:ivory,
      s*(.78+.21*k),.57+.238*k,-.2,.64,.145,.235).rotation.z=s*.58
    carve('crest',g,gold,s*.31,1.61,.17,.125,dragon?.345:.24,.115).rotation.z=-s*.35
   }
   const y=frog?1.32:1.11
   carve('eye',g,ink,s*.266,y,frog?.895:.913,.078,.11,.053)
   carve('spark',g,ivory,s*.263,y+.046,frog?.948:.966,.026)
  }
  if(!frog){
   carve('chest',g,ivory,0,.929,.913,.24,.153,.17)
   carve('beak',g,bird?gold:ink,0,.98,1.086,.09,.064,bird?.16:.062)
  }
  if(fox||id==='squirrel'){
   const bush=id==='squirrel'?.57:.36
   carve('tail',g,color,.64,.814,-.63,bush,.79,bush).rotation.z=-.58
   carve('crest',g,id==='ice'?0x8d8cf2:ivory,1.01,1.34,-.63,.27,.36,.29).rotation.z=-.74
  }
  if(dragon)for(let i=0;i<8;i++)carve('leaf',g,color,.45*Math.sin(i*.53),.49+.065*i,-.68-.18*i,.226-.018*i)
 }
 for(let j=0;j<6;j++)carve('spark',g,0xffeb78,Math.cos(j*2.4)*1.21,1.53+.158*j,Math.sin(j*2.4),.052,.104,.052)
}
