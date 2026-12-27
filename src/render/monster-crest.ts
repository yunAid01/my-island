import type {Sculpture} from './monster-sculpt.ts'
import {type Species,ivory,ink,sides,dragon,hare,gold} from './monster-species.ts'
import {hoof} from './monster-frame.ts'
import {vane} from './monster-vane.ts'

export function crest(p:Sculpture,entry:Species){
 const [b,c,a,d,l]=entry
 for(const s of sides){
  if(hoof(b)){
   vane(p,c,ivory,[s*.24,.115,-.02],[s*.61,.26,-.18],.089)
   if(b==='ram'){
    p.stroke(d,[[.21*s,.19,0,.101],[.39*s,.34,-.04,.138],[.55*s,.24,-.02,.129],
     [.58*s,.014,.11,.092],[.53*s,-.062,.28,.062],[.44*s,.012,.32,.038],[.47*s,.1,.317,.002]],a,10)
   }else if(b==='ibex'){
    p.stroke(d,[[s*.19,.18,0,.141],[s*.33,.49,.035,.136],[s*.43,.79,-.21,.08],[s*.49,.792,-.469,.026]],a,10)
    for(let i=0;i<3;i++)p.part('bead',a,(.296+i*.043)*s,.425+.094*i,.022-i*.043,.149-.013*i,.038,.14-.012*i,-s*.32,-.22)
   }else if(b==='bison'){
    p.stroke(d,[[s*.27,.13,.015,.124],[s*.51,.079,.08,.12],[s*.704,.19,.16,.081],[s*.68,.342,.209,.033]],l,8)
    for(let j=0;j<3;j++)vane(p,j?c:a,ivory,[.16*s,.22-j*.104,.12],[(.6-.069*j)*s,-.07-j*.16,.018],.135)
   }else{
    p.stroke(d,[[s*.2,.18,0,.075],[s*.344,.43,-.096,.066],[s*.51,.69,-.15,.046],[s*.47,.832,-.231,.018]],l)
    p.stroke(a,[[s*.36,.46,-.11,.047],[s*.56,.5,.04,.038],[s*.72,.65,.06,.002]],l)
    p.stroke(l,[[s*.48,.64,-.15,.036],[s*.62,.84,-.21,.001]])
   }
  }
  const bat=b==='bat',fox=b==='vixen'||b==='fennec',lop=hare(b)
  if(lop||fox||bat||b==='hazel'){
   const h=lop?s>0?.99:.83:bat?.68:b==='fennec'?.8:b==='hazel'?.51:.65
   const x=lop?s>0?.33:.52:bat?.63:b==='fennec'?.69:.44
   const w=lop?.108:bat?.191:b==='fennec'?.207:.132
   const lean=-s*(lop?s>0?.22:.61:bat?.78:b==='fennec'?.71:.51)
   p.part('shield',fox||bat?d:c,s*(x+.19)/2,(h+.1)/2,-.046,w*1.14,(h-.04)*.67,.105,lean+Math.PI)
   p.part('shield',b==='vixen'?a:bat?0xd76c52:0xe49683,s*(x+.19)/2,(h+.1)/2,.004,w*.77,(h-.04)*.55,.073,lean+Math.PI)
   if(fox||b==='hazel')for(let j=0;j<3;j++)
    vane(p,j===0?c:ivory,ivory,[.2*s,.056-j*.064,.21],[(.53-.044*j)*s,.06-.127*j,.066],.073,.046)
  }
  if(dragon(b)){
   const cloud=b==='storm'
   p.stroke(cloud?ivory:d,[[s*.23,.194,-.02,.112],[s*.316,.365,-.16,.095],[s*.393,.481,-.38,.064],[s*.44,.562,-.441,.026]],gold,8)
   if(cloud){
    p.stroke(ivory,[[s*.33,.4,-.21,.063],[s*.53,.543,-.127,.002]],gold)
    p.stroke(ivory,[[s*.122,-.155,.497,.021],[s*.44,-.214,.58,.013],[s*.72,-.045,.399,.012],[s*.66,.08,.22,.002]],a)
   }
   for(let j=0;j<3;j++)vane(p,cloud?ivory:j?c:a,cloud?a:d,[s*.23,.13-j*.075,.066],
    [s*(.65-.035*j),.4-j*.223,-.396],.124)
  }
  if(b==='moth'||b==='wasp'||b==='glass'){
   p.stroke(d,[[s*.12,.21,.09,.028],[s*.22,.456,.159,.021],[s*.425,.574,.21,.002]],a)
   if(b==='moth')for(let j=0;j<6;j++)vane(p,a,ivory,[s*(.148+j*.028),.302+.043*j,.135+j*.012],
    [s*(.33+.029*j),.285+.047*j,.09+j*.012],.022)
  }
  if(b==='owl'||b==='maple'||b==='finch'){
   for(let j=0;j<3;j++)vane(p,j===0?d:c,a,[s*.084,.13,.205],[s*(.32+.048*j),.48-.081*j,-.16],.081)
  }
 }
 if(b==='bison'||b==='ibex')for(const j of [-1,0,1])
  vane(p,b==='bison'?d:ivory,ivory,[.089*j,-.167,.362],[.135*j,-.401+.062*j,.253],.073)
 if(b==='fennec')p.stroke(ivory,[[0,.16,.126,.081],[0,.38,.17,.067],[0,.63,.071,.001]],a)
 if(b==='horse')for(let i=0;i<5;i++)p.part('plume',i%2?a:gold,0,.284,.152-.12*i,.063,.239-.021*i,.12,0,-.32-i*.19)
 if(b==='hare')p.stroke(gold,[[-.034,.295,.27,.001],[-.095,.239,.297,.042],[-.047,.172,.334,.055],[.058,.178,.345,.036],[.106,.237,.321,.002]])
 if(b==='bat')p.part('rock',ink,0,-.051,.372,.052,.035,.038)
}
