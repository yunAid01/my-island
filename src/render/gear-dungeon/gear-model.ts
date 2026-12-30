import * as T from 'three'
import {batch,box,group,oval,shape} from '../pets/toys.ts'
import {gearSpec,type GearChoice} from '../../world/gear-dungeon/gear.ts'
import {icon,jewel} from './motifs.ts'
const ring=new T.TorusGeometry(.5,.08,8,24),cyl=new T.CylinderGeometry(.5,.5,1,12)
const cork=0xc59b78,cream=0xffeac9,dark=0x524657
// These are deliberately rounded toy/fantasy silhouettes, not physical designs.
function foamShape(points:readonly [number,number][],depth=.23){
 const s=new T.Shape();for(let i=0;i<points.length;i++){const [x,y]=points[i]!;i?s.lineTo(x,y):s.moveTo(x,y)}
 s.closePath();return new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.06,bevelSize:.08,bevelSegments:3,steps:1})
}
const leaf=foamShape([[-.33,0],[-.45,.55],[-.33,1.37],[-.09,1.75],[.09,1.75],[.33,1.37],[.45,.55],[.33,0]])
const shovel=foamShape([[-.42,.05],[-.62,.32],[-.54,.8],[-.24,1.0],[.24,1.0],[.54,.8],[.62,.32],[.42,.05]],.17)
const axe=foamShape([[-.04,.02],[.62,.06],[.85,.34],[.83,.75],[.54,1.02],[-.04,.93]],.24)
function grip(g:T.Group,c:number,h:number,bands:number){
 shape(g,cyl,dark,0,h/2,0,.22,h,.22)
 for(let i=0;i<bands;i++)shape(g,cyl,c,0,.12+(h-.24)*i/Math.max(1,bands-1),0,.25,.075,.25)
 oval(g,c,0,.06,0,.18,.15,.18)
}
function aura(g:T.Group,c:number,y:number,s:number){
 shape(g,ring,c,0,y,-.11,s,s,.8)
}
export function gearModel(parent:T.Object3D,choice:GearChoice){
 const spec=gearSpec(choice),{base,accent,glow,tier,kind,style}=spec
 const g=group(parent),scale=.88+tier*.023
 const tierHeight=2.55+tier*.065
 if(kind==='sword'){
  grip(g,base,.76,style.bands+2)
  box(g,accent,0,.83,.04,.85+tier*.035,.23,.32)
  oval(g,glow,-(.4+tier*.016),.83,.02,.14,.14,.14);oval(g,glow,.4+tier*.016,.83,.02,.14,.14,.14)
  shape(g,leaf,accent,0,.92,-.12,scale,tierHeight/2,scale)
  box(g,cream,0,1.84,.15,.105,1.3,.07)
  if(tier>=3)icon(g,choice.island,0,.89,.22,.29)
 }else if(kind==='spear'){
  grip(g,base,.84,style.bands)
  shape(g,cyl,accent,0,1.68,0,.15,2.25,.15)
  oval(g,base,0,2.47,0,.29,.19,.29)
  icon(g,choice.island,0,2.92,0,.49+tier*.02)
  if(tier>=4)for(const s of [-1,1])oval(g,glow,s*.28,2.52,.1,.15,.21,.12)
 }else if(kind==='axe'){
  grip(g,base,.75,style.bands)
  const stalk=shape(g,cyl,accent,0,1.65,0,.2,2.2,.2);stalk.rotation.z=.035
  shape(g,axe,accent,.08,2.15,-.12,scale,scale,scale)
  shape(g,axe,base,-.14,2.14,-.08,.48,.78,.8).rotation.y=Math.PI
  icon(g,choice.island,.13,2.67,.19,.32+tier*.012)
 }else if(kind==='shovel'){
  grip(g,base,.78,style.bands+1)
  shape(g,cyl,accent,0,1.55,0,.21,1.92,.21)
  shape(g,shovel,accent,0,2.35,-.08,scale,scale,scale)
  icon(g,choice.island,0,2.77,.2,.28+tier*.018)
  oval(g,glow,0,.2,.02,.24,.19,.2)
 }else{
  grip(g,cork,.65,style.bands+1)
  const curve=new T.CatmullRomCurve3([new T.Vector3(0,.64,0),new T.Vector3(.04,1.35,0),new T.Vector3(.14,2.16,0),new T.Vector3(.45,3.05,0)])
  const geom=new T.TubeGeometry(curve,16,.075,8,false);shape(g,geom,base,0,0,0);geom.computeBoundingBox()
  for(let j=1;j<=3;j++){const p=curve.getPoint(j*.25);shape(g,ring,glow,p.x,p.y,.09,.26,.26,.28)}
  shape(g,cyl,accent,.16,.92,.04,.55,.25,.55).rotation.x=Math.PI/2;oval(g,cream,.16,.92,.21,.18,.18,.065)
  box(g,glow,.35,1.02,.15,.24,.09,.07)
  icon(g,choice.island,.36,3.07,.02,.23+tier*.012)
 }
 if(tier>=5){box(g,base,0,kind==='rod'?.83:1.02,.08,.68,.19,.27);for(let i=0;i<Math.min(style.jewels,5);i++){const a=(i-(Math.min(style.jewels,5)-1)/2)*.14;jewel(g,glow,a,kind==='rod'?.83:1.02,.22,.065+tier*.003)}}
 if(tier>=7){icon(g,choice.island,0,.36,.19,.19);for(const s of [-1,1])oval(g,glow,s*.16,.65,.12,.08,.13,.08)}
 if(tier>=9){const y=kind==='sword'?1.89:2.79;box(g,base,0,y,-.11,1.24,.12,.15);aura(g,glow,y,1.3)}
 if(tier===10){box(g,base,0,.77,.03,.65,.18,.22);for(const s of [-1,1])jewel(g,glow,s*.26,.77,.17,.085);jewel(g,cream,0,.1,.23,.14)}
 g.name=spec.title
 batch(g,true);return g
}
