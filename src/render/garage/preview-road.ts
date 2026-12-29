import {T,box,oval,strut,solid,wheel,finishRig,warm,ink,chrome,glass,wood,type PreviewRig} from './preview-geometry.ts'
import {sportsWedge} from './preview-sports.ts'
import type {PreviewVehicle} from '../../world/garage-preview/catalog.ts'
const sides=[-1,1] as const
/** Each type has its own profile and wheels. Origin on the ground, nose +Z. */
export function twoWheeler(v:PreviewVehicle):PreviewRig{
 const root=new T.Group();root.name=v.id
 const bike=v.category==='자전거',mtb=v.id==='mountain-bike',road=v.id==='road-bike'
 const scooter=v.id==='delivery-scooter',sport=v.id==='sport-moto'
 const r=bike?.39:scooter?.29:.35,width=bike?(mtb?.16:.074):.19
 const z=bike?.66:.69
 const rolling=[wheel(root,0,r,-z,r,width),wheel(root,0,r,z,r,width)]
 const ry=bike?.94:.83
 solid(root,'road-chassis',p=>{
  if(bike){
   const frame:[[number,number,number],[number,number,number]][]=[
    [[0,r,-z],[0,.55,-.04]],[[0,.55,-.04],[0,ry,-.27]],[[0,ry,-.27],[0,.91,.48]],[[0,.91,.48],[0,.55,-.04]],[[0,ry,-.27],[0,r,-z]]]
   for(const [a,b] of frame)strut(p,v.color,a,b,mtb?.055:.035)
   strut(p,chrome,[0,r,z],[0,1.02,.48],.034)
   for(const s of sides){strut(p,v.color,[s*.045,r,z],[s*.045,.97,.51],.026);strut(p,chrome,[0,.58,-.06],[s*.14,.58,-.06],.025);box(p,ink,s*.15,.58,-.06,.18,.05,.1)}
   box(p,ink,0,ry+.085,-.29,.2,.08,.26)
   if(v.id==='city-bike'){
    box(p,warm,0,1.13,.69,.40,.25,.32)
    box(p,wood,0,1.235,.69,.36,.03,.28)
    for(const s of sides)box(p,wood,s*.19,1.15,.69,.034,.21,.31)
   }
   if(mtb){strut(p,ink,[0,.91,.48],[0,.64,.57],.064);box(p,v.color,0,1.05,-.31,.155,.06,.41)}
  }else{
   box(p,ink,0,.45,-.04,.38,.2,1.02)
   for(const s of sides)strut(p,chrome,[s*.12,r,z],[s*.12,.9,.52],.05)
   if(scooter){
    oval(p,v.color,0,.6,-.33,.3,.34,.55);box(p,v.color,0,.58,.46,.39,.44,.19)
    box(p,ink,0,.48,.08,.35,.1,.55);box(p,ink,0,.87,-.23,.3,.1,.46)
    box(p,warm,0,1.03,-.63,.52,.41,.43);box(p,v.color,0,1.25,-.63,.55,.08,.45)
    box(p,wood,0,1.05,-.86,.07,.12,.025)
   }else{
    oval(p,v.color,0,.78,.11,.3,.21,.46);box(p,ink,0,.87,-.39,.30,.11,.47)
    for(const s of sides){
     box(p,chrome,s*.19,.49,.07,.12,.26,.32)
     for(let i=0;i<4;i++)box(p,ink,s*.26,.42+i*.05,.07,.03,.022,.26)
     strut(p,chrome,[s*.17,.41,-.01],[s*.24,.36,-.66],.055)
    }
    if(sport){
     oval(p,v.color,0,.75,.53,.31,.27,.25)
     box(p,glass,0,1.02,.52,.32,.14,.05).rotation.x=-.35
     for(const s of sides)box(p,warm,s*.265,.70,.49,.06,.12,.19).rotation.x=-.25
     box(p,v.color,0,.88,-.68,.28,.106,.36)
    }
   }
   oval(p,warm,0,.93,.64,scooter?.13:.115,sport?.075:.12,.07)
   box(p,0xd65050,0,.78,-.82,.15,.075,.04)
  }
  const handleY=bike?1.12:.99
  strut(p,chrome,[0,.96,.5],[0,handleY,.51],.037)
  strut(p,chrome,[-.23,handleY,.51],[.23,handleY,.51],.026)
  for(const s of sides){
   if(road){strut(p,ink,[s*.235,handleY,.51],[s*.235,handleY-.14,.62],.03)}
   else box(p,ink,s*.23,handleY,.51,.113,.055,.055)
   if(!bike){strut(p,chrome,[s*.20,handleY,.51],[s*.31,handleY+.16,.51],.022);oval(p,ink,s*.33,handleY+.18,.51,.075,.045,.035)}
  }
 })
 let roll=0
 return finishRig(root,(_t,d,steer)=>{roll+=d/r;rolling.forEach(w=>{w.rotation.z=roll});root.rotation.z=-steer*.07*Math.min(1,d*20)})
}
export function carModel(v:PreviewVehicle):PreviewRig{
 if(v.id==='sport-car')return sportsWedge(v)
 const root=new T.Group();root.name=v.id
 const mini=v.id==='mini-car',suv=v.id==='suv',sport=false
 const w=mini?1.04:suv?1.42:1.3,len=mini?1.67:suv?2.3:2.44
 const r=suv?.38:.29,base=suv?.51:.42,roof=base+(suv?.88:sport?.46:mini?.77:.64)
 const wheelZ=len*.34,rolling=sides.flatMap(s=>[-wheelZ,wheelZ].map(z=>wheel(root,s*w*.49,r,z,r,suv?.26:.19)))
 solid(root,'car-painted-body',p=>{
  box(p,ink,0,base-.16,0,w*.92,.25,len*.93)
  oval(p,v.color,0,base+.08,0,w*.55,.31,len*.53)
  box(p,v.color,0,base+.15,0,w,.34,len*.85)
  const cabinZ=mini?-.03:sport?-.25:-.23,cabinL=mini?.95:suv?1.39:1.08
  const sill=base+.23,cabinH=roof-sill
  // The cabin is one supported solid from lower body to roof, with inset glazing.
  box(p,v.color,0,(sill+roof)/2,cabinZ,w*.83,cabinH,cabinL)
  const windowY=sill+cabinH*.58,windowH=cabinH*.57
  box(p,glass,0,windowY,cabinZ+cabinL*.49,w*.73,windowH,.048).rotation.x=-.08
  box(p,glass,0,windowY,cabinZ-cabinL*.49,w*.73,windowH,.048).rotation.x=.08
  box(p,mini?warm:v.color,0,roof+.02,cabinZ,w*.83,.12,cabinL*.88)
  for(const s of sides){
   for(const q of [-1,1]){
    box(p,glass,s*w*.42,windowY,cabinZ+q*cabinL*.23,.026,windowH,cabinL*.38)
    box(p,v.color,s*w*.443,windowY,cabinZ+q*cabinL*.47,.045,windowH+.06,.064)
   }
   box(p,v.color,s*w*.49,base+.37,cabinZ+cabinL*.3,.18,.11,.22)
   box(p,chrome,s*w*.516,base+.15,cabinZ-.05,.027,.039,.15)
   oval(p,warm,s*w*.32,base+.16,len*.49,.15,.10,.06)
   box(p,0xd64b56,s*w*.31,base+.148,-len*.5,.22,.1,.07)
   box(p,chrome,s*w*.32,base-.035,len*.51,.27,.065,.09)
   if(suv){
    box(p,chrome,s*w*.34,roof+.16,cabinZ,.035,.06,cabinL*.81)
    for(const q of [-1,1])box(p,chrome,0,roof+.16,cabinZ+q*.34,w*.67,.05,.05)
   }
  }
  box(p,ink,0,base+.075,len*.51,w*.45,.103,.042)
  for(let i=-2;i<=2;i++)box(p,chrome,i*w*.071,base+.075,len*.537,.022,.085,.02)
  box(p,warm,0,base-.035,-len*.527,.26,.10,.03)
  if(sport){for(const s of sides)box(p,ink,s*w*.26,base+.39,-len*.40,.07,.16,.10);box(p,v.color,0,base+.48,-len*.44,w*.86,.07,.23)}
  if(suv){box(p,wood,-.19,roof+.29,cabinZ-.22,.45,.24,.47);box(p,warm,.20,roof+.25,cabinZ+.15,.38,.17,.40)}
 })
 let roll=0
 return finishRig(root,(_t,d,steer)=>{roll+=d/r;rolling.forEach(w=>{w.rotation.z=roll});root.rotation.z=-steer*.04*Math.min(1,d*20)})
}
