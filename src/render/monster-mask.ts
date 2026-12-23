import type {Sculpture} from './monster-sculpt.ts'
import {type Species,white,ivory,gold,ink,sides,dragon,stone,hare} from './monster-species.ts'

export function gaze(p:Sculpture,[b,,,d,l]:Species){
 const owl=b==='owl',frog=b==='frog',visor=stone(b)||b==='scarab'
 const width=visor?.044:owl?.094:frog?.081:b==='whale'?.047:.064
 const height=visor?.088:owl?.107:frog?.096:.084
 for(const s of sides){
  const x=s*(frog?.234:owl?.204:visor?.151:.185)
  if(visor){
   p.part('bead',d,x,0,.379,width*1.45,height*1.27,.04,-s*.16)
   p.part('bead',l,x,0,.413,width,height,.03,-s*.16)
   p.part('bead',white,x-.004,.02,.439,.021,.046,.009)
   continue
  }
  p.part('bead',ink,x,0,.358,width*1.23,height*1.18,.058)
  p.part('bead',l,x,0,.389,width,height,.041)
  p.part('bead',ink,x-.008*s,.014,.402,width*.87,height*.87,.036)
  p.part('bead',white,x-.019,.039,.435,width*.35,height*.275,.011)
  p.part('bead',ivory,x+.015,-.014,.439,.011)
 }
}

