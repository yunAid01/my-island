import * as T from 'three'
import {porchGesture,type LineCue} from '../world/porch.ts'
import type {Neighbor} from '../world/neighbors.ts'
import {group} from './toys.ts'
import {followProps} from './neighbor-props.ts'
import {villagerMotion} from '../world/villager-motion.ts'

const skin=0xffe6c7,cream=0xfff6df,ink=0x261f2a
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.83})
const hairFinish=new T.MeshStandardMaterial({name:'Brushed hair',vertexColors:true,roughness:.57})
const shoeFinish=new T.MeshStandardMaterial({name:'Soft leather',vertexColors:true,roughness:.54})
const swimFinish=new T.MeshStandardMaterial({name:'Swim jersey',vertexColors:true,roughness:.65})

// One twill swatch for every garment dye. The neutral margin keeps the
// neck clear of the weave without splitting a resident into more draws.
function twill(){
 const size=128,pixels=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const stitch=(y===12||y===13||y===41||y===42)&&x%12<8
  const thread=(x+2*y)%7<3?8:0
  const hem=y<10||y>=39&&y<46
  const tone=y>=112?0:stitch?42:hem?18+thread:thread
  pixels.set([255-tone,255-tone,255-Math.round(.84*tone),255],(y*size+x)*4)
 }
 const map=new T.DataTexture(pixels,size,size)
 map.channel=1
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}
const clothFinish=new T.MeshStandardMaterial({name:'Island twill',vertexColors:true,map:twill(),roughness:.92})
type Ring=[y:number,width:number,depth:number,x?:number,z?:number]
const tint=(color:number,light:number)=>new T.Color(color).lerp(new T.Color(light<0?0:0xffffff),Math.abs(light)).getHex()

