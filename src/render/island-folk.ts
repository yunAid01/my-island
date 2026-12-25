import * as T from 'three'
import {group} from './toys.ts'
import {sculpture} from './neighbor-model.ts'
import {drawFolkFace,type FolkFace} from './island-folk-faces.ts'
import {sandForestHead,sandForestProp} from './sand-forest-folk.ts'
import {folkAct,type Act} from './folk-acts.ts'
import {villagerMotion} from '../world/villager-motion.ts'
import type {Region} from '../world/terrain.ts'

// The lava, ice, desert and Amazon villagers from the owner's sketch sheets
// (references/characters/{lava-ice,desert-amazon}-residents-sketch.webp). They share the island
// human proportions: head centre at 1.45 m, hips at 0.42 m, soles at 0.
type Style='tee'|'dress'|'gown'|'robe'|'coat'|'sweater'|'toga'|'drape'|'cloak'
type Spec={name:string,face:FolkFace,top:number,bottom:number,shoe:number,style:Style,
 legs:'pants'|'shorts'|'hidden'|'socks'|'bare'|'balloon',pose:'free'|'hook'|'akimbo'|'spread'|'carry'|'read'|'squat',girth:number,
 // Width and height of the head against the shared skull, sleeves and arm size.
 head?:readonly [number,number],sleeve?:number,arms?:number}
const skin=0xffe6c7,cream=0xfff6df
const folk:Partial<Record<Region,readonly Spec[]>>={
 lava:[
  {name:'재리',face:'grit',top:0x56505c,bottom:0x34303a,shoe:0x2a2428,style:'tee',legs:'pants',pose:'free',girth:1},
  {name:'홍옥',face:'siren',top:0xb3263b,bottom:0x7e1a2a,shoe:0x3a2026,style:'dress',legs:'socks',pose:'hook',girth:.95},
  {name:'불티',face:'grin',top:0xf2ede4,bottom:0x5d5662,shoe:0xc9432f,style:'tee',legs:'shorts',pose:'akimbo',girth:1},
  {name:'탄이',face:'worry',top:0x8f8a84,bottom:0x5d5855,shoe:0x3c3533,style:'sweater',legs:'pants',pose:'free',girth:1.22}
 ],
 ice:[
  {name:'서리',face:'serene',top:0x6d8fd2,bottom:0x5878bd,shoe:0x3f5b93,style:'gown',legs:'hidden',pose:'free',girth:1},
  {name:'눈비',face:'cheer',top:0xf4f5f9,bottom:0x587ccf,shoe:0x34508f,style:'tee',legs:'pants',pose:'free',girth:1},
  {name:'겨울',face:'growl',top:0x6e503a,bottom:0xe6e0d6,shoe:0x4a3628,style:'coat',legs:'pants',pose:'free',girth:1.15},
  {name:'빙수',face:'sage',top:0x9fd6e4,bottom:0x86c3d6,shoe:0x5d8fa3,style:'robe',legs:'hidden',pose:'free',girth:1}
 ],
 desert:[
  {name:'해솔',face:'drowsy',top:0xf0a04c,bottom:0xd9843a,shoe:0x9a6238,style:'toga',legs:'bare',pose:'free',girth:1,head:[.88,1.05],sleeve:skin},
  {name:'오아',face:'hooray',top:0xfffaf0,bottom:0xf0953f,shoe:0xb87443,style:'tee',legs:'balloon',pose:'spread',girth:1.02,head:[1.14,.84],sleeve:skin,arms:1.42},
  {name:'여울',face:'sparkle',top:0xf09a46,bottom:0xe08636,shoe:0xb06a35,style:'drape',legs:'hidden',pose:'free',girth:1,head:[.93,1.02],sleeve:skin},
  {name:'노을비',face:'reader',top:0xf2b632,bottom:0xe0a127,shoe:0xffe6c7,style:'cloak',legs:'hidden',pose:'read',girth:1,head:[1.14,.92]}
 ],
 amazon:[
  {name:'나비',face:'wistful',top:0xf3efe2,bottom:0x8c7a5a,shoe:0x5b4634,style:'tee',legs:'shorts',pose:'carry',girth:.92,head:[1.04,1.03]},
  {name:'초록',face:'whistle',top:0x34383c,bottom:0xd9cfae,shoe:0x6a5138,style:'tee',legs:'shorts',pose:'free',girth:.9,head:[1.12,.86],sleeve:skin},
  {name:'두리',face:'brawn',top:0x2f7a4a,bottom:0x24623c,shoe:0x3f342b,style:'tee',legs:'pants',pose:'squat',girth:1.34,head:[.94,.96],sleeve:skin,arms:1.62},
  {name:'라임',face:'warden',top:0xfaf7ec,bottom:0x55a865,shoe:0x3f6a48,style:'tee',legs:'pants',pose:'carry',girth:.95,head:[.9,1.02],arms:1.1}
 ]
}
export function folkFor(id:Region,index:number):Spec|undefined{return folk[id]?.[index]}

