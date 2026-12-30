import * as T from 'three'
import {spray} from '../../draw/vfx.ts'
import {group,shape} from '../../pets/toys.ts'
import {cut,cream,gold,sides} from '../../vehicles/transport.ts'
import {red,rose,teal,navy,blue,wood,bar,gem,hoop,lathe,star,spire} from '../park-craft.ts'
import {paint} from '../island/paint.ts'
import {atelierMesh} from '../../atelier/atelier.ts'
import {PI,sin,cos} from './paint.ts'

const stone=0xffdfaa,deep=0x244279
export function palace(scene:T.Scene){
 const g=new T.Group(),court=group(g,0,0,-25)
 const arch:[number,number][]=[[-.39,0],[-.39,.89],[-.27,1.19],[0,1.352],[.27,1.19],[.39,.89],[.39,0]]
 function opening(p:T.Group,x:number,y:number,z:number,s:number){
  const bay=group(p,x,y,z)
  bay.scale.setScalar(s)
  cut(bay,cream,arch,.102,.033)
  cut(bay,blue,arch,.082,.009,0,.063,.059).scale.set(.834,.878,1)
  bar(bay,gold,0,.581,.122,.057,1.131,.034)
  bar(bay,gold,0,.712,.122,.682,.054,.039)
  bar(bay,rose,0,.025,.022,.981,.116,.209)
 }
 function tower(p:T.Group,x:number,z:number,c:number,h:number,r:number){
  const base=group(p,x,0,z)
  lathe(base,stone,[[r*1.13,0],[r*1.13,.463],[r,.78],[r,h-.861],[1.041*r,h-.55],[1.14*r,h-.378],[1.14*r,h]],12)
  for(const y of [.446,h-.684,h-.135])hoop(base,y===.446?rose:gold,0,y,0,r*(y===.446?1.126:y===h-.684?1.05:1.139),.089).rotation.x=PI/2
  // A deliberately understated limestone coursing, alternating recessed
  // seams and proud corner pillars. Windows keep their full openings.
  for(let j=0;j<Math.floor((h-1.25)/.69);j++){
   const y=.87+j*.69
   if(y>h-2.59&&y<h-1.05)continue
   hoop(base,j%2?0xe5ba90:0xcea47d,0,y,0,r+.006,.029).rotation.x=PI/2
  }
  for(let k=0;k<8;k++){
   const a=(k+.5)*PI/4
   const pilaster=group(base,cos(a)*r*.87,.0,sin(a)*r*.87)
   pilaster.rotation.y=PI/2-a
   for(const y of [.64,h-.82]){
    bar(pilaster,0xffefd4,0,y,.078,.17,.31,.19)
   }
  }
  for(const a of [-1.05,0,1.05]){
   const pane=group(base)
   pane.rotation.y=a
   opening(pane,0,h-2.49,r*.99,1.06)
  }
  spire(base,0,h,0,r*1.13,c)
 }
 bar(court,rose,0,.437,0,12.72,.978,6.35)
 bar(court,stone,0,2.413,0,12.46,3.34,6.22)
 for(const y of [.962,3.91])bar(court,cream,0,y,0,12.72,.295,6.42)
 for(let i=-7;i<=7;i++)bar(court,i%2?stone:cream,i*.832,4.185,3.09,.431,i%2?.918:.448,.287)
 // Masonry panel reliefs and slender ivory pilasters keep the castle's
 // long front from reading as an undecorated rectangular block.
 for(const side of sides){
  for(let j=0;j<6;j++){
   const z=-2.7+j*1.08
   bar(court,j%2?0xe5be93:0xeac8a0,side*6.235,1.44,z,.035,.672,1.045)
   bar(court,0xf7e8c9,side*6.255,2.91,z,.067,1.68,.094)
   bar(court,0xe0b88d,side*6.268,1.98,z,.072,.12,.31)
  }
  for(const x of [2.53,4.05]){
   bar(court,0xf5e1be,side*x,2.4,3.146,.125,2.52,.079)
   bar(court,0xffedc9,side*x,1.14,3.175,.215,.19,.13)
   bar(court,0xffedc9,side*x,3.62,3.175,.215,.19,.13)
  }
 }

 for(const s of sides){
  tower(court,s*4.21,-1.61,blue,7.95,1.393)
  tower(court,s*5.56,2.065,red,5.228,1.192)
  for(let j=0;j<2;j++)opening(court,s*(2.86+j*.926),1.875,3.146,.843)
 }
 const centre=group(court,0,0,.42)
 tower(centre,0,-.86,teal,9.81,2.086)
 bar(centre,cream,0,3.087,.84,4.978,6.302,4.54)
 bar(centre,rose,0,5.953,.84,5.36,.312,4.852)
 cut(centre,deep,[[-2.681,6.002],[0,8.824],[2.68,6.002]],4.84,.028,0,0,.835)
 for(const s of sides){
  bar(centre,blue,s*1.4,7.384,.849,.255,4.1,5.319).rotation.z=s*.766
  bar(centre,gold,s*1.4,7.374,3.51,.166,4.24,.163).rotation.z=s*.766
  bar(centre,red,s*2.214,3.011,3.143,.27,5.913,.192)
  for(const y of [.436,4.92,5.467])bar(centre,gold,s*2.211,y,3.144,.384,.166,.246)
 }
 cut(centre,red,arch,.165,.022,0,.13,3.155).scale.set(4.515,3.13,1)
 cut(centre,wood,arch,.146,.026,0,.136,3.259).scale.set(4.062,2.801,1)
 for(let i=-4;i<=4;i++)bar(centre,0xb56143,i*.307,1.353,3.345,.268,2.41,.079)
 for(const s of sides){
  hoop(centre,gold,s*.354,1.367,3.429,.138,.044)
  for(const y of [.584,2.121])bar(centre,navy,s*1.22,y,3.42,.688,.108,.065)
 }
 star(centre,0,3.15,3.36,.428)
 const z=3.63
 shape(centre,new T.CircleGeometry(1.27,32),cream,0,6.279,z)
 hoop(centre,gold,0,6.279,z,1.204,.12)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  gem(centre,i%3?teal:red,cos(a)*.933,6.279+sin(a)*.933,z+.097,i%3?.061:.118)
 }
 bar(centre,navy,-.234,6.429,z+.089,.081,.671,.108).rotation.z=.98
 const hand=new T.Group()
 bar(hand,navy,0,.362,0,.086,.84,.076)
 gem(hand,red,0,0,.044,.159)
 const arm=paint(hand,'park-clock')
 arm.position.set(0,6.279,-25+.42+z+.168)
 const castle=paint(g,'park-palace')
 scene.add(castle,arm)
 return {castle,arm}
}
export function fountain(scene:T.Scene){
 const basin=atelierMesh('fountain')
 basin.name='park-fountain'
 basin.position.set(26,0,-23)
 // Eight jets from the rim arc inward over the star and drop into the upper
 // bowl: launch 7.2 up and 2.5 inward under g = 10.
 const jets=spray({count:320,life:1.12,velocity:[0,7.21,0],spread:.07,gravity:10,radius:3.39,ring:-2.46,jets:8,size:[.16,.22],color:[0xffffff,0xbdeef0],opacity:.85,seed:7})
 const splash=spray({count:120,life:.5,velocity:[0,1.6,0],spread:.6,gravity:10,radius:.7,size:[.14,.08],color:[0xffffff,0xd4f6f2],opacity:.7,seed:9})
 // Twelve carved lips on the upper bowl (h 2.2, r 1.62) pour over the edge:
 // water leaves sideways at about 1.1 and falls 1.6 into the basin, landing
 // near r 2.25 after sqrt(2*1.6/9.8) = .57 s, where it splashes.
 const pour=spray({count:600,life:.57,velocity:[0,-.1,0],spread:.05,gravity:9.8,radius:1.62,ring:1.1,jets:12,size:[.14,.18],color:[0xf4feff,0xa9e6ea],opacity:.8,seed:11})
 const land=spray({count:96,life:.32,velocity:[0,.8,0],spread:.32,gravity:9.8,radius:2.25,jets:12,size:[.1,.06],color:[0xffffff,0xd4f6f2],opacity:.7,seed:13})
 const drops=jets.points
 drops.name='park-mist';pour.points.name='park-overflow'
 drops.position.set(26,.54,-23);splash.points.position.set(26,2.24,-23)
 pour.points.position.set(26,2.15,-23);land.points.position.set(26,.56,-23)
 scene.add(basin,drops,splash.points,pour.points,land.points)
 return (t:number)=>{for(const e of [jets,splash,pour,land])e.time.value=t}
}
