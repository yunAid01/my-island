import {tyre,steel,cream,brass,leather,berry,sea,pi,rubber,box,oval,solid,strut,lamp,profile,rolling,type Update} from '../../parts/vehicle-parts.ts'
import {type LandVariant} from '../../../world/vehicles/local-transport.ts'
import * as T from 'three'
import {shape,group} from '../../pets/toys.ts'

export function roadster(root:T.Group,seat:number,updates:Update[],variant?:LandVariant){
 const sport=variant==='sport-car',paint=sport?0xd97687:sea
 for(const s of [-1,1]){
  rolling(root,'car',s*.765,.319,-.753,false,updates)
  rolling(root,'car',s*.765,.319,1.017,true,updates)
 }
 solid(root,sport?'sport-roadster':'roadster',p=>{
  profile(p,paint,sport?[[-1.147,.72],[-1.161,.31],[-.882,.24],[1.286,.24],[1.543,.32],[1.463,.48],[.825,.74],[.677,.55],[-.419,.55],[-.514,.77]]:[[-1.147,.707],[-1.161,.438],[-.882,.262],[1.286,.262],[1.543,.441],[1.463,.71],[.825,.832],[.677,.55],[-.419,.55],[-.514,.796]],1.31)
  box(p,leather,0,.551,.198,1.26,.048,.922)
  box(p,leather,0,seat-.122,-.014,.939,.107,.61)
  box(p,leather,0,seat+.046,-.338,1,.493,.13).rotation.x=-.129
  for(let j=-3;j<=3;j++)box(p,0xbf6043,j*.126,.877,-.29,.109,.406,.068).rotation.x=-.129
  if(sport){
   // Open wedge cockpit: low angular nose, integrated blade lights and side intakes.
   // Stock seat, hand/steering contact, tire and arch centres stay untouched.
   box(p,paint,0,.595,1.084,1.23,.13,.82).rotation.x=.27
   box(p,tyre,0,.33,1.53,.92,.11,.09);box(p,tyre,0,.27,1.50,1.38,.045,.13)
   box(p,cream,0,.604,1.086,.3,.13,.824).rotation.x=.27
  }else{
   box(p,paint,0,.716,1.089,1.24,.193,.792).rotation.x=.128
   box(p,cream,0,.816,1.089,.356,.021,.795).rotation.x=.128
   box(p,paint,0,.829,1.089,.041,.013,.794).rotation.x=.128
   box(p,tyre,0,.529,1.508,.79,.194,.119)
   for(const y of [.479,.543,.607])box(p,steel,0,y,1.572,.755,.018,.028)
  }
  box(p,steel,0,.361,1.524,1.438,.087,.13)
  box(p,steel,0,.391,-1.178,1.433,.097,.102)
  if(sport){
   for(const s of [-1,1])box(p,tyre,s*.35,.83,-.92,.08,.19,.15)
   box(p,paint,0,.95,-.93,1.26,.075,.22)
   box(p,tyre,0,.43,-1.15,1.02,.15,.095)
  }else{
   // Tail rack, strapped picnic trunk and handle.
   box(p,steel,0,.834,-.805,1.193,.079,.46)
   box(p,0xd08038,0,.985,-.805,.941,.287,.414)
   box(p,leather,0,1.139,-.805,.272,.054,.119)
  }
  for(const s of [-1,1]){
   if(sport){
    lamp(p,s*.46,.545,1.42,.105)
    box(p,0xe1595b,s*.47,.60,-1.17,.36,.055,.055)
    const vent=box(p,tyre,s*.78,.52,-.29,.035,.16,.37);vent.rotation.x=-.24
    box(p,tyre,s*.72,.34,.12,.16,.055,1.06)
   }else{
    box(p,leather,s*.303,.987,-.805,.063,.304,.43)
    box(p,brass,s*.303,.998,-1.031,.099,.08,.022)
    lamp(p,s*.54,.65,1.458,.135)
    oval(p,berry,s*.54,.649,-1.161,.099,.074,.047)
    box(p,cream,s*.71,.742,.125,.18,.064,1.061)
   }
   box(p,paint,s*.69,.55,.128,.18,.351,1.087)
   box(p,steel,s*.794,.653,-.114,.04,.048,.227)
   for(const [z,size] of [[-.762,.386],[1.042,.444]] as const){
    const arc=group(p,s*.746,.324,z)
    for(let j=-4;j<=4;j++){
     const a=j*.329
     box(arc,paint,0,size*Math.cos(a),size*Math.sin(a),.359,.108,.184).rotation.x=a
    }
   }
   strut(p,cream,[s*.602,.774,.763],[s*.596,1.202,.662],.037)
   strut(p,steel,[s*.664,.79,.703],[s*.873,1.018,.64],.024)
   oval(p,cream,s*.864,1.026,.64,.099,.08,.051)
  }
  box(p,cream,0,1.193,.658,1.245,.064,.066)
  strut(p,steel,[0,seat+.326,.472],[0,.778,.799],.055)
 })
 const glass=new T.Mesh(new T.BoxGeometry(1.17,.392,.032),
  new T.MeshStandardMaterial({color:0x9dedff,transparent:true,opacity:.29,depthWrite:false}))
 glass.position.set(0,.997,.711);glass.rotation.x=-.229
 root.add(glass)
 const steering=group(root,0,seat+.326,.472)
 solid(steering,'roadster-wheel',p=>{
  shape(p,rubber,leather,0,0,0,.37,.37,.37)
  for(const a of [pi,-pi/2,pi/2])
   strut(p,steel,[0,0,0],[.37*Math.sin(a),.37*Math.cos(a),0],.028)
  oval(p,brass,0,0,0,.091,.091,.06)
 })
 updates.push((_,__,turn)=>steering.rotation.z=-.36*turn)
}
