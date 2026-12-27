import * as T from 'three'
import {group,box,oval,batch,shape} from './toys.ts'
import {type Play} from '../world/play.ts'
import {danceStep,isDance,type DanceStep} from '../world/dance.ts'

const wood=0xa95c35,honey=0xeaa85b,cream=0xfff4ce,berry=0xf14b57,mint=0x23aa9b,gold=0xffc633
export function playground(root:T.Group,body:T.Group,arms:T.Group[],legs:T.Group[],park:boolean,
 poseFeet?:(step:DanceStep)=>void){
 const color=park?berry:mint
 const props=group(root)
 const mat=group(props),chair=group(props),swing=group(props),sled=group(props),bounce=group(props)
 const mallet=group(props),wand=group(props),stars=group(props)
 mallet.name='toy-hammer-mallet';stars.name='toy-hammer-dizzy-stars'
 const pivot=group(swing,0,2.9,0)
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  box(mat,i%2&&j%2?berry:i%2||j%2?0xffaaa0:cream,i*.26,.035,j*.26,.263,.05,.263)
 }
 box(mat,wood,-.57,.19,.42,.49,.26,.42)
 for(let i=0;i<3;i++)box(mat,honey,-.57,.1+i*.091,.42,.51,.052,.44)
 for(let i=-1;i<=1;i++)oval(mat,i?berry:gold,-.57+i*.12,.34,.41+i*.06,.105)
 for(let i=-1;i<=1;i+=2){
  box(mat,wood,-.57+i*.22,.4,.42,.045,.32,.06)
  for(const s of [-1,1])box(chair,wood,i*.42,.27,0,.075,.65,.075).rotation.x=s*.73
  box(chair,honey,i*.46,.68,0,.085,.075,.67)
  box(swing,wood,i*.79,1.47,0,.13,2.94,.16)
  box(swing,honey,i*.79,.08,0,.19,.16,1.52)
  box(pivot,cream,i*.55,-1.2,0,.042,2.41,.042)
  oval(pivot,gold,i*.55,0,0,.095)
  box(sled,berry,i*.39,.085,0,.082,.12,1.6)
  box(sled,berry,i*.39,.18,.79,.085,.33,.105).rotation.x=.59
  box(sled,wood,i*.39,.16,0,.075,.14,1.22)
 }
 box(mat,wood,-.57,.55,.42,.49,.06,.06)
 box(mat,mint,.58,.21,.45,.19,.32,.19)
 box(mat,cream,.58,.395,.45,.2,.06,.2)
 box(chair,color,0,.49,0,.96,.13,.79)
 box(chair,color,0,.87,-.395,.96,.85,.11).rotation.x=-.16
 for(let i=-2;i<=2;i++)box(chair,cream,i*.18,.88,-.34,.07,.77,.022).rotation.x=-.16
 box(swing,honey,0,2.91,0,1.95,.18,.22)
 box(pivot,honey,0,-2.42,0,1.26,.14,.66)
 for(let i=-2;i<=2;i++)box(sled,i%2?honey:cream,i*.184,.264,0,.172,.105,1.43)
 oval(bounce,color,0,.17,0,.91,.17,.91)
 oval(bounce,0x344565,0,.25,0,.78,.112,.78)
 box(mallet,gold,0,.54,0,.098,1.16,.098)
 box(mallet,berry,0,1,0,.39,.44,.54)
 for(const s of [-1,1])for(let i=0;i<3;i++)
  oval(mallet,i===2?gold:berry,0,1,s*(.27+i*.098),.244,.244,.074)
 box(wand,gold,0,.15,0,.042,.33,.042)
 for(let i=0;i<12;i++)oval(wand,cream,.112*Math.cos(i*.524),.405+.112*Math.sin(i*.524),0,.036)
 for(const g of [mat,chair,pivot,sled,bounce,mallet,wand])batch(g)
 const bubbles=Array.from({length:9},(_,i)=>{
  const bubble=group(props)
  const orb=oval(bubble,[0x84ebff,0xffbbde,0x95ffde][i%3]!,0,0,0,.15)
  orb.material=orb.material.clone()
  Object.assign(orb.material,{transparent:true,opacity:.47,depthWrite:false})
  oval(bubble,0xffffff,.057,.081,.101,.033)
  return bubble
 })
 // Thick five-point stars remain legible at the island camera distance.
 const starShape=new T.Shape()
 for(let i=0;i<10;i++){
  const a=Math.PI/2+i*Math.PI/5,r=i%2?.072:.17
  if(i===0)starShape.moveTo(Math.cos(a)*r,Math.sin(a)*r)
  else starShape.lineTo(Math.cos(a)*r,Math.sin(a)*r)
 }
 starShape.closePath()
 const starGeo=new T.ExtrudeGeometry(starShape,{depth:.035,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:1,steps:1})
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3
  shape(stars,starGeo,i%2?cream:gold,.68*Math.sin(a),i%2?.07:0,.68*Math.cos(a)).rotation.y=a
 }
 batch(stars)
 props.visible=false
 const models:Partial<Record<Play,T.Group>>={picnic:mat,chair,swing,sled,bounce,hammer:mallet,bubbles:wand}
 return (game:Play|'',t:number,age:number,hit:number,seat=park?1:0,away?:number,pressure=0)=>{
  props.visible=!!game||hit>0
  if(!props.visible)return
  for(const g of props.children)g.visible=false
  const model=game&&models[game]
  if(model)model.visible=true
  if(game==='chair'||game==='picnic'||game==='swing'||game==='sled'){
   const a=game==='swing'?.51*Math.sin(t*2.15):0
   pivot.rotation.x=a
   body.position.z=-2.42*Math.sin(a)
   body.position.y=(game==='picnic'?-.22:game==='sled'?.037:.27)+2.42*(1-Math.cos(a))
   legs.forEach(l=>l.rotation.x=-1.36+a*.47)
   arms.forEach((arm,i)=>{
    arm.rotation.x=game==='swing'?-2.58:game==='picnic'?-1.44-.84*Math.sin(t*3+i):-.89
    arm.rotation.z=(i?1:-1)*(game==='swing'?.55:.27)
   })
  }
  if(isDance(game)){
   const d=danceStep(game,t,seat)
   body.position.set(d.shift,d.bob+d.hop,0)
   body.rotation.set(.25*d.nod,d.spin+d.turn,d.lean)
   arms.forEach((arm,i)=>{
    const step=d.limbs[i]!
    arm.rotation.set(-step.reach,0,(i?1:-1)*step.open)
   })
   poseFeet?.(d)
  }
  if(game==='bounce'){
   const phase=t*3.15
   const u=Math.abs(Math.sin(phase))
   body.position.y=.09+1.44*u*u
   body.rotation.z=0
   arms.forEach((arm,i)=>arm.rotation.z=(i?1:-1)*(.4+u*1.86))
   legs.forEach((leg,i)=>leg.rotation.x=(i?1:-1)*.57*Math.sin(phase))
  }
  if(hit>0){
   stars.visible=true
   const squash=pressure*(.81*T.MathUtils.smoothstep(hit,.2,.91)-.09*Math.sin(hit*Math.PI*3))
   body.scale.set(1+.46*squash,1-squash,1+.38*squash)
   const tumble=hit**.65*(1-pressure),direction=away===undefined?(seat?Math.PI/2:-Math.PI/2):away-root.rotation.y
   body.position.y+=.42*tumble*tumble
   body.rotation.z-=Math.sin(direction)*1.34*tumble
   body.rotation.x+=Math.cos(direction)*1.34*tumble
   arms.forEach((arm,i)=>arm.rotation.set(-.72*tumble,0,(i?1:-1)*(.15+1.18*tumble)))
   legs.forEach((leg,i)=>leg.rotation.x=(i?1:-1)*.58*tumble)
   body.updateMatrix()
   stars.position.set(0,1.48,0).applyMatrix4(body.matrix)
   stars.position.y+=.78
   stars.rotation.y=t*8;stars.scale.setScalar(.55+.45*Math.sqrt(hit))
  }
  if(game==='hammer'||game==='bubbles'){
   // Wind up, snap down at contact and follow through; animate from action age, not local login time.
   const wind=T.MathUtils.smoothstep(age,0,.30)
   const down=T.MathUtils.smoothstep(age,.30,.55)
   const recover=T.MathUtils.smoothstep(age,.60,1)
   const strike=down*(1-recover)
   if(game==='hammer'){
    body.rotation.x+=.20*strike-.12*wind*(1-down)
    body.rotation.y+=.28*wind*(1-down)-.18*strike
    arms[0]!.rotation.z=-.35-.50*wind*(1-recover)
   }
   const arm=arms[1]!
   arm.rotation.set(game==='hammer'?-1.40-1.50*wind*(1-down)+.42*strike:-1.62,0,.18)
   arm.updateMatrix();body.updateMatrix()
   const tool=game==='hammer'?mallet:wand
   tool.position.set(0,-.291,0).applyMatrix4(arm.matrix).applyMatrix4(body.matrix)
   tool.rotation.set(game==='hammer'?-.90*wind*(1-down)+1.77*strike:0,0,game==='hammer'?.43*strike:.1)
   if(game==='bubbles')bubbles.forEach((b,i)=>{
    const u=(t*.39+i/9)%1
    b.visible=true
    b.position.set(.42+u*Math.sin(3*t+i),1.21+u*1.92,.36+u*1.5)
    b.scale.setScalar((.6+i%3*.42)*Math.sin(Math.PI*u))
   })
  }
 }
}