const cloth=new T.MeshStandardMaterial({name:'Folk wool',vertexColors:true,roughness:.9})
const hairFinish=new T.MeshStandardMaterial({name:'Folk hair',vertexColors:true,roughness:.6})
const trim=new T.MeshStandardMaterial({name:'Folk trim',vertexColors:true,roughness:.5,metalness:.05})
const tint=(c:number,l:number)=>new T.Color(c).lerp(new T.Color(l<0?0:0xffffff),Math.abs(l)).getHex()

const faces=new Map<string,T.MeshStandardMaterial>()
function faceMaterial(face:FolkFace,blink:boolean,talk:boolean){
 const key=face+(blink?'-b':'')+(talk?'-t':'')
 const hit=faces.get(key)
 if(hit)return hit
 let mat:T.MeshStandardMaterial
 if(typeof document==='undefined')mat=new T.MeshStandardMaterial({color:skin,roughness:.9})
 else{
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const pen=canvas.getContext('2d')!
  pen.fillStyle='#ffe6c7';pen.fillRect(0,0,512,512)
  pen.translate(256,256)
  drawFolkFace(pen,face,blink,talk)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  mat=new T.MeshStandardMaterial({map,roughness:.91})
 }
 faces.set(key,mat)
 return mat
}

// Torso and skirt rings, bottom to collar. Long garments hide the legs.
function garment(body:T.Group,s:Spec){
 const g=sculpture(cloth),k=s.girth,top=s.top,dark=tint(top,-.2)
 g.rings(skin,[[.74,.12,.123],[.99,.123,.114]])
 const chest:[number,number,number][]=[[.46,.236,.182],[.5,.249,.195],[.629,.227,.18],[.799,.26,.188],[.864,.208,.15],[.9,.123,.119]]
 if(s.style==='toga'||s.style==='drape'){
  // Bare on one shoulder: the cloth climbs in a slant to the other.
  const long=s.style==='drape'
  g.rings(skin,[[.6,.235,.18],[.8,.25,.183],[.87,.2,.146],[.91,.12,.118]],16,.88)
  g.rings(top,long?[[.02,.46,.39],[.08,.44,.37],[.36,.33,.27],[.56,.255,.205],[.72,.262,.205],[.76,.25,.195]]:
   [[.16,.31,.25],[.22,.305,.245],[.46,.27,.215],[.6,.25,.2],[.72,.262,.205],[.76,.25,.195]],22,.88)
  if(long)for(let i=0;i<14;i++){const a=i/14*Math.PI*2;g.bead(tint(top,i%2?.08:-.06),Math.sin(a)*.44,.045,Math.cos(a)*.37,.105,.045,.09)}
  else g.rings(dark,[[.15,.314,.254],[.19,.312,.252]],22,.88)
  g.rings(tint(top,.05),[[.7,.25,.2,.02,0],[.78,.2,.196,.06,0],[.86,.13,.175,.13,0],[.915,.05,.12,.17,0]],16,.86)
 }else if(s.style==='cloak'){
  g.rings(top,[[.1,.56,.47],[.16,.55,.46],[.4,.5,.4],[.66,.43,.33],[.84,.38,.29],[.97,.3,.25]],28,.9)
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;g.bead(i%2?top:dark,Math.sin(a)*.54,.125,Math.cos(a)*.45,.12,.05,.1)}
 }else if(s.style==='gown'||s.style==='robe'){
  const robe=s.style==='robe'
  g.rings(top,[[.02,robe?.36:.42,robe?.33:.36],[.08,robe?.35:.41,robe?.32:.35],[.4,robe?.29:.31,robe?.25:.26],
   [.62,.24,.19],[.8,.25,.185],[.88,.2,.15],[.92,.12,.118]],22,.88)
  g.rings(dark,[[.0,robe?.365:.425,robe?.335:.365],[.05,robe?.37:.43,robe?.34:.37]],22,.88)
  if(!robe)g.rings(cream,[[.6,.246,.196],[.64,.243,.193]],18,.88)
 }else{
  g.rings(top,chest.map(([y,w,d])=>[y,w*k,d*k]),16,.86)
  // A muscle vest leaves the collarbones out.
  if(s.pose==='squat')g.rings(skin,[[.845,.17*k,.17*k,0,.02],[.9,.15*k,.15*k],[.95,.13*k,.12*k]],14,.88)
  if(s.style==='dress'){
   g.rings(top,[[.3,.34,.27],[.34,.335,.265],[.58,.24,.194]],20,.86)
   g.rings(dark,[[.29,.345,.275],[.32,.343,.273]],20,.86)
  }else if(s.style==='coat'){
   g.rings(top,[[.3,.3*k,.24*k],[.36,.29*k,.235*k],[.6,.255*k,.2*k]],18,.86)
   for(let i=0;i<3;i++)g.bead(0xdcc9a0,0,.46+i*.14,.215*k,.03,.03,.02)
  }else{
   g.rings(s.bottom,[[.359,.216*k,.157*k],[.445,.238*k,.175*k],[.493,.224*k,.173*k]],16,.84)
   g.rings(dark,[[.462,.241*k,.185*k],[.503,.254*k,.199*k]],16,.86)
   if(s.style==='sweater')for(let i=0;i<3;i++)g.rings(tint(top,.18),[[.56+i*.1,.252*k,.192*k],[.58+i*.1,.252*k,.192*k]],16,.86)
  }
 }
 if(s.face==='cheer')for(let i=0;i<2;i++)g.bead(0x3f63b8,0,.7-i*.13,.2,.034,.05,.025)
 g.mesh(body,'folk-outfit')
}

