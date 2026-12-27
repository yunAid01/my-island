import type {Sculpture} from './monster-sculpt.ts'
import {type Species,sides,stone,hare,dragon,ivory,gold} from './monster-species.ts'
import {vane} from './monster-vane.ts'
import {finned,plated,hoof} from './monster-frame.ts'

export function fist(p:Sculpture,s:number,[b,c,a,d,l]:Species){
 if(stone(b)){
  const broad=b==='basalt',lunar=b==='sentinel'||b==='monolith'
  const r=broad?.28:lunar?.183:.218
  p.part('rock',c,0,.01,-.025,r,r,r,-s*.29)
  p.part('rock',a,.039*s,-.148,.029,r*.73,.169,.14)
  p.part('rock',d,.09*s,-.259,.128,r,.178,r,s*.22)
  for(const i of [-1,0,1])p.part(lunar?'crystal':'rock',c,.098*s+r*.48*i,-.249,.119+r,.067,.12,.081)
  p.part('crystal',l,(.081+r)*s,-.235,.11,.066,.091,.078)
  if(broad)for(const j of [-1,0,1])p.part('rock',d,s*(.092+.11*j),.208,-.086,.089,.215+.051*j,.161,-s*.32)
 }else if(plated(b)){
  p.stroke(d,[[0,0,0,.067],[s*.229,-.064,.138,.066],[s*.309,.026,.35,.09]])
  for(const j of sides)p.stroke(j>0?a:c,[[s*.309,.026,.338,.095],[s*(.332+j*.111),.069,.507,.073],[s*.337,.161,.692,.001]],ivory)
 }else if(finned(b)){
  const w=b==='whale'?.794:b==='reef'?.568:.397
  for(let j=0;j<4;j++)vane(p,j?c:a,b==='whale'?l:ivory,[-s*.128,.026,0],[w*s*(1-.106*j),-.152+.06*j,.146-.177*j],.094,.081,true)
 }else if(b==='moss'||b==='grove'){
  p.stroke(d,[[0,.04,0,.119],[s*.229,-.048,.072,.105],[s*.246,-.266,.212,.083]],c)
  for(const i of [-1,0,1])p.stroke(c,[[s*.246,-.239,.181,.05],[s*(.238+i*.064),-.32,.286,.041],[s*(.238+i*.084),-.388,.324,.004]],a)
  vane(p,a,ivory,[0,.026,.035],[s*.445,.081,.086],.128)
 }else{
  p.stroke(c,[[0,.076,0,.082],[s*.069,-.119,.118,.088],[s*.033,-.2,.262,.069]],dragon(b)?d:ivory,9)
  p.part('claw',dragon(b)?d:ivory,s*.033,-.194,.239,.081,.079,.093)
  if(dragon(b))for(const j of [-1,0,1])p.part('crystal',ivory,s*.033+.046*j,-.209,.291,.031,.082,.033,0,1.76)
 }
}

export function tail(p:Sculpture,[b,c,a,d,l]:Species){
 if(dragon(b)){
  const t=b==='storm'?1.22:1
  p.stroke(c,[[0,.02,.081,.185],[.037,-.079,-.266,.161],[.192,-.087,-.484,.131],
   [.437,.023,-.684*t,.094],[.518,.233,-.851*t,.063]],d,10)
  for(let j=0;j<4;j++)p.part('plume',a,[0,.041,.189,.38][j]!,[.14,.064,.029,.086][j]!,-.079-.179*j,.048,.111,.068,0,-.43)
  for(const j of [-1,0,1])vane(p,t===1?j?a:0xff522a:ivory,t===1?gold:l,[.512,.17,-.81*t],[.578+.145*j,j?.49:.703,-1.119*t],.09)
 }else if(b==='dune'){
  p.stroke(d,[[0,0,.044,.112],[0,.04,-.242,.125],[0,.29,-.496,.118],[0,.644,-.422,.103],[0,.826,-.141,.087],[0,.738,.064,.054],[0,.552,.185,.002]],l)
  for(const [y,z] of [[.07,-.247],[.29,-.48],[.599,-.449],[.808,-.161]] as const)p.part('rock',c,0,y,z,.144,.136,.167)
 }else if(b==='hazel'){
  p.stroke(d,[[0,0,0,.185],[.145,.017,-.287,.24],[.296,.263,-.512,.281],
   [.367,.709,-.533,.318],[.261,1.023,-.406,.236],[.09,.974,-.238,.124],[.067,.799,-.306,.002]],a,11)
  for(let j=-1;j<=1;j++)p.stroke(j?c:ivory,[[.153,.01,-.375,.056],[.336+j*.122,.263,-.739,.087],[.447+j*.121,.72,-.789,.09],[.301+j*.122,1.121,-.472,.067],[.153,.991,-.251,.007]],a)
 }else if(b==='vixen'||b==='fennec'){
  for(const j of b==='fennec'?[.63]:[-1,-.57,0,.57,1]){
   const h=.994-.42*Math.abs(j)
   p.stroke(c,[[0,.03,0,.104],[j*.381,.061,-.289,.133],[j*.732,.236,-.657,.151],[j*.946,h*.718,-.809,.139],
    [j*.921,h,-.686,.073],[j*.868,h+.114,-.519,.002]],b==='vixen'?Math.abs(j)===1?d:a:ivory,10)
  }
 }else if(b==='whale'||b==='puffer'||b==='reef'){
  const w=b==='whale'?.633:.317
  p.stroke(c,[[0,0,.064,.175],[0,.096,-.284,.139],[0,.219,-.528,.071]])
  if(b!=='whale')for(const s of sides)for(let j=0;j<3;j++)vane(p,c,j?a:l,[0,.213,-.454],[w*s*(1-.193*j),.347+j*.026,-.924+j*.112],.128,.057,true)
 }else if(hare(b))p.part('cheeks',ivory,0,.034,-.154,.169,.156,.195)
 else if(hoof(b))p.stroke(d,[[0,.029,.073,.081],[0,.13,-.113,.061],[0,.154,-.289,.071],[0,.084,-.399,.002]],ivory)
 else if(stone(b)||plated(b))p.part('rock',d,0,.053,-.078,.209,.175,.161)
 else for(const s of sides)vane(p,c,a,[0,.04,.034],[s*.167,.228,-.282],.104,.048,true)
}

export function flukes(p:Sculpture,[,c,,,l]:Species){
 for(const s of sides){
  vane(p,c,l,[0,0,.062],[s*.622,.137,-.347],.156,.088,true)
  vane(p,c,l,[0,0,.069],[s*.397,.084,-.362],.105,.047,true)
 }
}