// Bake the differently colored pieces of each rigid part into one indexed mesh.
// Rings run from the bottom to the crown. The seam is behind the character.
function sculpture(material=paint){
 const positions:number[]=[],colors:number[]=[],indices:number[]=[],uv:number[]=[],clothUV:number[]=[]
 function rings(c:number,rows:Ring[],sides=12,power=1){
  const value=new T.Color(c),first=positions.length/3
  const curve=(n:number)=>Math.sign(n)*Math.abs(n)**power
  for(const [j,[y,w,d,x=0,z=0]] of rows.entries()){
   for(let i=0;i<sides;i++){
    const a=i*2*Math.PI/sides
    const px=x+w*curve(Math.sin(a)),pz=z+d*curve(Math.cos(a))
    positions.push(px,y,pz)
    uv.push(.5+px/1.4,pz<-.15?.98:.5+y/1.4)
    if(material===clothFinish){
     if(c===skin)clothUV.push(.5,.94)
     else clothUV.push(.5+px/.68,(y-.3)*1.44)
    }
    if(material===hairFinish&&c!==skin&&c!==0xf7b687){
     // Curve the sheen over the temples. Bake it in linear light so the
     // glTF performance carries it along with the swaying hair tips.
     const arc=y+.29*px*px-.42
     const shine=.026*Math.exp(-90*arc*arc)*(.84+.16*Math.cos(39*px+6*y))
     const shade=1-.3*T.MathUtils.smoothstep(-y,.06,.9)
     colors.push(value.r*shade+shine,value.g*shade+.91*shine,value.b*shade+.81*shine)
    }else colors.push(value.r,value.g,value.b)
    if(j){
     const l=first+(j-1)*sides+i,r=first+(j-1)*sides+(i+1)%sides
     indices.push(l,r,l+sides,r,r+sides,l+sides)
    }
   }
  }
  const last=first+(rows.length-1)*sides
  for(let i=1;i<sides-1;i++)indices.push(first,first+i+1,first+i,last,last+i,last+i+1)
 }
 function bead(c:number,x:number,y:number,z:number,w:number,h:number,d:number){
  rings(c,[-.97,-.73,-.28,.28,.73,.97].map(u=>[y+u*h,w*Math.sqrt(1-u*u),d*Math.sqrt(1-u*u),x,z]),10)
 }
 function mesh(parent:T.Group,name:string){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(clothUV.length)geo.setAttribute('uv1',new T.Float32BufferAttribute(clothUV,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const m=new T.Mesh(geo,material)
  m.castShadow=m.receiveShadow=true
  m.name=name
  parent.add(m)
  return m
 }
 return {rings,bead,mesh}
}

const faces=new Map<string,T.MeshStandardMaterial>()
function expression(mood:Neighbor['face'],closed:boolean,talking=false){
 const key=mood+(closed?'-blink':talking?'-speech':'')
 const cached=faces.get(key)
 if(cached)return cached
 if(typeof document==='undefined')return paint
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const pen=canvas.getContext('2d')!
 pen.fillStyle='#ffe6c7'
 pen.fillRect(0,0,512,512)
 pen.translate(256,256)
 pen.lineCap='round'
 const black='#231a24'
 function oval(x:number,y:number,w:number,h:number,color:string,angle=0){
  pen.fillStyle=color
  pen.beginPath();pen.ellipse(x,y,w,h,angle,0,Math.PI*2);pen.fill()
 }
 function stroke(s:string,width:number,color=black){
  pen.strokeStyle=color;pen.lineWidth=width;pen.stroke(new Path2D(s))
 }
 for(const sign of [-1,1]){
  pen.save();pen.scale(sign,1)
  const cheek=pen.createRadialGradient(130,56,0,130,56,55)
  cheek.addColorStop(0,'#ff828bbb');cheek.addColorStop(1,'#ff9b8d00')
  pen.fillStyle=cheek;pen.fillRect(73,1,114,110)
  for(let i=0;i<3;i++)stroke('M'+(116+13*i)+' 51l-5 11',3,'#f58580')
  const proud=mood==='proud',sleep=mood==='sleep',pout=mood==='pout'
  pen.translate(96,16)
  pen.save()
  if(talking)pen.translate(0,sign===1?-11:-5)
  pen.rotate(proud?-.23:pout?.26:sleep?.17:-.08)
  pen.fillStyle=black
  pen.fill(new Path2D('M-39 -55 Q-51 -65 -31 -70 Q16 -86 44 -62 Q12 -67 -23 -55 Q-32 -51 -39 -55Z'))
  pen.restore()
  if(closed||sleep||(mood==='wink'&&sign===1)||mood==='laugh'){
   stroke(sleep?'M-40 2Q1 25 41 1':'M-40 8Q0 -26 41 3',9)
   stroke('M34 2l15 -7',5)
  }else{
   pen.rotate(proud?-.18:-.08)
   const height=pout?28:proud?17:22
   oval(0,0,44,height,black)
   pen.fillStyle=black
   pen.fill(new Path2D('M-42 0Q-28 -23 9 -21Q38 -18 58 -32Q50 -5 32 9Z'))
   for(let i=0;i<3;i++)stroke('M'+(22+i*9)+' -13l'+(5+i*3)+' -16',4.2)
   oval(-11*sign,-3,20,height*.57,'#fffdf4',-.04)
   oval(22*sign,3,4.8,4.4,'#fffef7')
  }
  pen.restore()
 }
 stroke('M-1 33L-4 42L2 43',4)
 if(talking){
  const w=mood==='pout'?14:mood==='laugh'?39:25
  oval(0,77,w,17,black)
  oval(0,83,w*.67,7,'#ff9697')
 }else if(mood==='laugh'){
  const mouth=new Path2D('M-43 65Q3 77 43 65Q9 139 -43 65Z')
  pen.fillStyle='#ed7070';pen.fill(mouth);pen.strokeStyle=black;pen.lineWidth=5;pen.stroke(mouth)
  stroke('M-12 91Q0 82 12 91',7,'#ffafb1')
 }else stroke(mood==='pout'?'M-18 68Q-4 63 10 70L-4 76L10 81Q-5 87 -18 81':
  mood==='proud'?'M-33 68Q5 88 31 57':mood==='sleep'?'M-16 76Q0 81 16 76':
  mood==='wink'?'M-29 69Q-11 88 0 67Q17 88 31 68':'M-32 67Q1 91 32 66',5)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const mat=new T.MeshStandardMaterial({map,roughness:.91})
 faces.set(key,mat)
 return mat
}

function hairstyle(head:T.Group,spec:Neighbor){
 const {hair,hairColor:c}=spec
 const h=sculpture(hairFinish),shine=tint(c,.045),deep=tint(c,-.25)
 const short=hair==='short',wave=hair==='curl'
 const loose=wave||hair==='long'||hair==='bob'||hair==='bangs'
 h.rings(deep,[[-.53,.46,.23,0,-.26],[-.38,.64,.35,0,-.24],[.07,.719,.454,0,-.163],
  [.36,.615,.437,0,-.114],[.51,.45,.312,0,-.088]],26,.83)
 h.rings(c,[[.284,.643,.52,0,-.02],[.367,.616,.503],[.506,.498,.416],
  [.584,.343,.324],[.62,.163,.155],[.632,.03,.026]],28,.87)
 if(hair==='long'||wave)h.rings(deep,[[-.79,.391,.148,0,-.329],[-.63,.539,.252,0,-.337],
  [-.31,.55,.272,0,-.319],[.008,.57,.274,0,-.306]],18,.8)
 for(const s of [-1,1]){
  h.bead(skin,s*.664,-.066,0,.094,.121,.093)
  h.bead(0xf7b687,s*.693,-.065,.062,.052,.077,.033)
  if(loose){
   const end=hair==='long'?-1.013:wave?-.76:-.53
   h.rings(c,[[end,.068,.116,s*.5,-.41],[end+.09,.224,.243,s*.497,-.395],
    [end+.265,.27,.285,s*(wave?.46:.445),-.375],[-.041,.28,.362,s*.425,-.235],[.282,.19,.247,s*.405,-.154]],16)
  }
  if(wave){
   for(let i=0;i<2;i++){
    const w=.57+i*.111,z=.245-i*.27
    h.rings(i?deep:c,[[-.88,.012,.021,s*(w-.14),z-.44],[-.82,.109,.103,s*w,z-.395],
     [-.68,.14,.121,s*(w+.033),z-.369],[-.52,.108,.126,s*(w-.026),z-.281],
     [-.39,.146,.122,s*(w+.047),z-.135],[-.218,.1,.115,s*(w-.014),z+.04],
     [.046,.122,.115,s*w,z+.01],[.28,.093,.091,s*(w-.093),z+.036]],14)
   }
  }
  // Sweep the temple hair from the crown to the ear. The swim cap covers the parting.
  if(spec.prop==='swim'){
   h.rings(c,[[-.046,.043,.052,s*.64,.172],[.142,.069,.152,s*.618,.126],[.196,.041,.102,s*.615,.118]])
   continue
  }
  h.rings(c,[[-.028,.044,.057,s*.645,.18],[.115,.091,.206,s*.624,.137],
   [.246,.127,.237,s*.573,.118],[.368,.094,.207,s*.495,.113]],14)
  if(wave)h.bead(c,s*.651,-.098,.163,.091,.237,.145)
  if(hair!=='bangs'){
   const offset=short?.13:0
   h.rings(c,[[short?-.088:-.246,.012,.015,s*.601,.266],[.017,.077,.111,s*.628,.252],
    [.164,.101,.136,s*.594,.33],[.247,.2,.158,s*.49,.36],
    [.303,.26,.15,s*.344+s*offset*.4,.407],[.397,.301,.173,s*.273+offset,.337],
    [.522,.263,.143,s*.256+offset*.44,.252],[.602,.128,.082,s*.198,.149]],16)
   h.rings(shine,[[.24,.012,.011,s*.572,.47],[.326,.026,.016,s*.437,.541],
    [.393,.038,.014,s*.333,.5],[.47,.008,.011,s*.228,.43]],8)
  }else h.bead(c,s*.59,.137,.291,.114,.296,.135)
 }
 if(hair==='bangs'){
  for(const k of [-1,0,1]){
   const x=k*.328,z=k?.392:.483
   h.rings(c,[[.196,.091,.06,x,z+.031],[.211,.163,.127,x,z+.018],
    [.293,.203,.14,x,z],[.416,.182,.149,x*.89,z-.078],[.54,.109,.112,x*.78,z-.174]],16,.77)
  }
 }
 if(hair==='bun'){
  h.bead(c,.09,.684,-.231,.284,.239,.236)
  h.bead(tint(c,.02),-.065,.685,-.244,.185,.206,.234)
  h.bead(0x68ae58,.036,.568,-.233,.285,.086,.251)
 }
 if(hair==='pony'){
  h.rings(c,[[-.81,.024,.055,.92,-.29],[-.68,.147,.189,.808,-.334],[-.49,.214,.205,.806,-.326],
   [-.255,.202,.209,.876,-.317],[.034,.207,.204,.839,-.251],[.26,.184,.179,.724,-.244],[.319,.097,.098,.59,-.25]],15)
  h.bead(0xe96d68,.659,.263,-.227,.109,.145,.146)
 }
 if(hair==='braid'){
  for(const s of [-1,1]){
   for(let i=0;i<7;i++)h.bead(i%2?c:deep,s*(.569+i*.019+(i%2)*.06),.023-i*.136,-.079+i*.052,.117-i*.007,.158,.116)
   h.bead(spec.top,s*.712,-.859,.243,.095,.059,.082)
   h.bead(c,s*.742,-.954,.252,.083,.111,.082)
  }
 }
 const mesh=h.mesh(head,'neighbor-hair')
 // Only the hanging ends bend. Preserve the hairline, ears and hat sockets.
 if(wave||hair==='long'||hair==='pony'||hair==='braid'||hair==='bob'){
  const geo=mesh.geometry,pos=geo.getAttribute('position')
  const offset=new Float32Array(pos.count*3)
  for(let i=0;i<pos.count;i++){
   const y=pos.getY(i),x=pos.getX(i)
   const free=T.MathUtils.smoothstep(-y,.23,.96)
   offset[3*i]=free*(hair==='pony'?.21:.123)
   offset[3*i+1]=free*.023*Math.sign(x)
   offset[3*i+2]=free*.049*Math.sign(x)
  }
  geo.morphTargetsRelative=true
  geo.morphAttributes.position=[new T.BufferAttribute(offset,3)]
  mesh.updateMorphTargets()
 }
 return mesh
}

function outfit(body:T.Group,spec:Neighbor){
 const {top,bottom,outfit:style}=spec
 const check=style==='check',dress=style==='dress'||style==='skirt'||check,swim=style==='swim'
 const s=sculpture(swim?swimFinish:clothFinish)
 s.rings(skin,[[.74,.12,.123],[.99,.123,.114]])
 s.rings(top,[[.46,.236,.182],[.5,.249,.195],[.629,.227,.18],[.799,.26,.188],[.864,.208,.15],[.9,.123,.119]],16,.86)
 if(dress){
  const cloth=style==='dress'?top:bottom
  s.rings(cloth,[[.318,.316,.239],[.348,.325,.251],[.577,.239,.194]],20,.86)
  s.rings(cream,[[.329,.325,.253],[.357,.325,.255]],20,.86)
  s.rings(tint(cloth,-.28),[[.539,.256,.205],[.584,.242,.197]],16,.86)
 }else{
  s.rings(bottom,[[.359,.216,.157],[.445,.238,.175],[.493,.224,.173]],16,.84)
  s.rings(tint(top,-.17),[[.462,.241,.185],[.503,.254,.199]],16,.86)
 }
 if(swim){
  for(let i=0;i<3;i++)s.rings(cream,[[.55+i*.099,.249,.195],[.588+i*.099,.249,.195]],16)
 }else{
  for(const side of [-1,1])s.bead(cream,side*.083,.825,.134,.088,.058,.045)
  for(let i=0;i<3;i++)s.bead(ink,0,.746-i*.061,.186,.014,.014,.009)
 }
 if(check){
  const contrast=tint(top,-.51)
  for(let i=0;i<2;i++)s.rings(contrast,[[.393+i*.086,.318-i*.032,.246-i*.021],[.412+i*.086,.311-i*.032,.24-i*.021]],20,.86)
  for(const side of [-1,1])for(const i of [1,2]){
   s.rings(contrast,[[.36,.014,.017,.106*i*side,i===1?.238:.193],[.551,.013,.017,.083*i*side,i===1?.193:.155]],6)
  }
  for(let i=0;i<3;i++)s.rings(contrast,[[.544+i*.095,.252,.197],[.565+i*.095,.252,.197]],16,.86)
  for(const side of [-1,1])for(const i of [1,2]){
   const x=side*i*.084,z=i===1?.182:.14
   s.rings(contrast,[[.503,.012,.017,x,z],[.812,.012,.017,x,z]],6)
  }
 }
 s.mesh(body,'neighbor-outfit')
}
function limbs(root:T.Group,body:T.Group,spec:Neighbor,side:number){
 const arm=group(body,.242*side,.798,.015),hand=group(arm,.13*side,-.066,.085)
 const a=sculpture(),l=sculpture(),leg=group(root,side*.116,.421,0)
 const swim=spec.outfit==='swim',pants=spec.outfit==='pants',shorts=spec.outfit==='shorts'
 const shoe=swim?0xf3a952:tint(spec.bottom,-.37)
 a.bead(swim?skin:spec.top,.038*side,-.035,.012,.103,.113,.107)
 a.bead(skin,.093*side,-.086,.038,.076,.077,.082)
 a.bead(skin,.13*side,-.066,.085,.088,.092,.094)
 a.bead(skin,.097*side,-.013,.154,.044,.045,.045)
 a.mesh(arm,'neighbor-sleeve')
 l.rings(pants?spec.bottom:skin,[[-.308,.075,.086],[-.207,.083,.087],[-.052,.092,.101],[0,.094,.107]])
 if(pants||shorts)l.rings(spec.bottom,[[shorts?-.146:-.265,.1,.105],[.012,.106,.133]],12,.84)
 if(!swim)l.rings(cream,[[-.33,.081,.091],[-.203,.088,.094]])
 l.mesh(leg,'neighbor-leg')
 const shoePart=sculpture(shoeFinish)
 shoePart.rings(shoe,[[.028,.109,.146,0,.037],[.076,.111,.164,0,.049],[.131,.093,.128,0,.034],[.151,.076,.084]],14,.72)
 shoePart.rings(cream,[[0,.104,.145,0,.044],[.038,.115,.163,0,.041]],14,.76)
 if(!swim)shoePart.bead(cream,0,.118,.154,.059,.019,.019)
 const sole=shoePart.mesh(root,side>0?'sole-l':'sole-r')
 sole.position.x=.116*side
 return {arm,leg,hand,side,sole}
}

export function neighborModel(parent:T.Object3D,spec:Neighbor){
 const root=group(parent),body=group(root),head=group(body,0,1.45,0)
 const open=expression(spec.face,false),blink=expression(spec.face,true),speech=expression(spec.face,false,true)
 const skull=sculpture(open)
 skull.rings(skin,[[-.566,.102,.104],[-.543,.304,.309],[-.491,.454,.421],
  [-.4,.561,.48],[-.265,.637,.536],[-.129,.664,.554],[.04,.679,.562],[.183,.67,.55],
  [.31,.622,.509],[.45,.503,.403],[.532,.343,.27],[.566,.067,.064]],32,.802)
 const face=skull.mesh(head,'neighbor-face')
 const hair=hairstyle(head,spec)
 outfit(body,spec)
 const right=limbs(root,body,spec,-1),left=limbs(root,body,spec,1)
 const pair=[right,left]
 const seed=Array.from(spec.id).reduce((h,c)=>(h*31+c.charCodeAt(0))%65521,0)*.017
 const motion=villagerMotion(.116,.31,seed)
 const down=new T.Vector3(0,-1,0),shin=new T.Vector3()
 const carries=spec.prop==='party'||spec.prop==='camera'
 function animate(t:number,speed:number,greet:boolean,speaking=false,cue?:LineCue){
  const act=porchGesture(spec.prop,cue)
  const pose=motion(t,root.position.x,root.position.z,root.rotation.y,speed,greet,speaking)
  const {idle,weight,stride,shift,drop,lag,wave,nod,glance,voice}=pose
  face.material=pose.blink>.43?blink:voice>.43?speech:open
  body.position.set(shift,-drop-act.dip,0)
  body.rotation.set(.026*nod,-.102*stride,.042*weight-.025*nod)
  head.position.y=1.45+.008*idle
  const bow=spec.prop==='crown'?.17:spec.prop==='puppy'?.064:.11
  head.rotation.set(-.168+.023*idle+bow*nod+.034*voice+act.bow,
   .16*glance+.069*stride+act.turn,-.045*weight+.066*pose.aware+act.tilt)
  followProps(root,t,lag,act)
  if(hair.morphTargetInfluences)hair.morphTargetInfluences[0]=lag+.12*idle-.57*act.tilt
  for(let i=0;i<pair.length;i++){
   const {arm,leg,hand,side,sole}=pair[i]!,foot=pose.feet[i]!
   sole.position.set(foot.x,foot.lift,foot.z)
   sole.rotation.y=foot.turn
   // Fit the lower limb from the swaying hip to the ankle without pitching the sole.
   leg.position.set(.116*side+shift,.421-drop-act.dip,.012*side*stride)
   shin.set(foot.x-leg.position.x,foot.lift+.113-leg.position.y,foot.z-leg.position.z)
   leg.scale.y=shin.length()/.308
   leg.quaternion.setFromUnitVectors(down,shin.normalize())
   const steady=side>0&&carries
   const swing=-.55*stride*side+.04*idle
   arm.rotation.x=steady?.019*idle:side<0?swing*(1-wave):swing
   const offer=side>0?.73*act.reach:0
   arm.rotation.z=side<0?-Math.max(1.79*wave,act.open)+.026*idle:.034*idle+offer+act.open
   hand.rotation.z=steady?-arm.rotation.z-body.rotation.z:.11*lag
   hand.rotation.x=steady?-arm.rotation.x-body.rotation.x:spec.prop==='keys'?-arm.rotation.x+.39*lag:.08*lag
  }
 }
 return {root,body,head,leftHand:left.hand,rightHand:right.hand,animate}
}
