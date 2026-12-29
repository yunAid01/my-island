import * as T from 'three'
import {dragonForms} from './dragon-forms.ts'
import {carve} from './carvings.ts'
import {finishMesh} from './finishes.ts'
import {tailored} from './tailoring.ts'
import {cut} from './transport.ts'
import {batch,box,group,oval,shape} from './toys.ts'
import {sweep,v3} from './sweep.ts'

const mint=0x66daac,teal=0x1698a5,ivory=0xfff4a1,brass=0xffbb3e
const saddleBrown=0x673533,leather=0xa64832,red=0xd53c43
const {sin,cos,PI}=Math
const sides=[-1,1] as const
const seat=2.1
const pulse=(x:number)=>Math.max(0,1-x*x)**2
const tube=(points:T.Vector3[],radius:number)=>new T.TubeGeometry(new T.CatmullRomCurve3(points),20,radius,7)

// The membrane hangs between five fingers. Sample the same radii for the
// ribs and the fabric, with extra sag between fingers and a scalloped edge.
function sails(){
 const wrist=new T.Vector3(.81,.13,.57)
 const tips=[
  [2.68,.024,-.78],[2.15,-.089,-1.14],[1.48,-.18,-1.54],
  [.71,-.137,-1.37],[-.05,-.11,-.98],[-.18,-.084,.26]
 ].map(([x,y,z])=>new T.Vector3(x,y,z))
 const bend=(v:T.Vector3,u:number)=>{
  const f=wrist.clone().lerp(v,u)
  f.y+=.105*sin(PI*u)
  f.z+=.084*sin(PI*u)
  return f
 }
 const positions:number[]=[],colors:number[]=[],indices:number[]=[]
 const gold=new T.Color(0xc6f7ae),turquoise=new T.Color(0x259eab)
 const n=10
 for(let i=0;i<=n*(tips.length-1);i++){
  const j=Math.min(Math.floor(i/n),tips.length-2),v=i/n-j
  const end=tips[j]!.clone().lerp(tips[j+1]!,v),fold=sin(PI*v)
  for(let k=0;k<=n;k++){
   const u=k/n
   const p=bend(end,u*(1-.087*fold*u))
   p.y-=.1*fold*sin(PI*u)
   positions.push(...p.toArray())
   colors.push(...turquoise.clone().lerp(gold,.09+.72*fold*u).toArray())
   const b=i*(n+1)+k
   if(i&&k)indices.push(b-1,b-n-2,b,b,b-n-2,b-n-1)
  }
 }
 const cloth=new T.BufferGeometry()
 cloth.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 cloth.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 cloth.setIndex(indices)
 cloth.computeVertexNormals()
 const fabric=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.68})
 const fingers=tips.map((tip,i)=>tube([0,.27,.55,.8,1].map(u=>bend(tip,u)),i===0?.071:.032))
 const arm=tube([new T.Vector3(-.18,-.02,.06),new T.Vector3(.21,.061,.326),wrist],.111)
 return {cloth,fabric,fingers,arm,wrist}
}

const hornPaint=new T.MeshStandardMaterial({vertexColors:true,roughness:.45})