// A soft relaxed hand. Fingers are round-ended and grow out of a small palm,
// curling a little forward, and the thumb rests just apart from them.
function palm(a:ReturnType<typeof sculpture>,side:number){
 const x=.13*side,y=-.066,z=.085
 const finger=(u:number,top:number,tip:number,r:number,from:number,to:number,lean=0)=>a.rings(skin,[0,.045,.14,.34,.75,.95,1].map((k,i)=>{
  const v=tip+(top-tip)*k,w=r*[.42,.76,.96,1.04,1,.9,.5][i]!
  return [v,w,w*1.08,u+lean*(1-k),from+(to-from)*(1-k)**1.5]
 }),12)
 a.rings(skin,[[y-.052,.05,.036,x,z+.006],[y-.04,.071,.05,x,z+.004],[y-.005,.079,.058,x,z],[y+.035,.075,.06,x-.006*side,z-.01],[y+.068,.055,.05,x-.016*side,z-.03],[y+.085,.02,.02,x-.02*side,z-.035]],18,.92)
 for(let i=0;i<4;i++){
  const off=(i-1.5)*.0365*side,long=[.86,1,.96,.76][i]!
  finger(x+off,y-.012,y-.05-.06*long,.0235,z+.006,z+.034,off*.12)
 }
 finger(x-.066*side,y+.03,y-.052,.0235,z+.012,z+.056,-.014*side)
}

