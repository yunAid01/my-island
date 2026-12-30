import * as T from 'three'
import {batch,box,group,shape} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'
import {type Build,dark,oak,cream,honey,pearl,navy,green,blue,cherry,sides,disc,loop,joint,lamp,cabinet} from './parts.ts'

export const fridge:Build=(model,g,c)=>{
 cabinet(g,1.36,1.062,2.22,c)
 box(g,pearl,0,1.197,-.454,1.172,2.07,.06)
 for(const y of [.332,.884,1.464])box(g,cream,0,y,.052,1.174,.049,.821)
 for(let j=-1;j<=1;j++){
  const k=j*.321
  box(g,0x9ed7b1,k,.51,0,.251,.288,.303)
  shape(g,disc,j?cherry:honey,k,1.065,.128,.133,.31,.133)
  shape(g,disc,cream,k,1.249,.128,.126,.077,.126)
 }
 box(g,c,0,1.942,.43,1.21,.858,.177)
 box(g,pearl,.278,1.952,.538,.42,.396,.041).rotation.z=.134
 carve('roseHeart',g,cherry,.288,1.975,.567,.132,.114,.016)
 const hinge=joint(model,'cooler-door',-.617,.876,.422)
 box(hinge,c,.617,0,0,1.233,1.198,.178)
 for(const y of [-.22,.22])box(hinge,oak,1.039,y,.128,.089,.068,.13)
 box(hinge,honey,1.039,0,.172,.096,.555,.096)
 box(hinge,pearl,.62,-.326,-.115,1.08,.19,.164)
 batch(hinge)
 const light=lamp(model,cream,0,1.412,.238,.826)
 return u=>{hinge.rotation.y=-u*1.51;light.emissiveIntensity=u*3}
}
function kitchen(g:T.Group,w:number,c:number){
 cabinet(g,w,1.041,.733,c)
 for(const s of sides){
  box(g,c,s*(w-.226)/4,.557,.433,(w-.255)/2,.608,.077)
  box(g,honey,.12*s,.611,.481,.069,.224,.066)
 }
 box(g,cream,0,.962,0,w+.068,.147,1.122)
}
export const counter:Build=(model,g,c)=>{
 kitchen(g,1.975,c)
 box(g,navy,-.477,1.049,0,.831,.076,.861)
 shape(g,disc,dark,-.477,1.102,0,.353,.054,.353)
 const heat=shape(model,loop,cherry,-.477,1.139,0,.316,.32,.146)
 heat.rotation.x=Math.PI/2
 heat.material=heat.material.clone()
 heat.material.emissive.setHex(0xff4702)
 shape(g,disc,navy,-.477,1.229,0,.294,.186,.294)
 shape(g,disc,honey,-.477,1.324,0,.274,.018,.274)
 box(g,dark,-.482,1.237,.331,.094,.068,.435)
 const board=group(g,.473,1.083,.044)
 box(board,oak,0,0,0,.746,.087,.752)
 for(let j=0;j<6;j++)shape(board,disc,j%2?green:cherry,.052*j-.201,.128,.176-.072*j,.094,.045,.093).rotation.x=1.38
 const knife=joint(model,'knife',.572,1.227,-.098)
 box(knife,0xa3cde1,0,.009,.118,.037,.167,.381)
 box(knife,dark,0,.072,.424,.064,.083,.251)
 batch(knife)
 const steam=joint(model,'steam',-.477,1.341)
 for(let j=-1;j<=1;j++)carve('flame',steam,pearl,j*.129,.161+.062*Math.cos(j*3),0,.059,.162,.012)
 return (u,t)=>{
  heat.material.emissiveIntensity=u*2.8
  knife.rotation.x=-(.46+.45*Math.sin(8*t))*u
  steam.visible=u>.01
  steam.scale.y=u*(.8+.27*Math.cos(5*t))
  steam.rotation.z=.17*Math.cos(4*t)
 }
}
export const sink:Build=(model,g,c)=>{
 kitchen(g,1.81,c)
 box(g,0x547b91,-.189,1.044,.031,1.088,.064,.75)
 box(g,0x95cada,-.189,1.082,.031,.91,.026,.61)
 shape(g,disc,navy,-.189,1.105,.032,.084,.032,.084)
 for(let i=0;i<6;i++)box(g,0x97adbb,.42+.068*i,1.051,.035,.042,.065,.674)
 shape(g,disc,navy,-.179,1.268,-.415,.06,.489,.06)
 box(g,0x76a4bc,-.179,1.481,-.201,.113,.104,.505)
 shape(g,disc,navy,-.179,1.434,.019,.072,.139,.072)
 const knob=joint(model,'tap',.156,1.117,-.424)
 box(knob,c,0,0,0,.07,.172,.22)
 const water=joint(model,'water-stream',-.179,1.389,.019)
 shape(water,disc,blue,0,-.149,0,.041,.298,.041)
 const ripple=shape(model,loop,pearl,-.179,1.126,.019,.15,.153,.064)
 ripple.rotation.x=Math.PI/2
 return (u,t)=>{
  water.visible=ripple.visible=u>.01
  water.scale.y=u
  knob.rotation.y=-1.4*u
  ripple.scale.setScalar(.067+.195*((t*2.44)%1))
 }
}
