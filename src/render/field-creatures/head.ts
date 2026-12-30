import type {Shape,Carve} from './profiles.ts'
import {sides,ink,ivory,gold} from '../monsters/monster-species.ts'
import {hide} from '../monsters/monster-hide.ts'
import {vane} from '../monsters/monster-vane.ts'
import {bird,beak} from './flight.ts'

const crust=(k:string)=>k==='crab'||k==='hermit'
const insect=(k:string)=>['mantis','crawler','firefly','fritillary','locust'].includes(k)
function width({kind:k,w}:Shape){
 return k==='angler'?.372:crust(k)?.232:insect(k)?.169:Math.min(.324,Math.max(.211,w*.89))
}
export const eyes:Carve=(p,m)=>{
 const {kind:k,a,d}=m
 const one=k==='orbit'||k==='lunar',long=k==='caiman'||k==='pangolin'||k==='salamander'||k==='boar'
 const r=one?.111:k==='angler'?.083:insect(k)?.063:bird(m)?.057:.064
 for(const s of one?[0]:sides){
  const x=s*(bird(m)?.125:width(m)*.588),z=bird(m)?.141:one?.239:long?.197:.194
  const y=crust(k)?.135:k==='angler'?.078:long?.068:.013
  if(crust(k))p.stroke(d,[[s*.112,0,.067,.038],[x,y,z,.028]])
  p.part('bead',ink,x,y,z,r*1.14,r*1.19,r*.568,0,0,s*.321)
  p.part('bead',one?0x9ffff5:a,x,y,z+r*.241,r,r*1.061,r*.461,0,0,s*.321)
  p.part('bead',ink,x-s*.004,y+r*.066,z+r*.446,r*.864,r*.92,r*.348,0,0,s*.321)
  p.part('bead',ivory,x-r*.215,y+r*.369,z+r*.802,r*.288,r*.276,r*.118)
 }
}

export const skull:Carve=(p,m)=>{
 const {kind:k,c,a,d}=m
 if(bird(m))return beak(p,m)
 const w=width(m),fish=k==='angler',long=k==='caiman'||k==='pangolin'||k==='salamander'
 const h=fish?.28:long?.151:insect(k)?.149:k==='boar'?.228:.185
 const z=k==='caiman'?.451:long||k==='boar'?.351:.256
 const coat=k==='morel'?0xffd599:k==='lunar'?d:c
 hide(p,[[-.268,0,0,0],[-.13,w*.839,-h*.839,h],[.051,w,-h,h],[.197,w*.762,-h*.789,h*.71],
  [z,w*(k==='caiman'?.623:.341),-h*.625,h*.24],[z+.027,0,-.043,-.043]],coat,ivory,k==='lunar'?.52:.896)
 if(k==='boar'||k==='walrus')p.part('helm',d,0,-.052,z,.111,.065,.042)
 if(k==='glider'||k==='sabre'||k==='kirin')p.part('claw',ink,0,-.021,z+.017,.061,.026,.027)
 if(fish){
  p.stroke(ink,[[-.178,-.061,.228,.009],[-.088,-.091,.275,.013],[0,-.083,.288,.01],[.088,-.091,.275,.013],[.178,-.061,.228,.009]])
  for(const s of sides)p.part('bead',0xee9887,s*.237,-.055,.211,.044,.021,.021)
 }
 for(const s of sides){
  if(k==='walrus'||k==='sabre'||k==='boar'){
   const up=k==='boar',r=s*(up?.146:k==='walrus'?.111:.128)
   p.stroke(ivory,[[r,-.072,z-.04,.047],[r*1.17,up?.017:-.196,z+.04,.037],[r*1.26,up?.087:k==='walrus'?-.289:-.201,z+.037,.014]])
   if(!up)for(let i=0;i<3;i++)p.stroke(k==='walrus'?ivory:d,[[s*.067,-.037-i*.022,z+.014,.008],[s*.178,-.043-i*.039,z+.039,.005],[s*.311,-.017-i*.059,z,.001]])
  }
  if(k==='boar'||k==='sabre'||k==='glider'||k==='kirin'){
   p.part('shield',d,w*.78*s,h*.873,-.031,.084,k==='kirin'?.191:.142,.082,Math.PI-s*.518)
   p.part('shield',a,w*.78*s,h*.861,.006,.054,.099,.062,Math.PI-s*.518)
  }
  if(k==='kirin'){
   if(s===1)p.stroke(gold,[[0,.105,0,.089],[0,.371,.069,.045],[0,.652,.183,.001]])
   vane(p,ivory,a,[s*.044,.095,.038],[s*.269,.407,-.318],.087)
  }
  if(insect(k))p.stroke(d,[[s*.061,.105,.043,.026],[s*.173,.248,.064,.014],[s*.298,.319,.178,.004]],a)
  if(k==='salamander')for(let i=0;i<3;i++)vane(p,a,gold,[s*.142,.025,.061],[s*(.37+.041*i),.18-.127*i,-.168],.066)
  if(long||k==='cobra')p.stroke(ink,[[0,-.041,z+.028,.008],[s*w*.34,-.057,z+.005,.009],[s*w*.76,-.012,.189,.002]])
  if(k==='cobra')p.stroke(0xe75548,[[0,-.045,z,.017],[0,-.06,.399,.011],[s*.042,-.085,.506,.001]])
  if(k==='caiman')p.part('plume',ivory,s*w*.533,-.051,z,.021,.032,.018,Math.PI)
  if(!fish&&!long&&!insect(k)&&k!=='orbit'&&k!=='lunar'&&k!=='cobra')
   p.stroke(ink,[[0,-.058,z+.023,.007],[s*.044,-.074,z+.013,.009],[s*.093,-.046,z-.006,.005]])
  if(k==='lunar')p.stroke(a,[[s*.128,-.083,0,.047],[s*.377,.069,-.073,.094],[s*.416,.34,-.067,.061],[s*.233,.436,-.039,.019]],ivory)
 }
 if(fish){
  p.stroke(d,[[0,.19,-.081,.036],[0,.549,.04,.026],[0,.604,.439,.019],[0,.392,.587,.008]],a)
  p.part('bead',0xffed9d,0,.379,.584,.092)
 }
}