function limb(root:T.Group,body:T.Group,s:Spec,side:number){
 const k=s.girth,arm=group(body,.242*side*k,.798,.015),hand=group(arm,.13*side,-.066,.085)
 const a=sculpture(cloth),sleeve=s.sleeve??s.top
 a.bead(sleeve,.038*side,-.035,.012,.108,.118,.11)
 a.bead(sleeve,.093*side,-.086,.038,.082,.082,.086)
 palm(a,side)
 // Puffed sleeves stand up from the shoulder; a strong arm bulges twice.
 if(s.face==='warden')a.bead(sleeve,.05*side,.012,.012,.15,.12,.13)
 if(s.pose==='squat'){a.bead(skin,.05*side,-.02,.012,.13,.135,.125);a.bead(skin,.105*side,-.07,.05,.1,.095,.1)}
 if(s.arms)arm.scale.setScalar(s.arms)
 a.mesh(arm,'folk-sleeve')
 let leg:T.Group|undefined
 if(s.legs!=='hidden'){
  leg=group(root,side*.116,.421,0)
  const l=sculpture(cloth),pants=s.legs==='pants'
  const shin=s.legs==='socks'?0xf4ece4:pants?s.bottom:skin
  l.rings(shin,[[-.308,.075*k,.086*k],[-.207,.083*k,.087*k],[-.052,.092*k,.101*k],[0,.094*k,.107*k]])
  if(pants||s.legs==='shorts')l.rings(s.bottom,[[s.legs==='shorts'?-.146:-.265,.1*k,.105*k],[.012,.106*k,.133*k]],12,.84)
  // Balloon trousers swell at the calf and gather at the ankle.
  if(s.legs==='balloon')l.rings(s.bottom,[[-.27,.085,.09],[-.235,.15,.155,side*.02],[-.13,.178,.18,side*.03],[-.03,.15,.165],[.02,.12,.14]],16,.92)
  l.mesh(leg,'folk-leg')
 }
 const f=sculpture(cloth)
 f.rings(s.shoe,[[.028,.109,.146,0,.037],[.076,.111,.164,0,.049],[.131,.093,.128,0,.034],[.151,.076,.084]],14,.72)
 f.rings(tint(s.shoe,.5),[[0,.104,.145,0,.044],[.038,.115,.163,0,.041]],14,.76)
 const sole=f.mesh(root,side>0?'sole-l':'sole-r')
 sole.position.x=.116*side
 return {arm,hand,leg,sole,side}
}