// Ringed ivory horns leave the skull just behind the ears, rise a little,
// then sweep back over the neck with a slight outward flare.
const hornForm=(()=>{
 const base=new T.Color(0xd9c58d),tip=new T.Color(0xfffbe6),groove=new T.Color(0xb39c64)
 return sweep(v3([[0,-.02,.01],[.02,.11,-.05],[.05,.17,-.16],[.08,.18,-.29],[.1,.15,-.4]]),
  u=>.064*(1-u)**.8+.004,32,10,1,
  u=>(u<.7&&Math.abs(sin(u*PI*7))<.2?groove:base).clone().lerp(tip,u**1.4))
})()
// Jaw frills: three spines joined by a thin fan behind each cheek.
const frillForm=(()=>{
 const o=new T.Shape()
 o.moveTo(0,-.07)
 o.quadraticCurveTo(.08,-.1,.21,-.12)
 o.quadraticCurveTo(.13,-.055,.18,-.015)
 o.quadraticCurveTo(.1,-.005,.2,.06)
 o.quadraticCurveTo(.09,.05,.12,.12)
 o.quadraticCurveTo(.05,.07,0,.07)
 o.closePath()
 return new T.ExtrudeGeometry(o,{depth:.012,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2,curveSegments:6}).translate(0,0,-.006)
})()
// The shin keeps a knee at the top, a calf bulge, then a narrow ankle.
const shinForm=new T.LatheGeometry([
 [0,1.06],[.62,1],[.93,.82],[1,.5],[.92,.1],[.74,-.35],[.66,-.75],[.6,-.95],[0,-1.03]
].map(([r,y])=>new T.Vector2(r!,y!)),14)
const toeForm=sweep(v3([[0,.07,-.07],[0,.08,.02],[0,.068,.1],[0,.058,.13]]),u=>.064*(1-.3*u)*Math.min(1,(1-u)*7),10,9,1.15)
const wristForm=sweep(v3([[-.1,0,.06],[0,.02,0],[.1,.05,-.06],[.17,.1,-.04]]),u=>.12*(1-u)**.7+.006,12,10,.85)
// A soft ridge over each eye gives the king a steadier look.
const browForm=sweep(v3([[-.085,-.018,-.01],[-.03,.008,.012],[.03,.012,.012],[.085,-.008,-.012]]),u=>.026*Math.sin(PI*u)**.6+.002,14,8,.7)
// The throat fills the underside from the chest bib to the chin, so the
// head grows out of the body instead of resting on it.
const throatPath=new T.CatmullRomCurve3(v3([[0,0,1.0],[0,-.04,1.5],[0,.05,1.95],[0,.2,2.35],[0,.36,2.62]]))
const throatRadius=(u:number)=>(.5-.24*u**1.4)*Math.min(1,(1-u)*6+.3)
const throatForm=sweep(throatPath.points,throatRadius,26,22,1)
// Cream folds wrap the front of the throat like the belly plates, closer
// together under the chin where the skin bunches when the head lifts.
const throatFolds=(()=>{
 const parts:T.BufferGeometry[]=[]
 for(let i=0;i<5;i++){
  const u=.34+.5*(i/4)**.85,c=throatPath.getPointAt(u),t=throatPath.getTangentAt(u)
  const side=new T.Vector3(1,0,0),down=new T.Vector3().crossVectors(side,t).normalize()
  if(down.y>0)down.negate()
  const r=throatRadius(u)*1.0+.012,pts:T.Vector3[]=[]
  for(let k=0;k<=12;k++){const a=-.85+1.7*k/12;pts.push(c.clone().addScaledVector(down,r*cos(a)).addScaledVector(side,r*sin(a)))}
  parts.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.022-.002*i,6))
 }
 return parts
})()
// A thick neck rises from the chest into the jaw instead of a ball.
const neckForm=sweep(v3([[0,.05,.72],[0,.28,1.18],[0,.56,1.6],[0,.8,1.86]]),u=>.74-.2*u+.06*sin(PI*u),20,22,.92)
const sail=sails()
const shoulderForm=sweep(v3([[-.5,-.2,.02],[-.34,-.08,.05],[-.16,.0,.07],[.02,.05,.12]]),u=>.24-.13*u,14,14,.8)
function wing(parent:T.Group,side:number){
 const pivot=group(parent,side*.68,.358,.618)
 pivot.name='king-wing-'+side
 pivot.scale.x=side
 const fabric=new T.Mesh(sail.cloth,sail.fabric)
 fabric.castShadow=fabric.receiveShadow=true
 pivot.add(fabric)
 shape(pivot,sail.arm,mint,0,0,0)
 // The wing grows out of a sloped shoulder instead of plugging into the flank.
 const shoulder=shape(pivot,shoulderForm,mint,0,0,0)
 shoulder.name='king-shoulder'
 finishMesh(shoulder,'glaze')
 for(const [i,finger] of sail.fingers.entries())shape(pivot,finger,i===0?mint:teal,0,0,0)
 const {x,y,z}=sail.wrist
 shape(pivot,wristForm,teal,x,y,z)
 carve('crest',pivot,ivory,x,y+.084,z+.018,.076,.149,.067).rotation.z=-.57
 return pivot
}