export function mask(p:Sculpture,entry:Species){
 const [b,c,a,d,l]=entry
 const drake=dragon(b),golem=stone(b),visor=golem||b==='scarab'
 const owl=b==='owl',fox=b==='fennec'||b==='vixen',frog=b==='frog'
 const bird=owl||b==='finch'||b==='maple'
 const tuft=b==='burr'||b==='acorn'||b==='hazel'
 const insect=b==='wasp'||b==='moth'||b==='glass'
 const cheeks=b==='ram'||b==='frost'||owl||b==='moth'||b==='finch'||b==='hazel'
 p.part(visor?'helm':drake?'drake':'cheeks',c,0,0,0,
  visor?.462:frog?.534:.486,frog?.265:visor?.358:.385,.382)
 if(visor){
  p.part('helm',a,0,.029,.12,.412,.271,.27)
  p.part('helm',ink,0,.019,.156,.384,.238,.249)
  for(const side of sides){
   if(b==='golem'){
    p.stroke(d,[[side*.34,.16,.24,.102],[side*.54,.327,.146,.124],[side*.531,.56,.1,.036],[side*.46,.645,.072,.002]],gold)
    p.part('rock',c,.377*side,-.073,.244,.107,.17,.119,-side*.15)
    p.stroke(a,[[side*.14,-.177,.338,.019],[side*.23,-.23,.338,.023],[side*.36,-.194,.244,.012]])
   }else if(b==='sentinel'){
    p.part('crystal',a,.337*side,.316,-.04,.107,.301,.12,-.42*side)
    p.part('shield',d,.36*side,-.094,.213,.135,.23,.128,.24*side)
   }else{
    p.part('shield',gold,.381*side,-.1,.151,.125,.299,.139,.21*side)
    p.stroke(a,[[side*.22,.26,.1,.082],[side*.52,.52,.12,.06],[side*.473,.68,.18,.003]])
   }
  }
  p.part('crystal',b==='golem'?gold:l,0,.26,.31,.079,.136,.076)
  if(b==='golem')for(const j of [-1,0,1]){
   p.stroke(a,[[j*.145,.273,0,.104],[.144*j,.428,.06,.102],[.224*j,.548,.01,.066],[.185*j,j?.586:.76,-.056,.002]],l)
  }
  if(b==='sentinel')p.part('crystal',0xe5ffff,0,.451,0,.145,.302,.137)
  return
 }
 if(b==='frost'||b==='ram'){
  for(const s of sides){
   if(b==='frost'){
    p.stroke(a,[[.21*s,.21,0,.087],[.41*s,.436,-.061,.07],[.453*s,.585,.016,.044],[.538*s,.68,.099,.002]],l)
    p.stroke(l,[[.393*s,.43,-.04,.052],[.575*s,.507,.02,.036],[.63*s,.59,.041,.001]])
    p.part('plume',ivory,.436*s,.202,0,.097,.233,.112,-1.12*s)
   }else{
    p.stroke(gold,[[.31*s,.23,0,.115],[.506*s,.304,.023,.144],[.628*s,.186,.16,.103],
     [.571*s,-.003,.237,.078],[.477*s,.006,.269,.055],[.502*s,.13,.293,.003]],0xfff0aa,8)
    p.part('plume',ivory,.116*s,.334,.076,.154,.176,.204,-s*.31)
   }
  }
  p.star(gold,0,.2,.356,.094)
 }
 if(drake){
  for(const s of sides){
   p.stroke(gold,[[.249*s,.22,.007,.106],[.322*s,.375,-.044,.091],[.41*s,.481,-.127,.056],[.414*s,.605,-.269,.001]],ivory,8)
   if(b==='storm'){
    // A branching lightning crest, ear vanes and long wind-swept barbels.
    p.stroke(ivory,[[.323*s,.374,-.067,.057],[.464*s,.432,-.046,.044],[.588*s,.548,-.006,.002]],gold)
    p.stroke(ivory,[[.174*s,-.136,.472,.021],[.371*s,-.168,.459,.017],[.556*s,-.137,.406,.016],
     [.664*s,-.029,.323,.015],[.647*s,.033,.294,.006]],gold)
    p.part('plume',0x79e6d6,.481*s,.22,-.061,.081,.243,.069,-s*.951,-.237)
    p.part('plume',ivory,.475*s,.128,-.113,.091,.236,.064,-s*1.23,-.238)
   }
   p.part('shield',d,.42*s,.034,-.014,.136,.247,.111,-s*1.1)
   p.part('shield',a,.46*s,.047,.032,.089,.183,.096,-s*1.1)
   p.part('plume',a,.21*s,.161,.326,.044,.117,.031,-s*1.17)
   p.part('crystal',ivory,.114*s,-.24,.47,.024,.062,.036,.05*s)
  }
  p.part('drake',b==='ember'?0xffae64:0x9af2db,0,-.129,.36,.253,.138,.192)
  for(const s of sides)p.part('bead',d,.108*s,-.09,.527,.029,.019,.019)
  p.stroke(ink,[[-.152,-.169,.509,.012],[0,-.189,.557,.012],[.152,-.169,.509,.012]])
  p.part('crystal',gold,0,.308,.082,.106,.171,.18)
  return
 }
 if(fox||hare(b)||b==='bat'||b==='hazel'){
  for(const s of sides){
   const lop=hare(b),small=b==='hazel',ht=small?.161:b==='fennec'||lop?.39:.265
   const x=(lop?.189:small?.257:.353)*s,y=lop?.493:small?.26:.356
   const slant=(lop?s===1?-.379:.089:-s*.46)
   const shape=lop?'cheeks':small?'plume':'shield'
   const angle=small||lop?slant:slant+Math.PI
   p.part(shape,fox?d:c,x,y,-.015,lop?.133:.19,ht,.127,angle)
   p.part(shape,lop||small?0xff987f:b==='vixen'?a:0xf79a86,x,y,.046,lop?.08:.133,ht*.76,.094,angle)
   if(fox)p.part('plume',ivory,.315*s,-.153,.202,.137,.267,.099,s*1.2)
  }
 }
 if(b==='fennec'){
  p.stroke(ivory,[[0,.246,.126,.097],[0,.367,.191,.074],[0,.521,.164,.041],[0,.623,.098,.001]],gold,8)
  p.part('crystal',l,0,.284,.267,.049,.069,.047)
 }
 if(tuft&&b!=='hazel'){
  const nut=b==='acorn'
  if(nut){
   p.part('cheeks',d,0,.239,-.021,.527,.211,.412)
   p.stroke(d,[[0,.294,.044,.092],[-.039,.504,-.021,.053],[.076,.602,-.074,.025]])
   p.part('plume',0x70b548,.17,.473,.024,.082,.155,.046,-1.15)
  }
  for(let i=-3;i<=3;i++){
   const angle=.45*i
   p.part(nut?'plume':'crystal',nut?a:i%2?0xb06f27:0xe6a742,
    Math.sin(angle)*(nut?.424:.485),Math.cos(angle)*(nut?.255:.434)+(nut?.149:0),nut?.179:.002,
    nut?.108:.115,nut?.094:.204,.117,-angle)
  }
 }
 if(insect){
  for(const s of sides){
   p.stroke(d,[[.176*s,.221,0,.035],[.271*s,.482,.086,.022],[.48*s,.581,.097,.014]])
   p.part('bead',a,.479*s,.581,.097,.066)
  }
 }
 if(b==='moss'){
  p.part('cheeks',0x7dbd41,0,.244,-.054,.593,.201,.517)
  for(let i=0;i<7;i++)p.part('plume',i%2?0x43844b:a,.413*Math.cos(i*.898),.259,.388*Math.sin(i*.898),.124,.195,.124,-1.127*Math.cos(i*.898))
  for(let i=-1;i<=1;i++)p.part('plume',i?0xff8161:0xffc341,i*.089,.467,.049,.075,.164,.08,-i*.61)
 }
 if(b==='puffer'){
  for(let i=-3;i<=3;i++){
   const angle=.48*i
   p.part('crystal',a,.462*Math.sin(angle),.381*Math.cos(angle),-.027,.062,.119,.082,-angle)
  }
  for(const s of sides)for(let i=0;i<3;i++)
   p.part('bead',ivory,(.322-.055*i)*s,.125+.04*i,.271+.016*i,.025)
 }
 if(b==='hare'){
  // A crescent moon for the lunar rabbit.
  p.stroke(gold,[[-.034,.295,.27,.001],[-.095,.239,.297,.042],[-.047,.172,.334,.056],[.058,.178,.345,.036],[.106,.237,.321,.002]])
  p.star(0xffffce,.06,.269,.319,.045)
 }
 if(b==='horse'){
  for(let i=0;i<4;i++)p.part('plume',i%2?a:gold,0,.386-.019*i,.171-.129*i,.087,.177,.134,0,-i*.45)
  p.stroke(0x86f4db,[[0,-.09,.225,.114],[0,-.117,.46,.095],[0,-.047,.672,.071],[0,-.033,.71,.099]],a)
  p.part('bead',ink,0,-.03,.717,.069,.057,.016)
 }
 if(b==='whale'){
  for(const s of sides){
   p.stroke(a,[[.224*s,.208,-.048,.059],[.45*s,.397,-.106,.044],[.478*s,.591,-.064,.017]],ivory)
   p.stroke(a,[[.39*s,.34,-.08,.038],[.545*s,.365,.031,.03],[.621*s,.466,.112,.012]],ivory)
  }
 }
 for(const s of sides){
  if(frog){
   p.part('cheeks',c,.234*s,.157,.21,.185,.19,.126)
   p.part('bead',ivory,.234*s,.163,.284,.135,.138,.08)
   p.part('bead',d,.387*s,.079,.201,.047)
  }
  if(bird||b==='bat'||b==='ray'){
   if(owl){
    p.part('bead',ivory,.192*s,.041,.235,.215,.218,.126)
    p.part('plume',d,.224*s,.218,.298,.069,.164,.054,-s*1.08)
   }
   if(bird)p.part('plume',owl?a:b==='finch'?0x91e456:gold,.18*s,.284,-.153,.104,.224,.112,-s*.67,-.5)
   if(b==='ray')p.stroke(a,[[.31*s,.044,.164,.095],[.469*s,.077,.334,.071],[.515*s,.133,.513,.012]])
  }
  if(cheeks)p.part('bead',ivory,.146*s,-.105,.254,.188,.148,.111)
  const blush=frog?.359:.29
  p.part('bead',b==='whale'||b==='bat'?l:0xff8a84,blush*s,-.064,.299,.069,.033,.054,-s*.19)
 }
 if(bird)p.part('crystal',gold,0,-.047,.39,.093,.123,.087,Math.PI,.61)
 else if(!insect&&b!=='horse'){
  if(b==='whale'||b==='ray'||frog||b==='moss'){
   p.stroke(ink,[[-.157,-.106,.346,.012],[0,-.164,.363,.014],[.157,-.106,.346,.012]])
  }else if(b==='puffer'){
   p.part('bead',gold,0,-.111,.371,.087,.074,.067)
   p.part('bead',d,0,-.111,.427,.048,.038,.024)
  }else{
   p.part('cheeks',ivory,0,-.135,.347,.171,.11,.089)
   p.part('bead',ink,0,-.095,.441,.054,.034,.027)
   p.stroke(ink,[[0,-.115,.434,.009],[0,-.167,.438,.01],[.05,-.174,.426,.007]])
  }
 }
}

export function crown(p:Sculpture){
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,b=a+Math.PI/4
  const x=Math.sin(a)*.21,z=Math.cos(a)*.21
  p.stroke(0xea8620,[[x,0,z,.044],[Math.sin(a+.4)*.21,0,Math.cos(a+.4)*.21,.045],[Math.sin(b)*.21,0,Math.cos(b)*.21,.045]],gold,4)
  p.part('crystal',gold,x,.071,z,.088,i%2?.096:.133,.054,0,.21,a)
 }
 p.part('crystal',0x42f4ce,0,.034,.262,.05,.076,.042)
}