// Hair, hats and signature pieces in head space (skull radius ≈ 0.68 × 0.56).
function headwear(head:T.Group,body:T.Group,s:Spec){
 const h=sculpture(hairFinish),extra=sculpture(trim)
 const cap=(c:number,low=.07)=>{
  h.rings(tint(c,-.25),[[-.38,.64,.35,0,-.24],[low,.719,.454,0,-.163],[.36,.615,.437,0,-.114],[.51,.45,.312,0,-.088]],26,.83)
  h.rings(c,[[.284,.643,.52,0,-.02],[.367,.616,.503],[.506,.498,.416],[.584,.343,.324],[.62,.163,.155],[.632,.03,.026]],28,.87)
 }
 const ears=(k=1)=>{for(const x of [-1,1]){h.bead(skin,x*(.664+.09*(k-1)),-.066,0,.094*k,.121*k,.093);h.bead(0xf7b687,x*(.693+.1*(k-1)),-.065,.062,.052*k,.077*k,.033)}}
 let mark=''
 switch(s.face){
  case 'grit':{
   const c=0x2b2026
   cap(c);ears()
   // Two cloud-like puffs of hair over the ears, horns tilting outwards.
   for(const x of [-1,1]){
    h.bead(c,x*.66,-.12,-.08,.27,.3,.3)
    h.bead(tint(c,.06),x*.6,.12,-.02,.22,.22,.26)
    extra.rings(0xe8643a,[[.42,.1,.09,x*.38,.04],[.56,.075,.07,x*.47,.03],[.7,.04,.04,x*.58,.01],[.8,.005,.005,x*.66,0]],12)
   }
   for(const k of [-1,0,1])h.rings(c,[[.22,.1,.06,k*.26,.47],[.36,.17,.12,k*.24,.42],[.5,.1,.1,k*.2,.3]],14)
   mark='folk-horn'
   // A short devil tail curls out of the back of the trousers.
   const tail=sculpture(trim)
   tail.rings(0x34303a,[[.42,.035,.035,0,-.19],[.36,.03,.03,0,-.3],[.4,.028,.028,0,-.4],[.5,.025,.025,0,-.45]],8)
   tail.rings(0xe8643a,[[.48,.005,.005,0,-.43],[.53,.07,.03,0,-.46],[.62,.005,.005,0,-.47]],8)
   tail.mesh(body,'folk-tail')
   break
  }
  case 'siren':{
   const c=0x4c1d1e
   cap(c);ears()
   for(const x of [-1,1])h.rings(c,[[-1.0,.07,.12,x*.5,-.4],[-.9,.22,.24,x*.5,-.38],[-.6,.27,.28,x*.45,-.36],[-.05,.28,.36,x*.43,-.23],[.28,.19,.25,x*.4,-.15]],16)
   h.rings(tint(c,-.25),[[-1.0,.39,.15,0,-.33],[-.6,.54,.26,0,-.33],[-.3,.55,.27,0,-.32],[.0,.57,.27,0,-.3]],18,.8)
   for(const x of [-1,1])h.rings(c,[[.02,.08,.11,x*.62,.25],[.18,.1,.14,x*.59,.33],[.3,.25,.15,x*.42,.38],[.44,.29,.16,x*.27,.33],[.56,.2,.12,x*.2,.22]],16)
   break
  }
  case 'grin':{
   const c=0x231b1c
   cap(c,.12);ears()
   // Tall spikes rise above a striped headband.
   const spikes=sculpture(hairFinish)
   for(let i=0;i<9;i++){
    const a=(i/9-.5)*2.4,x=Math.sin(a)*.36,z=Math.cos(a)*.18-.05
    spikes.rings(i%2?c:tint(c,.12),[[.45,.13,.11,x,z],[.75,.06,.05,x*1.25,z*1.1],[.98+.06*(i%2),.004,.004,x*1.45,z*1.15]],8)
   }
   spikes.mesh(head,'folk-spikes')
   // A cloth band with vertical red stripes, as in the sketch.
   extra.rings(0xf2876a,[[.2,.69,.575],[.26,.695,.58],[.38,.68,.565],[.44,.665,.55]],32,.84)
   for(let i=0;i<16;i++){
    const a=i/16*Math.PI*2
    extra.bead(0xc8301f,Math.sin(a)*.7,.32,Math.cos(a)*.585,.05,.12,.03)
   }
   break
  }
  case 'worry':{
   ears()
   for(let i=0;i<5;i++)h.rings(0xe0452e,[[.52,.04,.04,(i-2)*.06,.02],[.68,.025,.025,(i-2)*.08,.03],[.76,.004,.004,(i-2)*.1,.04]],8)
   // A knitted scarf with one end hanging over the chest.
   const scarf=sculpture(cloth),o=0xf07d2e,o2=0xd85f22
   for(let i=0;i<3;i++)scarf.rings(i%2?o2:o,[[.86+i*.05,.27,.22],[.9+i*.05,.28,.225]],18,.8)
   scarf.rings(o,[[.42,.1,.04,.15,.29],[.6,.11,.045,.15,.28],[.86,.1,.05,.14,.24]],10)
   for(let i=0;i<4;i++)scarf.bead(o2,.1+i*.033,.4,.3,.012,.05,.012)
   scarf.mesh(body,'folk-scarf')
   break
  }
  case 'serene':{
   const c=0x7d9fd6
   cap(c);ears()
   h.rings(tint(c,-.25),[[-.8,.4,.15,0,-.33],[-.5,.54,.25,0,-.33],[.0,.57,.27,0,-.3]],18,.8)
   for(const x of [-1,1])h.rings(c,[[.02,.08,.11,x*.62,.25],[.18,.12,.14,x*.58,.33],[.32,.26,.15,x*.4,.38],[.46,.28,.15,x*.26,.32],[.57,.18,.1,x*.18,.2]],16)
   // A thick braid hangs over the right shoulder down to the waist.
   const braid=sculpture(hairFinish)
   for(let i=0;i<8;i++)braid.bead(i%2?c:tint(c,-.2),-.56-(i%2)*.04,-.16-i*.14,.1+i*.035,.12-i*.005,.1,.11)
   braid.bead(0x27324a,-.58,-1.235,.345,.075,.035,.075)
   braid.rings(c,[[-1.44,.015,.015,-.58,.37],[-1.36,.1,.09,-.58,.37],[-1.27,.06,.06,-.58,.35]],12)
   braid.mesh(head,'folk-braid')
   break
  }
  case 'cheer':{
   const blue=0x3e5fb5,band=0x8fb0ee
   for(const x of [-1,1])for(let j=0;j<3;j++)h.bead(0xf3eee2,x*(.58+.05*j),-.2-j*.11,-.12+.06*j,.14,.12,.14)
   h.rings(blue,[[.16,.71,.585],[.3,.69,.56],[.5,.56,.46],[.66,.36,.3],[.74,.04,.04]],26,.88)
   h.rings(band,[[.08,.725,.6],[.14,.73,.605],[.2,.72,.6]],26,.88)
   for(let i=0;i<10;i++){const a=(i+.5)/10*Math.PI*2;h.bead(0xf4f6fb,Math.sin(a)*.69,.14,Math.cos(a)*.57,.13,.062,.075)}
   h.bead(0xf6f8ff,.32,.78,-.05,.11,.1,.11)
   // Ring earmuffs on a thin band.
   const muff=new T.Mesh(new T.TorusGeometry(.13,.06,10,20),new T.MeshStandardMaterial({color:0x4f77d6,roughness:.7}))
   const muffs=new T.Group();muffs.name='folk-earmuff'
   for(const x of [-1,1]){const m=muff.clone();m.position.set(x*.71,-.04,.1);m.rotation.y=x*.55;m.castShadow=true;muffs.add(m)}
   head.add(muffs)
   break
  }
  case 'growl':{
   // A shaggy fur hat that wraps the whole head, with a pale rim round the face.
   const fur=0x7b5a3e,pale=0xb8a48a
   // The hood stays behind the cheeks so the whole face shows inside the rim.
   h.rings(fur,[[-.66,.5,.36,0,-.3],[-.42,.76,.56,0,-.26],[0,.86,.64,0,-.25],[.34,.82,.62,0,-.22],[.6,.64,.52,0,-.16],[.78,.36,.32,0,-.12],[.85,.06,.06,0,-.1]],32,.9)
   for(let i=0;i<22;i++){
    const a=i/22*Math.PI*2,wide=i%2?1:.94
    h.bead(i%2?pale:tint(pale,.22),Math.sin(a)*.7*wide,Math.cos(a)*.6*wide+.02,.3-.1*Math.abs(Math.sin(a)),.135,.135,.13)
   }
   // Round ears on the hood, as on the sketch.
   for(const x of [-1,1]){h.bead(fur,x*.58,.72,-.14,.19,.19,.12);h.bead(pale,x*.58,.71,-.05,.12,.12,.07)}
   mark='folk-fur'
   const scarf=sculpture(cloth)
   scarf.rings(0x7fc6c0,[[.82,.3,.24],[.9,.31,.25],[1.0,.25,.21]],18,.8)
   scarf.rings(0x6ab3ad,[[.5,.11,.05,-.14,.3],[.86,.11,.05,-.13,.26]],10)
   scarf.mesh(body,'folk-scarf')
   break
  }
  default:mark=sandForestHead(s.face,{head,body,h,extra,cloth:()=>sculpture(cloth),strands:()=>sculpture(hairFinish),cap,ears});break
  case 'sage':{
   ears()
   // Headphones: a band over the crown and padded cups over the ears.
   const teal=new T.MeshStandardMaterial({color:0x4fb8c8,roughness:.55})
   const phones=new T.Group();phones.name='folk-headphones'
   const arc=new T.Mesh(new T.TorusGeometry(.72,.045,8,28,Math.PI),teal);arc.position.y=-.02;phones.add(arc)
   for(const x of [-1,1]){const cup=new T.Mesh(new T.CylinderGeometry(.16,.16,.12,18),teal);cup.rotation.z=Math.PI/2;cup.position.set(x*.71,-.04,0);cup.castShadow=true;phones.add(cup)}
   head.add(phones)
   // The long white beard flows from the chin down the robe.
   const beard=sculpture(hairFinish),white=0xf4f1ea
   beard.rings(white,[[-1.2,.015,.015,.05,.3],[-1.02,.09,.05,.07,.33],[-.8,.18,.08,-.02,.38],[-.55,.26,.12,.02,.42],[-.34,.32,.15,0,.42],[-.2,.29,.14,0,.45],[-.1,.12,.08,0,.5]],18)
   for(const x of [-1,1])beard.rings(white,[[-.24,.03,.03,x*.25,.5],[-.17,.1,.07,x*.18,.53],[-.1,.1,.07,x*.1,.555],[-.05,.03,.03,x*.05,.55]],10)
   beard.mesh(head,'folk-beard')
   break
  }
 }
 const hairMesh=h.mesh(head,'folk-hair')
 extra.mesh(head,'folk-trim')
 if(mark){
  const tag=new T.Group();tag.name=mark;head.add(tag)
 }
 return hairMesh
}