// The seat is the hip, not the root of the seated actor. The foot and hand
// supports use the same offsets as ridingLimbs, with +Z facing the nose.
function saddle(root:T.Group){
 const frame=group(root,0,seat,0)
 frame.name='seat'
 const trim=group(frame)
 // Pad and piping wrap over the curved back together, continuing behind
 // the buckles into the girths under the belly.
 const pad:[number,number][]=[
  [-.921,-.947],[-.862,-.711],[-.696,-.477],[-.459,-.322],[.459,-.322],
  [.696,-.477],[.862,-.711],[.921,-.947],[.82,-.921],[.58,-.648],[.313,-.477],
  [-.313,-.477],[-.58,-.648],[-.82,-.921]
 ]
 cut(trim,0x1d5366,pad,1.104,.032,0,0,-.045)
 for(const z of [-.548,.457])cut(trim,brass,pad,.066,.017,0,.029,z)
 tailored(trim,'pouch',saddleBrown,0,-.421,-.035,.787,.182,.999)
 tailored(trim,'pouch',leather,0,-.251,0,.608,.299,.719)
 tailored(trim,'pouch',saddleBrown,0,-.082,-.352,.862,.518,.164).rotation.x=-.126
 tailored(trim,'pouch',leather,0,-.076,-.29,.777,.424,.145)
 box(trim,brass,0,.152,-.389,.697,.048,.089)
 carve('spark',trim,brass,0,-.055,-.457,.106,.137,.04)
 box(trim,brass,0,.326,.472,1.011,.069,.078)
 for(const side of sides){
  box(frame,saddleBrown,side*.37,.326,.472,.244,.092,.093).name='grip'+side
  box(trim,saddleBrown,side*.37,.05,.472,.072,.542,.074)
  box(trim,brass,side*.489,.326,.472,.047,.123,.115)
  box(trim,brass,side*.37,-.274,.505,.082,.131,.093)
  box(trim,saddleBrown,side*.42,-.414,.339,.359,.084,.422)
  group(frame,side*.42,-.372,.339).name='stirrup'+side
  const strap:[number,number][]=[
   [.852,-.771],[.935,-.957],[.956,-1.204],[.907,-1.44],[.758,-1.636],
   [.449,-1.743],[0,-1.78],[0,-1.702],[.436,-1.66],[.7,-1.562],[.812,-1.39],[.856,-.993],[.778,-.777]
  ]
  for(const z of [-.312,.209]){
   cut(trim,saddleBrown,strap.map(([x,y])=>[side*x,y]),.164,.018,0,0,z)
   box(trim,brass,.95*side,-.98,z,.138,.241,.242)
   box(trim,leather,.979*side,-.979,z,.121,.137,.148)
  }
 }
 batch(trim)
}

