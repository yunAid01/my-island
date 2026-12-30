import type {Sculpture} from './monster-sculpt.ts'
import {type Species,sides,stone,hare,dragon,ivory,gold} from './monster-species.ts'
import {vane} from './monster-vane.ts'
import {finned,plated,hoof} from './monster-frame.ts'

export function armour(p:Sculpture,[b,c,a,d,l]:Species,air:boolean){
 if(stone(b)){
  const tall=b==='monolith',big=tall||b==='basalt'
  for(const s of sides){
   if(big)for(let j=0;j<3;j++){
    const x=(.39+.11*j)*s,y=.39+(tall?.12:.07)*j
    p.part(tall?'crystal':'rock',j===2?c:d,x,y,-.23,.157,tall?.421:.274,.216,-s*.23)
    p.part('rock',a,x,y-.062,-.23,.169,.052,.23,-s*.23)
   }
   for(let j=0;j<3;j++){
    const x=(big?.406:.289)-.059*j,y=.071-.132*j,z=(big?.347:.25)-.029*j
    p.part('rock',j%2?d:c,s*x,y,z,big?.28:.181,.105,.122,-s*.32)
    p.stroke(a,[[s*.118,y-.131,z+.094,.009],[s*x,y-.022,z+.113,.023],[s*(x+.136),y+.019,z+.067,.003]])
   }
  }
  p.part('crystal',l,0,-.098,big?.451:.364,.104,.157,.059)
  return
 }
 if(air){
  if(b==='horse'){
   p.stroke(c,[[0,-.212,-.114,.177],[0,-.578,-.18,.145],[0,-.759,-.46,.092],[0,-.633,-.703,.076],[0,-.42,-.611,.047],[0,-.49,-.508,.003]],a,9)
  }else if(b==='ray'){
   p.stroke(d,[[0,.026,-.45,.119],[0,.031,-.753,.07],[0,.117,-1.212,.036],[0,.22,-1.56,.003]],l)
   for(const s of sides)for(let i=0;i<5;i++)p.part('bead',ivory,s*(.13+.071*i),.179-i*.011,.156-.061*i,.036,.021,.042)
  }else if(b==='glass'||b==='wasp'){
   for(let j=0;j<4;j++){
    const r=b==='glass'?.074:.213-.024*Math.abs(1-j)
    p.part('bead',j%2?d:a,0,b==='glass'?0:-.05,-.38-j*.117,r*1.03,r,.113)
   }
   if(b==='wasp')p.part('crystal',d,0,-.144,-.833,.051,.211,.052,0,-1.87)
   for(const s of sides)for(let j=0;j<3;j++)p.stroke(d,[[s*.091,0,.147-j*.122,.036],[s*.22,-.201,.117-j*.131,.023],[s*.183,-.34,.152-j*.195,.002]])
  }else if(b!=='moth'){
   for(const s of sides){
    if(b!=='bat')for(let j=0;j<3;j++)vane(p,j?c:d,a,[s*.056,0,-.317],[s*(.11+.099*j),-.026,-(b==='maple'?1.24:.88)+.1*j],.075,.07,true)
    p.stroke(gold,[[s*.107,-.109,-.045,.049],[s*.136,-.284,-.056,.04],[s*.115,-.305,.064,.002]])
   }
  }
  return
 }
 if(b==='grove'||b==='moss'){
  for(let j=0;j<11;j++){
   const t=j*2.4,x=Math.sin(t),z=Math.cos(t)
   const h=b==='grove'?.78:.39
   if(b==='grove')p.stroke(j%2?c:d,[[x*.415,-.371,z*.39,.072],[x*.306,.19,z*.296,.082],[x*.37,.51,z*.31,.012]])
   vane(p,j%2?0x378458:a,j%3?0xced753:0x9cd56c,[0,h-.298,-.081],[x*(b==='grove'?.86:.68),h-.16,z*.58-.119],.153,.262,true)
  }
 }else if(b==='acorn'||b==='briar'||b==='burr'||b==='puffer'||b==='reef'){
  const large=b==='briar'||b==='reef',fish=finned(b)
  const r=large?.54:.394
  for(let j=0;j<(large?44:23);j++){
   const t=j*2.4,y=(j+.5)/(large?44:23),u=Math.sqrt(1-y*y),x=Math.sin(t)*u,z=Math.cos(t)*u
   if(z>.42&&y<.74)continue
   const len=(large?.214:.144)+.048*Math.sin(4*j)
   const col=fish?a:j%2?d:c
   p.stroke(col,[[x*r*.79,y*r*.643,z*r*.69-.125,.094],
    [x*r,y*r*.84,z*r-.15,.099],[x*(r+len),y*(r*.89+len),z*(r+len)-.236,.02]],fish?ivory:j%3?a:0xe3cc7b,5)
  }
  if(b==='briar')for(const s of sides)for(let j=0;j<3;j++)vane(p,j?0x67824a:l,a,[.16*s,.381,-.057],[s*(.5-.057*j),.62+j*.073,-.14*j],.089)
  if(!fish)for(const s of sides)p.stroke(d,[[s*.179,.183,.22,.069],[s*.31,.421,.242,.058],[s*.37,.55,.24,.002]],a)
 }else if(b==='whale'){
  p.part('plume',d,0,.265,-.314,.059,.267,.136,0,-.72)
  for(const s of sides)for(let i=0;i<7;i++){
   const t=.16*i
   p.part('bead',l,s*(.453-.032*i),.092+.044*Math.sin(7*t),.076-.63*t,.028,.026,.031)
  }
 }else if(dragon(b)){
  for(let j=0;j<6;j++)p.part('plume',j%2?a:d,0,.396-j*.048,.206-j*.156,.066,.202-.014*j,.123,0,-.67)
  for(const s of sides)for(let j=0;j<3;j++)vane(p,ivory,a,[.104*s,.21,.311],[s*.31,.08-.104*j,.414],.078)
 }else if(plated(b)){
  for(const s of sides){
   if(b==='scarab'){
    p.part('shield',0x299788,.21*s,.21,-.298,.299,.561,.191,-s*.16,-1.35)
    p.stroke(gold,[[0,.207,-.812,.01],[s*.06,.414,-.422,.021],[s*.183,.36,.061,.016],[s*.433,.147,.124,.002]])
   }else for(let i=0;i<4;i++)p.part('rock',i%2?c:a,s*.151,.133,-.452+i*.193,.29,.118,.137,-s*.126)
  }
 }else if(hoof(b)||b==='vixen'||hare(b)||b==='hazel'){
  for(const s of sides)for(let j=0;j<4;j++){
   const y=b==='bison'?.43:.215
   vane(p,b==='bison'?d:j?ivory:a,b==='vixen'?a:ivory,[s*.092,y,.29],[s*(.415-.065*j),y-.197-.107*j,.213+.075*j],.129)
  }
 }
}