function fireHook(body:T.Group){
 // A long fire poker carried across the body; the hook curls up on her right.
 const steel=new T.MeshStandardMaterial({color:0x3b3436,roughness:.45,metalness:.5})
 const wood=new T.MeshStandardMaterial({color:0x6b4a32,roughness:.8})
 const hook=new T.Group();hook.name='folk-hook'
 hook.position.set(0,.6,.34)
 hook.rotation.z=-.12
 const pole=new T.Mesh(new T.CylinderGeometry(.028,.028,1.7,10),wood)
 pole.rotation.z=Math.PI/2
 const curl=new T.Mesh(new T.TorusGeometry(.17,.03,8,18,Math.PI*1.2),steel)
 curl.position.set(-.85,.15,0)
 curl.rotation.z=-.2
 const cap=new T.Mesh(new T.CylinderGeometry(.04,.04,.12,10),steel)
 cap.rotation.z=Math.PI/2;cap.position.x=-.8
 for(const m of [pole,curl,cap]){m.castShadow=true;hook.add(m)}
 body.add(hook)
}

export function islandFolk(model:T.Group,id:Region,index:number){
 const s=folkFor(id,index)
 if(!s)return undefined
 model.name='folk-'+id+'-'+index
 model.userData.folk=s.name
 const root=group(model),body=group(root),[wide,high]=s.head??[1,1],headY=1.45-.5*(1-high),head=group(body,0,headY,0)
 head.scale.set(wide,high,Math.sqrt(wide))
 const open=faceMaterial(s.face,false,false),shut=faceMaterial(s.face,true,false),talk=faceMaterial(s.face,false,true)
 const skull=sculpture(open)
 skull.rings(skin,[[-.566,.102,.104],[-.543,.304,.309],[-.491,.454,.421],[-.4,.561,.48],[-.265,.637,.536],[-.129,.664,.554],
  [.04,.679,.562],[.183,.67,.55],[.31,.622,.509],[.45,.503,.403],[.532,.343,.27],[.566,.067,.064]],32,.802)
 const face=skull.mesh(head,'folk-face')
 headwear(head,body,s)
 garment(body,s)
 if(s.pose==='hook')fireHook(body)
 const pair=[limb(root,body,s,-1),limb(root,body,s,1)]
 const prop=sandForestProp(s.face,body,pair[0]!.hand)
 const tall=s.style==='robe'?1.08:s.girth>1.1?.96:1
 root.scale.setScalar(tall)
 const seed=(index+1)*(id==='lava'?1.37:2.11)
 const motion=villagerMotion(.116,.31,seed)
 const down=new T.Vector3(0,-1,0),shin=new T.Vector3()
 const glide=s.legs==='hidden',acts=folkAct(seed)
 let low=0,crouch=0,last=-1
 return (t:number,x:number,z:number,yaw:number,speed:number,near:boolean,look=0,floor?:(x:number,z:number)=>number|null,y=0,act?:Act)=>{
  const dt=last<0?1:Math.max(0,t-last),ease=1-Math.exp(-dt*6),seated=act==='sit'||act==='nap'||act==='gaze'
  last=t;low+=(Number(seated)-low)*ease;crouch+=(Number(s.pose==='squat'&&speed<.05&&!seated)-crouch)*ease
  const pose=motion(t,x,z,yaw,speed,near,near&&Math.sin(t*2.5+seed)>.12)
  const {idle,weight,stride,shift,wave,nod,glance,voice,aware}=pose
  const drop=pose.drop+(glide?.5:.25)*low+.13*crouch
  const chatty=act==='talk'&&Math.sin(t*13+seed)>-.1
  face.material=pose.blink>.43||act==='nap'?shut:voice>.43||chatty?talk:open
  body.position.set(shift,-drop*(glide?.4:1),0)
  body.rotation.set(.026*nod,-.102*stride*(glide?.4:1),.042*weight-.025*nod)
  head.position.y=headY+.008*idle
  head.rotation.set(-.15+.023*idle+.11*nod+.034*voice,.16*glance+.069*stride+look*aware,-.045*weight+.066*aware)
  const sin=Math.sin(yaw),cos=Math.cos(yaw)
  for(let i=0;i<pair.length;i++){
   const {arm,hand,leg,sole,side}=pair[i]!,foot=pose.feet[i]!
   foot.x+=side*.1*crouch;foot.z+=.34*low
   // Each sole follows its own bit of slope.
   const under=floor?.(x+tall*(cos*foot.x+sin*foot.z),z+tall*(cos*foot.z-sin*foot.x))??y
   const lift=foot.lift+T.MathUtils.clamp((under-y)/tall,-.105,.105)+.1*low
   sole.position.set(foot.x,lift,foot.z)
   sole.rotation.y=foot.turn;sole.rotation.x=-.9*low
   if(leg){
    leg.position.set(.116*side+shift,.421-drop,.012*side*stride)
    shin.set(foot.x-leg.position.x,lift+.113-leg.position.y,foot.z-leg.position.z)
    leg.scale.y=shin.length()/.308
    leg.quaternion.setFromUnitVectors(down,shin.normalize())
   }
   const swing=-.55*stride*side+.04*idle
   if(s.pose==='hook'){arm.rotation.set(-.62+.02*idle,0,-side*.35)}
   else if(s.pose==='read'){arm.rotation.set(-.95+.02*idle,-side*.55,0)}
   else if(s.pose==='carry'&&side<0){arm.rotation.set(-.28+.25*swing,0,-.12+.02*idle)}
   else if(s.pose==='spread'&&!near&&speed<.05){arm.rotation.set(.03*idle,0,side*(.95+.05*idle));hand.rotation.z=0}
   else if(s.pose==='squat'){arm.rotation.set(-.35*crouch+swing*(1-crouch),0,-side*.18*crouch+(side<0?-1.79*wave:0))}
   else if(s.pose==='akimbo'&&!near){arm.rotation.set(.05*idle,0,side*.95);hand.rotation.z=-side*1.6}
   else{
    arm.rotation.x=side<0?swing*(1-wave):swing
    arm.rotation.z=side<0?-1.79*wave+.026*idle:.034*idle
    hand.rotation.z=0
   }
  }
  // Whatever this person is busy with goes on top of the everyday pose.
  acts(act,t,{body,head,right:pair[0]!.arm,left:pair[1]!.arm,carrying:!!prop&&s.pose==='carry'})
 }
}