const crownForm=(()=>{
 const pts:number[]=[],ix:number[]=[],n=48
 for(let i=0;i<n;i++){
  const a=2*PI*i/n,point=(1-Math.abs(i%8-4)/4)**2
  for(const [r,y] of [[.168,0],[.201,.131+.156*point],[.166,.131+.156*point],[.14,0]] as const)
   pts.push(r*sin(a),y,r*cos(a))
  for(let j=0;j<4;j++){
   const u=4*i+j,v=4*i+(j+1)%4
   ix.push(u,(u+4)%(n*4),v,v,(u+4)%(n*4),(v+4)%(n*4))
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geometry.setIndex(ix);geometry.computeVertexNormals()
 return geometry
})()
function crown(head:T.Group){
 const crown=group(head,0,.308,.072)
 crown.name='coronet'
 crown.scale.setScalar(.42)
 crown.rotation.x=.16
 shape(crown,crownForm,brass,0,0,0)
 carve('spark',crown,red,0,.109,.19,.075,.092,.028)
 for(let i=0;i<6;i++){
  const a=(i+.5)*PI/3
  oval(crown,ivory,.2*sin(a),.289,.2*cos(a),.029)
 }
 batch(crown)
}

const up=new T.Vector3(0,1,0)
function leg(root:T.Group,side:number,front:boolean,foot:T.Mesh,arm:T.Group,bend:T.Vector3){
 const z=front?1.018:-.882,x=side*(front?.626:.64)
 const paw=group(root,x,0,z)
 paw.name='king-paw'
 paw.add(foot)
 foot.position.set(0,.103*2.24,0)
 foot.scale.set(2.19,2.24,2.43)
 const toes=group(paw)
 for(const i of [-1,0,1]){
  const toe=shape(toes,toeForm,mint,i*.112,0,.15-.036*Math.abs(i))
  toe.rotation.y=-i*.16
  const nail=carve('beak',toes,ivory,i*.119,.088,.243-.039*Math.abs(i),.058,.087,.051)
  nail.rotation.x=-1.11
 }
 batch(toes)
 const hip=group(root,side*.468,1.097,z-.089)
 hip.add(arm)
 arm.position.set(0,0,0)
 arm.scale.set(front?2.52:3.06,2.97,front?2.89:3.51)
 const shin=shape(root,shinForm,mint,0,0,0,.194,.322,.191)
 shin.name='king-shin'
 finishMesh(shin,'glaze')
 const knee=new T.Vector3(),ankle=new T.Vector3(),axis=new T.Vector3()
 return (phase:number,moving:number,bob:number,flight=0)=>{
  const q=(phase+(front===(side>0)?0:.5))%1,support=.56
  const swing=Math.max(0,(q-support)/(1-support)),lift=16*swing*swing*(1-swing)**2
  const stride=.5+(swing*swing*(3-2*swing)-q)/support
  paw.position.z=z+.86*stride*moving+(front?-.20:.20)*flight
  paw.position.y=lift*moving*.302+.24*flight
  hip.position.y=1.097+bob
  hip.rotation.x=-stride*moving*.641+(front?.198:-.184)
  knee.copy(bend).applyQuaternion(hip.quaternion).add(hip.position)
  ankle.copy(paw.position);ankle.y+=.295
  shin.position.lerpVectors(knee,ankle,.5)
  axis.subVectors(knee,ankle)
  shin.scale.y=.5*axis.length()+.155
  shin.quaternion.setFromUnitVectors(up,axis.normalize())
 }
}

export function kingDragon(){
 const root=new T.Group(),body=group(root,0,1.014),head=group(body,0,.912,2.014)
 const neck=group(body,0,-.126,1.55)
 root.name='king-dragon';root.userData.petName='왕용용이'
 head.name='king-head'
 // A little longer front to back and lower than the pet, so the king's
 // face reads as a muzzle rather than a ball.
 head.scale.set(2.61,2.46,2.92)
 neck.scale.setScalar(1.83)
 const {chest,tail,arms,feet,eyes,feelers}=dragonForms(neck,head,root)
 // The pet's flat plaque horns give way to the king's ringed, swept horns.
 const horns=head.getObjectByName('dragon-horns')!
 horns.clear()
 for(const s of sides){
  const horn=new T.Mesh(hornForm,hornPaint)
  horn.name='king-horn';horn.castShadow=true
  horn.position.set(s*.13,.25,-.02)
  horn.scale.set(s*1.25,1.25,1.25)
  horn.rotation.z=-s*.12
  horns.add(horn)
  const brow=shape(head,browForm,0x52c79a,s*.138,.105,.318)
  brow.scale.x=s
  finishMesh(brow,'glaze')
  const frill=shape(head,frillForm,teal,s*.33,-.07,-.06)
  frill.name='king-frill'
  frill.rotation.set(0,s>0?-.9:PI+.9,-.15)
  finishMesh(frill,'feather')
 }
 body.add(chest,tail)
 chest.scale.set(2.867,2.356,5.119)
 tail.position.set(0,-.057,-1.023)
 tail.scale.set(2.591,2.28,3.276)
 const throat=shape(body,neckForm,mint,0,0,0)
 throat.name='king-neck'
 finishMesh(throat,'glaze')
 const dewlap=shape(body,throatForm,mint,0,0,0)
 dewlap.name='king-throat'
 finishMesh(dewlap,'glaze')
 const folds=group(body)
 folds.name='king-throat-folds'
 for(const fold of throatFolds)shape(folds,fold,ivory,0,0,0)
 batch(folds)
 const feather=group(tail,0,.018,-.823)
 for(const s of sides){
  const plume=carve('leaf',feather,teal,.061*s,.013,-.062,.07,.15,.023)
  plume.rotation.set(-1.408,0,-s*.48)
 }
 batch(feather)
 crown(head)
 saddle(root)
 const wings=sides.map(side=>wing(body,side))
 const legs=sides.flatMap((side,i)=>{
  const foot=feet[i]!,arm=arms[i]!
  return [leg(root,side,false,foot.clone(),arm.clone(),new T.Vector3(side*.224,-.486,.075)),
   leg(root,side,true,foot,arm,new T.Vector3(side*.188,-.456,.08))]
 })
 let phase=0,clock=0,drive=0,turn=0,flightFlap=0
 function move(seconds:number,distanceThisFrame:number,steering:number,flight=0){
  const dt=T.MathUtils.clamp(seconds-clock,.001,.12)
  clock=seconds
  const distance=Math.max(0,distanceThisFrame)
  drive=T.MathUtils.damp(drive,Math.min(1,distance/dt/.78),19,dt)
  turn=T.MathUtils.damp(turn,T.MathUtils.clamp(steering,-1,1),8,dt)
  phase=(phase+distance*.56/.86)%1
  flightFlap+=dt*2.5*flight
  const beat=phase*2*PI,breath=sin(seconds*2.46),flap=seconds*4.07+flightFlap
  const bob=.023*breath-.036*drive*cos(beat*2)
  body.position.y=1.014+bob
  body.rotation.z=-.055*turn+.028*drive*sin(beat)
  head.rotation.set(-.087+.047*breath+.061*drive*sin(beat*2-.41),
   .161*turn+.083*sin(seconds*1.42)*(1-drive),.049*sin(seconds*1.74)+.034*turn)
  eyes.scale.y=1-.941*pulse((seconds%4.12-1.83)/.101)
  tail.rotation.set(.085+.065*sin(seconds*2.26-.42),.225*sin(seconds*2.62)-.258*turn,.054*breath)
  feather.rotation.y=.34*sin(seconds*2.62-1.21)
  for(const [i,s] of sides.entries()){
   wings[i]!.rotation.set(.078+.047*sin(flap-.61),s*(.376-.19*drive+.039*turn),
    s*(.642-.208*drive+(.086+.326*drive+.29*flight)*sin(flap))-.088*turn)
   feelers[i]!.rotation.z=s*(.125*sin(seconds*3.81+.5*i)+.071*drive)
  }
  for(const step of legs)step(phase,drive*(1-flight),bob,flight)
 }
 move(0,0,0)
 return {root,seat,move}
}
