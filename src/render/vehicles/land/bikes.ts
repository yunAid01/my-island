import {tyre,steel,cream,brass,leather,berry,sea,mint,forest,box,saddleForm,oval,solid,strut,disk,lamp,profile,rolling,type Point,type Update,fenderForm,teardropForm} from '../../parts/vehicle-parts.ts'
import {type LandVariant} from '../../../world/vehicles/local-transport.ts'
import * as T from 'three'
import {shape,group} from '../../pets/toys.ts'

export function twoWheels(root:T.Group,bike:boolean,seat:number,updates:Update[],variant?:LandVariant){
 const kind=bike?'bike':'motorbike',r=bike?.428:.37,key=variant??kind
 const c=variant==='road-bike'?0xebb85d:variant==='mountain-bike'?0x658c63:variant==='delivery-scooter'?0xeeac66:variant==='classic-moto'?0x9b6cb3:variant==='sport-moto'?0xd95f60:bike?mint:berry
 const rear=bike?-.638:-.762,front=bike?.894:.948
 rolling(root,kind,0,r,rear,false,updates,variant)
 const fork=rolling(root,kind,0,r,front,true,updates,variant)
 solid(fork,key+'-fork',p=>{
  for(const s of [-1,1]){
   const x=(bike?.094:.135)*s
   strut(p,steel,[x,0,0],[x,.607,-.206],.029)
   strut(p,c,[x,.045,-.015],[x,.315,-.107],bike?.038:.055)
  }
  if(!bike)shape(p,fenderForm,c,0,0,0)
 })
 solid(root,key+'-frame',p=>{
  const neck:Point=[0,seat+.163,.578],crank:Point=[0,seat-.354,.215]
  strut(p,steel,[0,r+.599,front-.21],neck,.061)
  strut(p,steel,neck,[0,seat+.326,.472],.042)
  for(const s of [-1,1]){
   const x=(bike?.093:.127)*s
   strut(p,c,[x,r,rear],[x,bike?crank[1]:seat-.503,.215],.041)
   strut(p,steel,[x,r,rear],[x,seat-.121,-.018],.034)
  }
  if(bike){
   strut(p,c,crank,[0,seat-.035,0],.049)
   strut(p,c,crank,neck,.053)
   strut(p,c,[0,.891,.049],[0,1.013,.673],.047)
   for(const v of [-1,1])strut(p,tyre,[.144,r+v*.05,rear],[.144,crank[1]+v*.107,.215],.011)
   disk(p,tyre,.144,r,rear,.055,.036)
   disk(p,steel,.144,crank[1],.215,.113,.045)
   disk(p,c,.144,crank[1],.215,.085,.049)
   // Road and trail variants retain exact native contact points. Different
   // wheel width, frame details and cargo are baked into their own geometry.
   if(variant==='road-bike'){strut(p,steel,[0,.85,.38],[0,1.12,.54],.021);oval(p,leather,0,.835,-.19,.055,.075,.1)}
   else if(variant==='mountain-bike'){strut(p,tyre,[0,.78,.38],[0,1.12,.60],.071);for(let j=0;j<8;j++){const a=.8-j*.2;box(p,c,0,r+.49*Math.cos(a),rear+.49*Math.sin(a),.13,.03,.115).rotation.x=a}}
   else{
   // Wicker basket with a raised rim and a support over the front wheel.
   strut(p,steel,[0,1.125,.623],[0,.932,.975],.024)
   for(let j=0;j<4;j++)box(p,j%2?0xd18a39:0xf4b85e,0,.96+j*.067,.98,.526+j*.025,.069,.334+j*.018)
   for(const x of [-.155,.055])oval(p,berry,x,1.212,.973,.111)
   oval(p,forest,-.063,1.324,.973,.099,.044,.038).rotation.z=.39
   }
  }else{
   profile(p,c,variant==='delivery-scooter'?[[-.86,.79],[-.42,.92],[-.17,.57],[.36,.53],[.49,1.12],[.68,1.02],[.48,.40],[-.30,.35]]:[[-.86,.79],[-.62,.83],[-.4,.78],[.2,.77],[.33,.86],[.545,1.075],[.693,.979],[.429,.379],[-.21,.351],[-.301,.688]],.399)
   // Knee-hugging tank: full behind the headstock, tapering into the seat.
   if(variant!=='delivery-scooter')shape(p,teardropForm,c,0,.95,.35,.215,.17,.3)
   else {box(p,c,0,.81,.53,.47,.55,.19);box(p,tyre,0,.50,.18,.44,.07,.50)}
   for(const s of [-1,1]){
    disk(p,steel,s*.238,.595,.035,.168,.085)
    disk(p,tyre,s*.27,.595,.035,.124,.065)
    for(let j=0;j<4;j++)box(p,steel,s*.251,.64+j*.049,.234,.079,.024,.128)
    strut(p,steel,[.162*s,.394,-.741],[.162*s,.801,-.374],.072)
    strut(p,tyre,[.283*s,.35,-.963],[.283*s,.367,-.242],.089)
    strut(p,steel,[.283*s,.35,-.934],[.283*s,.362,-.828],.094)
    strut(p,steel,[.283*s,.366,-.257],[.265*s,.507,-.057],.052)
    box(p,steel,.42*s,seat-.274,.39,.322,.06,.417)
    box(p,tyre,.283*s,seat-.327,.327,.376,.076,.098)
   }
   lamp(p,0,1.089,.79,.176)
   shape(p,fenderForm,c,0,r,rear)
  }
  if(variant==='delivery-scooter'){
   // Cargo box behind the rider, supported by a rack within the stock bike footprint.
   for(const a of [-1,1])strut(p,steel,[a*.18,.49,-.72],[a*.18,.82,-.8],.033)
   box(p,leather,0,.82,-.79,.48,.06,.41);box(p,cream,0,1.01,-.79,.47,.35,.38);box(p,c,0,1.2,-.79,.49,.055,.4);box(p,brass,0,1.01,-.985,.09,.12,.024)
  }else if(variant==='sport-moto'){
   for(const a of [-1,1])shape(p,teardropForm,c,a*.26,.82,.47,.09,.17,.36)
   box(p,sea,0,1.17,.72,.32,.2,.045).rotation.x=-.32
  }
  // The saddle is wide where the rider sits and narrows towards the tank.
  shape(p,saddleForm,leather,0,seat-.132,bike?0:-.219,bike?.22:.235,.08,bike?.21:.47)
  oval(p,berry,0,bike?.905:.8,bike?-.5:-.9,.1,.068,.06)
  if(bike)strut(p,steel,[0,.905,-.482],[0,.9,0],.02)
 })
 const bars=group(root,0,seat+.326,.472)
 solid(bars,key+'-bars',p=>{
  strut(p,steel,[-.5,0,0],[.5,0,0],.036)
  for(const s of [-1,1]){
   disk(p,leather,.376*s,0,0,.056,.252)
   if(!bike){
    strut(p,steel,[.497*s,0,0],[.556*s,.202,.067],.017)
    oval(p,steel,.55*s,.238,.071,.095,.064,.041)
   }
  }
  if(bike)oval(p,brass,.215,.048,.04,.063)
 })
 updates.push((_,__,turn)=>bars.rotation.y=.26*turn)
}
export function pedals(root:T.Group,seat:number,updates:Update[],phase:()=>number){
 const axis=group(root,0,seat-.354,.215)
 solid(axis,'cranks',p=>{
  disk(p,tyre,0,0,0,.031,.43)
  for(const s of [-1,1]){
   box(p,steel,s*.207,-s*.063,0,.036,.164,.042)
   disk(p,steel,s*.254,-s*.126,0,.027,.108)
  }
 })
 for(const s of [-1,1]){
  const pedal=group(axis,s*.32,-.126*s,0)
  pedal.name='pedal-'+s
  solid(pedal,'pedal-plate',p=>{
   box(p,tyre,0,-.028,0,.189,.056,.201)
   box(p,brass,0,-.03,0,.199,.028,.168)
  })
  updates.push(()=>{axis.rotation.x=phase();pedal.rotation.x=-phase()})
 }
}
