import {type Tones,oak,honey,espresso,brass,iron,tin,sides,sin,cos,PI,type Tooling} from './clay.ts'

export function bench(g:Tooling,[dark,roof,gem,pale]:Tones){
 const {bar,cut,beam,turn}=g
 // Pegboard, leather tool loops, crossed tongs and two steel hammers.
 bar(espresso,.15,1.466,-.237,1.15,1.353,.152)
 for(let j=0;j<5;j++)bar(oak,.15+(j-2)*.205,1.46,-.137,.196,1.244,.07)
 for(let i=-1;i<=1;i++){
  const x=i*.317+.116
  bar(brass,x,1.827,-.034,.067,.067,.122)
  if(i===0){
   for(const s of sides){
    beam(tin,x-s*.111,1.155,x+s*.049,1.665,.045,.037)
    beam(iron,x+s*.049,1.665,x+s*.029,1.784,.045,.047)
   }
   g.gem(brass,x,1.504,.099,.052,.052,.042)
  }else{
   bar(honey,x,1.551,.026,.073,.562,.08)
   bar(tin,x,1.363,.089,.222,.145,.122)
   bar(iron,x,1.363,.151,.093,.146,.017)
  }
 }
 // The drive spindle is carried by a bracket on the furnace cheek.
 beam(iron,-.529,.711,-.486,1.2,.782,.108,.119)
 beam(iron,-.517,.643,-.442,.871,.81,.082)
 bar(brass,-.486,1.202,.89,.09,.09,.284)
 g.gem(iron,-.486,1.202,1.028,.069,.069,.032)
 g.gem(brass,-.486,1.202,1.066,.041,.041,.016)
 // Tree-trunk mounting, forged horn and a hot workpiece on the face.
 turn(oak,0,.178,.88,.391,.496,.336,10)
 for(let i=0;i<10;i++){
  const a=i*PI*.2
  bar(i%2?honey:espresso,.341*cos(a),.442,.88+.34*sin(a),.019,.452,.027)
 }
 for(const y of [.28,.556])turn(iron,0,y,.88,.386,.068,.379,10)
 turn(honey,0,.649,.88,.359,.043,.354,10)
 cut(iron,.889,.348,[[-.354,.684],[.322,.684],[.266,.744],[.171,.786],[.138,.859],[.459,.883],[.459,.994],[-.544,.994],[-.423,.913],[-.226,.864],[-.157,.809],[-.224,.752]])
 bar(tin,.039,.976,.886,.849,.088,.365)
 g.gem(brass,0,.798,1.072,.064,.071,.027)
 bar(0xff7b27,.061,1.039,.891,.631,.041,.127)
 bar(0xffcd4e,-.011,1.058,.891,.385,.013,.127)
 // Raised weapon case with an empty saddle for the equipped rare model.
 const x=1.27
 bar(espresso,x,.348,.671,1.134,.355,.886)
 for(let i=-2;i<=2;i++)bar(i%2?oak:honey,x+i*.21,.358,1.121,.202,.294,.053)
 for(const s of sides)bar(iron,x+.451*s,.341,1.151,.052,.274,.019)
 bar(brass,x,.537,.729,1.197,.067,.914)
 bar(dark,x,.596,.727,1.151,.057,.886)
 turn(iron,x,.618,.96,.176,.048,.156)
 turn(brass,x,.661,.96,.161,.026,.144)
 for(const s of sides){
  const u=x+s*.424
  for(let j=0;j<3;j++){
   const a=s*(j-1)*.076
   const c=j===1?gem:j?(s<0?roof:brass):pale
   turn(c,u+a,.623,.894+.073*(j%2),.068,.109+j*.028,.072,5,a*.36)
   turn(c,u+a*1.36,.732+j*.028,.894+.073*(j%2),.072,.112+j*.025,0,5,a*.46)
  }
 }
}
