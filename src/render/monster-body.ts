import type {Sculpture,Stroke} from './monster-sculpt.ts'
import {type Species,sides,stone,hare,dragon,ink,ivory,gold} from './monster-species.ts'

export function armour(p:Sculpture,entry:Species,air:boolean){
 const [b,c,a,d,l]=entry
 if(stone(b)){
  for(const s of sides){
   for(let i=0;i<3;i++){
    p.part('rock',i===0?c:d,s*(.33-i*.054),.079-.143*i,.248,.243-.032*i,.148,.158,-s*.252)
    p.stroke(a,[[.17*s,-.062-.124*i,.421,.024],[.247*s,.009-.12*i,.398,.032],[.359*s,.035-.127*i,.342,.012]])
   }
   p.part('crystal',b==='golem'?0x8d4152:a,.404*s,.324,-.184,.132,.266,.138,-.5*s)
  }
  p.part('crystal',l,0,-.146,.467,.109,.178,.061)
  return
 }
 if(air){
  if(b==='wasp'){
   for(let i=0;i<3;i++)p.part('bead',i%2?d:a,0,-.066,-.252-.162*i,.333-i*.045,.294-i*.053,.223)
   p.part('crystal',ink,0,-.116,-.784,.087,.225,.084,0,-Math.PI/2)
  }else if(b==='horse'){
   p.stroke(l,[[0,.05,0,.22],[0,-.437,-.151,.194],[0,-.629,-.465,.123],
    [0,-.465,-.719,.087],[0,-.265,-.592,.051],[0,-.311,-.49,.014]],a,9)
  }else if(b==='ray'){
   p.stroke(d,[[0,.034,-.24,.147],[0,.035,-.767,.077],[0,.09,-1.11,.043],[0,.18,-1.37,.008]],l)
   for(const s of sides)for(const i of [0,1,2])p.part('bead',ivory,s*(.29+i*.051),.182-i*.024,.013-.111*i,.039,.022,.046)
  }else{
   for(const s of sides){
    if(b==='finch'||b==='owl'||b==='maple')p.part('plume',a,s*.11,-.076,-.531,.14,.277,.085,s*.15,-1.44)
    p.stroke(b==='bat'?ivory:gold,[[s*.146,-.147,.016,.053],[s*.187,-.329,.108,.058],[s*.197,-.337,.186,.017]])
   }
  }
  p.part('bead',b==='bat'?a:ivory,0,b==='ray'?-.056:-.124,.144,.317,b==='ray'?.153:.209,.249)
  return
 }
 p.part('shield',b==='scarab'?d:ivory,0,-.125,.252,.351,.283,.209)
 if(dragon(b)){
  for(let i=0;i<3;i++)p.stroke(gold,[[-.21,-.061-i*.113,.378,.016],[0,-.1-i*.105,.474,.018],[.21,-.061-i*.113,.378,.016]])
  for(let i=0;i<4;i++)p.part('crystal',a,0,.375-.041*i,.025-.146*i,.102,.229,.102,0,-i*.314)
 }else if(b==='scarab'){
  for(const s of sides){
   p.part('shield',0x2dafa9,s*.192,.064,-.392,.29,.431,.185,-.183*s)
   p.stroke(gold,[[0,-.27,-.469,.026],[.104*s,.111,-.566,.017],[.396*s,.267,-.402,.024]])
   p.part('shield',a,s*.233,-.082,.339,.135,.15,.095,-.52*s)
  }
  p.part('crystal',l,0,-.14,.467,.097,.144,.056)
 }else if(b==='puffer'||b==='burr'||b==='acorn'){
  for(let i=0;i<13;i++){
   const t=2*Math.PI*i/13,k=Math.cos(t),r=b==='puffer'?.18:.236
   p.part('crystal',i%3?a:d,.518*Math.sin(t),.14+.15*k,.431*k,.105,r,.097,-1.13*Math.sin(t),1.15*k)
  }
 }else if(b==='moss'||b==='frog'){
  for(let i=0;i<6;i++){
   const t=i*1.047
   p.part('plume',i%2?d:0x74c53a,.427*Math.sin(t),.118,.439*Math.cos(t),
    .134,.195,.135,Math.sin(t)*.67,Math.PI)
  }
 }else if(b==='whale'){
  p.part('shield',d,0,.271,-.224,.147,.262,.178,0,-.41)
  for(const s of sides)for(const i of [0,1,2])
   p.part('bead',l,s*(.533-i*.02),.051+i*.029,-.24+i*.116,.031,.04,.049)
 }else{
  for(const s of sides){
   p.part('plume',b==='frost'?a:d,s*.169,.057,.359,.12,.239,.108,-s*.86)
  }
  p.star(gold,0,-.102,.472,.107)
 }
}

export function fist(p:Sculpture,s:number,[b,c,a,d,l]:Species){
 if(stone(b)){
  p.part('rock',c,0,.005,-.057,.229,.2,.211,-s*.2)
  p.part('rock',a,.041*s,-.131,.006,.158,.19,.127)
  p.part('rock',d,.094*s,-.263,.113,.221,.189,.202,.28*s)
  for(const i of [-1,0,1])p.part('rock',c,.097*s+.104*i,-.236,.287,.063,.115,.072)
  p.part('crystal',l,.264*s,-.251,.141,.072,.09,.071)
 }else if(b==='scarab'){
  for(const i of [0,1])p.stroke(i?d:a,[[0,-.152*i,0,.087],[.271*s,-.131*i,-.13,.059],
   [.184*s,-.226-.148*i,.245,.049],[.136*s,-.283-.168*i,.445,.002]],gold)
  p.part('shield',0x268d86,.066*s,.016,.143,.169,.217,.109,-.586*s)
 }else if(b==='whale'||b==='puffer'){
  p.part('plume',b==='whale'?a:gold,.114*s,-.118,.042,.132,.269,.137,.886*s,.047,-.36*s)
 }else if(b==='moss'){
  p.stroke(d,[[0,0,0,.083],[.126*s,-.094,.105,.096],[.113*s,-.295,.183,.063]],a)
  p.part('plume',a,.136*s,-.083,.117,.108,.172,.099,-1.047*s)
 }else{
  p.part('plume',c,.018*s,-.075,.067,.11,.172,.112,.216*s,-.54)
  if(b==='frog'){
   for(const i of [-1,0,1])p.part('bead',a,.052*i,-.23,.212+.031*Math.abs(i),.041,.043,.059)
  }else{
   p.part('bead',dragon(b)?gold:ivory,.055*s,-.185,.191,.13,.105,.116)
   if(dragon(b))for(const i of [-1,1])p.part('crystal',ivory,.055*s+.05*i,-.198,.293,.034,.065,.035,0,2.12)
  }
 }
}

export function tail(p:Sculpture,[b,c,a,d,l]:Species){
 if(dragon(b)){
  p.stroke(c,[[0,0,0,.216],[0,-.125,-.281,.169],[.19,-.178,-.536,.137],
   [.477,-.052,-.767,.094],[.573,.223,-.929,.057]],d,10)
  for(let j=0;j<4;j++)p.part('crystal',a,[0,.08,.24,.414][j]!,[.124,.041,-.009,.021][j]!,-.137-.177*j,.053,.114,.065,0,-.43)
  if(b==='ember'){
   for(let j=-1;j<=1;j++)p.stroke(j?a:0xff522a,[[.571,.176,-.931,.072],[.572+.063*j,.323,-.982,.083],
    [.57+.126*j,j?.422:.569,-1.097,.004]],gold)
  }else p.part('crystal',l,.572,.268,-.938,.123,.221,.105,-.267)
 }else if(b==='hazel'){
  p.stroke(d,[[0,0,0,.214],[.265,-.081,-.237,.26],[.479,.198,-.316,.29],
   [.51,.588,-.408,.306],[.266,.851,-.388,.251],[-.017,.662,-.34,.143],[.115,.551,-.332,.01]],a,10)
  p.stroke(0xffac42,[[.216,-.107,-.367,.083],[.523,.187,-.609,.1],[.605,.681,-.641,.087],[.247,.896,-.608,.055]],ivory)
 }else if(b==='vixen'||b==='fennec'){
  for(const j of b==='fennec'?[0]:[-1,0,1]){
   const t=j*.589+(b==='fennec'?.57:0)
   p.stroke(c,[[0,.018,0,.134],[t*.42,-.037,-.299,.161],[t,.217,-.601,.199],[t*1.22,.585,-.66,.134],
    [t*.974,.75,-.558,.006]],b==='vixen'?j?d:a:ivory,8)
  }
 }else if(b==='whale'){
  p.stroke(c,[[0,.018,0,.22],[0,.104,-.291,.172],[0,.315,-.494,.112]])
  for(const s of sides)p.part('shield',a,.175*s,.344,-.488,.147,.293,.109,-1.126*s,.029)
 }else if(b==='scarab'){
  p.part('shield',0x3bd4be,0,.051,-.188,.184,.284,.168)
  p.part('crystal',a,0,-.068,-.237,.081,.198,.113,0,-1.85)
 }else if(b==='frog'){
  for(let i=0;i<3;i++)p.part('plume',i===1?a:l,(i-1)*.115,.126,0,.118,.201,.131,-(i-1)*.47,-.79)
 }else if(hare(b)){
  p.part('cheeks',ivory,0,.046,-.11,.208,.196,.192)
  p.part('bead',ivory,-.096,.13,-.136,.109)
 }else{
  const points:Stroke[]=[[0,0,0,.139],[.063,-.051,-.181,.113],[.17,.026,-.292,.08],[.16,.155,-.355,.015]]
  p.stroke(c,points,a)
 }
}
