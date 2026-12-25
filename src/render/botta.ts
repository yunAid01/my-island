import * as T from 'three'
import {group,box,oval} from './toys.ts'
import {bottaBlocked,bottaCenter,bottaHomes,bottaSpot,nearBotta,conversationBeat,bottaLife,bottaMeetings,hostOpening} from '../world/botta-village.ts'
import type {Friendship} from '../world/conversation.ts'
import {bottaVillage} from './botta-village.ts'
import {bottaAct,type Played} from './botta-acts.ts'
import {bottaTopics,groupTalk,personalTalk} from './talk-now.ts'
import {eavesdrop} from './eavesdrop.ts'
import {finishLine,speakLine} from './talk-text.ts'
import type {Topic} from '../world/botta-talk.ts'

const ink=0x211c22,cream=0xfff9e9,honey=0xffb630
const cast=[
 {name:'chicken',skin:0xffe4bf,shirt:0x596165,hair:0x37343a,w:.60,h:.55,tilt:.12},
 {name:'toast',skin:0xffe7cd,shirt:0xffdc86,hair:0x191520,w:.565,h:.61,tilt:-.06},
 {name:'spoon',skin:0xffd4a1,shirt:0xff8624,hair:0x25232b,w:.626,h:.58,tilt:-.13},
 {name:'peace',skin:0xffe3c5,shirt:0x4999df,hair:0xff90e1,w:.574,h:.54,tilt:.08}
] as const

// Paint eyes, brows and mouths in one atlas. Each cheek has its own
// profile and projects onto its own quarter, with no mirrored face behind.
function portraits(reply=false){
 if(typeof document==='undefined')return new T.MeshStandardMaterial({color:0xffe4be})
 const sheet=document.createElement('canvas')
 sheet.width=1536;sheet.height=384
 const c=sheet.getContext('2d')!
 c.lineCap=c.lineJoin='round'
 const black='#1e1421'
 function line(path:string,width=9,fill?:string){
  const shape=new Path2D(path)
  if(fill){c.fillStyle=fill;c.fill(shape)}
  c.strokeStyle=black;c.lineWidth=width;c.stroke(shape)
 }
 for(const [i,{skin}] of cast.entries()){
  c.save();c.translate(192+384*i,192)
  c.fillStyle='#'+skin.toString(16);c.fillRect(-192,-192,384,384)
  for(const x of [-117,117]){
   const blush=c.createRadialGradient(x,54,0,x,54,48)
   blush.addColorStop(0,'#ff7775');blush.addColorStop(1,'#fb826300')
   c.fillStyle=blush;c.fillRect(x-48,6,96,96)
  }
  if(i===0){
   line(reply?'M-118 3Q-87 -44 -55 4M51 4Q83 -44 113 4':'M-120 -15L-65 -5M49 1L83 -19M57 -43L96 -75',13)
   line('M-109 74L-88 51L-82 59L-62 42L-56 51L-37 37L-29 46L-8 34L2 41L22 30L32 40L43 32L60 45L68 38L94 58',13)
   line('M-77 85Q-67 67 2 63Q55 52 68 64C96 114 -103 158 -77 85Z',8,'#fffdfa')
   line('M-41 90Q-10 103 30 78M-18 82L-13 103M2 79L11 97',5)
  }else if(i===1){
   line(reply?'M-110 -64L-60 -55M39 -55L93 -63M-100 6Q-74 -21 -46 7M49 3Q74 -25 99 2':'M-108 -65L-57 -43M40 -56L89 -49M-95 4L-54 -14M51 -11L85 0',11)
   line('M-116 -45C-173 45 -44 79 -23 5Q-19 -15 -35 -35M-23 -13Q-7 -21 19 -13M35 -43C-21 45 112 66 128 0Q134 -26 109 -45',9)
   line('M-4 -5Q-38 61 6 40L19 49M-44 105Q12 124 68 72',8)
   for(let j=0;j<7;j++)line('M'+(-53+j*14)+' '+(74-j*2)+'l5 11',6)
  }else if(i===2){
   line('M-123 -64L-105 -78L-97 -62L-84 -72L-70 -57L-54 -65L-42 -52M32 -60L46 -45L52 -59L68 -44L76 -58L99 -45L108 -52L117 -46',14)
   line('M-125 -31C-173 57 -49 79 -24 14Q-19 -20 -47 -36M-19 0Q2 -23 21 0M42 -33C-21 36 106 88 127 11Q136 -16 112 -30',8)
   line('M-103 -11L-64 -1M51 -1L95 -11',10)
   if(!reply)line('M-79 -7L-73 1M65 -2L69 2',18)
   line('M-2 0Q-41 47 2 43L16 47M-62 92Q-45 61 -13 91Q8 68 37 91M53 65Q19 98 50 125M-57 115Q-2 146 37 109',8)
  }else{
   line('M-122 -67L-68 -46M66 -42L99 -74',13)
   line('M-145 -44L-23 -35L-25 41L-135 39ZM-21 -19H17M18 -37L142 -48L140 39L23 41Z',9)
   line(reply?'M-103 -18L-69 -1L-103 14M53 0Q79 -23 106 2':'M-97 -18L-69 7M63 4L94 -20',13)
   line('M-12 -13L-19 48L13 49L12 -12',7)
   line('M-99 91Q-113 47 -59 65Q0 87 58 67Q111 51 100 85Q92 143 0 140Q-81 141 -99 91Z',8,'#ea4535')
   line('M-49 70Q-120 172 0 176Q109 172 48 71L1 77L-3 142L1 77Z',7,'#ff958e')
  }
  c.restore()
 }
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.86})
}

// Bake a resident independently, keeping the painted face on its own material.
const clothing=new T.MeshStandardMaterial({roughness:.79,vertexColors:true})
function bake(set:T.Group,details:T.Group,actor?:number){
 const vertices:number[]=[],colors:number[]=[],normals:number[]=[],indices:number[]=[]
 const joints:number[]=[],weights:number[]=[]
 const normal=new T.Matrix3(),v=new T.Vector3()
 details.updateMatrixWorld(true)
 details.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  const g=m.geometry as T.BufferGeometry,p=g.getAttribute('position'),n=g.getAttribute('normal')
  const base=vertices.length/3,c=(m.material as T.MeshStandardMaterial).color
  const joint=m.parent!.userData.joint??0
  normal.getNormalMatrix(m.matrixWorld)
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).toArray(vertices,vertices.length)
   v.fromBufferAttribute(n,i).applyNormalMatrix(normal).toArray(normals,normals.length)
   colors.push(c.r,c.g,c.b)
   if(actor!==undefined){joints.push(joint,0,0,0);weights.push(1,0,0,0)}
  }
  for(let i=0;i<(g.index?.count??p.count);i++)indices.push(base+(g.index?g.index.getX(i):i))
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 const bones:T.Bone[]=[]
 let mesh:T.Mesh
 if(actor===undefined)mesh=new T.Mesh(geo,clothing)
 else{
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  const rig=new T.SkinnedMesh(geo,clothing)
  for(const [x,y,z] of [[0,0,0],[-.13,.442,0],[.13,.442,0],[-.356,.781,.192],[.356,.781,.192]] as const){
   const bone=new T.Bone()
   bone.position.set(x,y,z)
   rig.add(bone);bones.push(bone)
  }
  rig.bind(new T.Skeleton(bones))
  mesh=rig
 }
 mesh.castShadow=mesh.receiveShadow=true
 set.add(mesh)
 return bones
}

function cook(set:T.Group,props:T.Group,i:number,face:T.Material,legs?:T.Group[]){
 const {w,h,skin,shirt,hair,name,tilt}=cast[i]!
 const person=group(props)
 const head=group(person,0,[1.48,1.69,1.55,1.63][i]!,0)
 head.rotation.set(-.18,0,tilt)
 const geo=new T.SphereGeometry(1,32,18),pos=geo.getAttribute('position'),uv=geo.getAttribute('uv')
 for(let j=0;j<pos.count;j++){
  const u=pos.getX(j),v=pos.getY(j),d=pos.getZ(j)
  const jaw=1+([.19,.1,.21,.11][i]!)*Math.exp(-((v+.51)**2)/.07)
  pos.setXYZ(j,u*w*jaw,v*h,d*.504)
  uv.setXY(j,(i+.5+u*.474)/4,d<0?.96:.5+v*.486)
 }
 geo.computeVertexNormals()
 person.updateMatrixWorld()
 const portrait=new T.Mesh(geo,face)
 portrait.name='botta-'+name
 portrait.applyMatrix4(head.matrixWorld)
 portrait.castShadow=true
 set.add(portrait)
 oval(head,hair,0,.081,-.148,w+.022,h,.442)
 if(i===1)oval(head,hair,.061,.412,.198,.443,.273,.285).rotation.z=.21
 if(i===0)oval(head,hair,-.142,.398,.259,.421,.227,.247).rotation.z=.34
 for(const s of [-1,1]){
  oval(head,skin,s*w,-.017,.02,.122,.14,.11)
  oval(head,0xffad88,s*(w+.032),-.018,.108,.05,.074,.022)
  const dye=i===3&&s>0?0x2986ff:hair
  oval(head,dye,s*.224,.39,-.026,.382,.267,.471).rotation.z=-s*.19
  if(i===2){
   for(let k=0;k<3;k++)oval(head,hair,s*(.074+k*.151),.342-k*.029,.367-k*.06,.127,.077,.1).rotation.z=-s*.55
  }else{
   if(i===3){
    box(head,dye,s*.24,.412,.193,.491,.338,.512).rotation.z=-s*.09
    oval(head,dye,s*.122,.276,.458,.069,.125,.057).rotation.z=s*.38
   }else oval(head,dye,s*.194,.345,.365,.285,.146,.132).rotation.z=s*(i===1?.39:-.25)
  }
  const leg=group(person,.13*s,.442,0)
  leg.userData.joint=s<0?1:2
  box(leg,ink,0,-.175,0,.21,.41,.243)
  oval(leg,ink,.006*s,-.348,.071,.129,.094,.188)
  if(legs){set.add(leg);leg.name='stroll-leg';legs.push(leg)}
  oval(person,shirt,.306*s,.773,.086,.122,.204,.152).rotation.z=s*.44
  const high=i===2&&s===-1||i===0&&s===1||i===1&&s===-1
  const hand=new T.Vector3(s*(i===3?.497:.355),i===3?1.056:high?.978:.806,i===3?.388:.421)
  const elbow=new T.Vector3(s*.356,.781,.192)
  const forearm=group(person)
  forearm.userData.joint=s<0?3:4
  const reach=hand.clone().sub(elbow)
  const mid=elbow.lerp(hand,.5)
  const arm=oval(forearm,skin,mid.x,mid.y,mid.z,.092,reach.length()/2+.059,.096)
  arm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),reach.normalize())
  oval(forearm,skin,hand.x,hand.y,hand.z,.104,.102,.094)
  if(i===3&&s<0)for(const k of [-1,1]){
   oval(forearm,skin,hand.x+k*.064,hand.y+.115,hand.z,.039,.103,.047).rotation.z=-k*.36
  }
  if(i===3&&s>0){
   // A sealed vial and two marks on the glass for the studio experiments.
   box(forearm,0xccf6fc,.539,1.185,.448,.107,.375,.111)
   box(forearm,0x26bd86,.539,1.124,.507,.101,.196,.031)
   box(forearm,0xdf935c,.539,1.398,.448,.138,.072,.135)
   for(const h of [1.265,1.312])box(forearm,ink,.514,h,.502,.046,.016,.02)
  }
  if(i===2&&s>0){
   box(forearm,ink,.352,.866,.455,.394,.211,.117)
   box(forearm,cream,.258,.866,.523,.097,.028,.018)
   box(forearm,cream,.258,.866,.523,.028,.097,.018)
   for(const k of [-1,1])oval(forearm,k===1?0xef5533:0x6cd8dc,.447+k*.034,.873+k*.022,.524,.026)
  }
 }
 oval(person,shirt,0,.697,0,.347,.427,.242)
 if(i===0){
  const wing=group(person,.411,1.06,.484)
  wing.userData.joint=4
  wing.rotation.z=-.48
  box(wing,cream,0,.028,0,.08,.29,.09)
  oval(wing,0xb9681f,0,.212,0,.19,.238,.147)
  for(let a=0;a<10;a++)oval(wing,a%3?honey:0xcd7822,.135*Math.sin(a*2.4),.084+a*.028,.114,.052)
 }
 if(i===1){
  const slice=group(person,-.369,1.159,.515)
  slice.userData.joint=3
  slice.rotation.z=.392
  box(slice,0xaa5e31,0,0,0,.313,.319,.107)
  box(slice,cream,0,0,.046,.26,.261,.052)
  box(slice,honey,0,.031,.077,.123,.117,.021).rotation.z=.39
 }
 if(i===2){
  const spoon=group(person)
  spoon.userData.joint=3
  box(spoon,0x7b8299,-.355,1.104,.486,.046,.391,.042)
  oval(spoon,0xccccdf,-.355,1.322,.497,.096,.12,.038)
  oval(spoon,cream,-.331,1.366,.524,.047,.05,.015)
 }
 return portrait
}

// Keep each portrait and costume identical to the village originals. On the
// promenade the legs pivot independently; no shop or dialog is instantiated.
export function walkingHosts(scene:T.Scene){
 const faces=portraits(),smile=portraits(true)
 return cast.map(({name},i)=>{
  const root=group(scene),body=group(root),legs:T.Group[]=[],props=new T.Group()
  root.name='stroll-'+name
  const portrait=cook(body,props,i,faces,legs)
  bake(body,props)
  return {root,body,legs,emote:(on:boolean)=>{portrait.material=on?smile:faces}}
 })
}

type Host=typeof bottaHomes[number]
type Page={host:Host,text:string,pair?:boolean}
// Their card reads like a letter: every line can be turned back to, a question
// adds the answer and the friend's remark, and there is always another story.
function visitCard(again:(h:Host)=>{lines:readonly string[],topics:readonly Topic[]},spoke:()=>void){
 const panel=document.createElement('dialog')
 panel.id='bottaVisit'
 panel.setAttribute('aria-labelledby','bottaTitle')
 panel.innerHTML=`<style>
 body:has(#bottaVisit[open]) #game>:not(canvas){visibility:hidden}
 #bottaVisit{margin:auto auto max(4dvh,env(safe-area-inset-bottom));width:min(424px,94vw);color:#493025;border:3px solid #fffcf1;border-radius:24px;padding:14px 18px;background:#fff3c8;box-shadow:0 6px #e8b968}
 #bottaVisit::backdrop{background:linear-gradient(transparent 54%,#17353066)}
 #bottaVisit .clapper{display:flex;align-items:center;gap:12px}
 #bottaVisit h2{margin:0 auto 0 0;font-size:18px;letter-spacing:-.04em}
 #bottaVisit small{font-size:12px;color:#976032;font-weight:700}
 #bottaVisit button:focus-visible{outline:3px solid #ac4a2c;outline-offset:2px}
 #bottaVisit p{margin:8px 0 12px;word-break:keep-all;line-height:1.5;font-size:15px}
 #bottaVisit button{box-shadow:none;padding:9px 14px;font-size:14px;background:#fffefa;color:#59342a}
 #bottaVisit .picks{display:flex;gap:7px}
 #bottaVisit .picks button{flex:1;background:#216958;color:white;padding:10px 4px;word-break:keep-all}
 #bottaVisit .turns{display:flex;gap:7px;margin-top:9px}
 #bottaVisit .turns button{flex:1}
 #bottaVisit .turns button:disabled{opacity:.45}
 #bottaVisit .picks button[aria-pressed=true]{background:#ad392a}
 @media(max-height:475px){#bottaVisit{padding:6px 12px}#bottaVisit p{margin:4px 0}#bottaVisit .turns{position:absolute;top:16px;right:104px;margin:0}#bottaVisit .turns button{flex:none;padding:9px 12px}}
 </style><div class="clapper"><h2 id="bottaTitle"></h2><button>닫기</button></div><small></small>
 <p aria-live="polite"></p><div class="picks"></div><div class="turns"><button type="button">이전</button><button type="button">다음</button></div>`
 document.body.append(panel)
 const line=panel.querySelector('p')!,choices=panel.querySelector('.picks')!
 const [back,on]=[...panel.querySelectorAll<HTMLButtonElement>('.turns button')] as [HTMLButtonElement,HTMLButtonElement]
 let pages:Page[]=[],at=0,started=0,length=0,owner:Host,due=0
 panel.querySelector('button')!.onclick=()=>panel.close()
 panel.onclose=()=>clearTimeout(due)
 function turn(to:number){
  clearTimeout(due);at=to
  const {host,text}=pages[at]!
  panel.querySelector('h2')!.textContent='보따마을 · '+host.name
  panel.querySelector('small')!.textContent=host.place+'　·　'+host.role
  back.disabled=!at
  on.textContent=at+1<pages.length?'다음':'다른 이야기'
  started=performance.now();length=speakLine(line,text);spoke()
 }
 function ask(topics:readonly Topic[]){
  choices.replaceChildren(...topics.map(topic=>{
   const pick=document.createElement('button')
   pick.textContent=topic[0];pick.setAttribute('aria-pressed','false')
   pick.onclick=()=>{
    for(const b of choices.children)b.setAttribute('aria-pressed',String(b===pick))
    const id=owner.id,answer=conversationBeat(id,topic,0),echo=conversationBeat(id,topic,3)
    pages.push({host:owner,text:answer.line,pair:true},{host:bottaHomes.find(h=>h.id===echo.id)!,text:echo.line,pair:true})
    turn(pages.length-2)
    // The friend chimes in once the answer has been read.
    due=window.setTimeout(()=>{if(panel.open)turn(pages.length-1)},Math.max(2550,length+1300))
   }
   return pick
  }))
 }
 const more=()=>{
  const {lines,topics}=again(owner),from=pages.length
  pages.push(...lines.map(text=>({host:owner,text})));ask(topics);turn(from)
 }
 function next(){
  if(finishLine(line,started,length))return
  if(at+1<pages.length)turn(at+1);else more()
 }
 function previous(){if(at){turn(at-1);line.classList.add('spoken')}}
 back.onclick=previous;on.onclick=next;line.onclick=next
 panel.onkeydown=e=>{
  e.stopPropagation()
  if(e.code==='ArrowLeft'){e.preventDefault();previous()}
  else if(e.code==='ArrowRight'){e.preventDefault();next()}
 }
 function show(h:Host,opening:readonly string[],topics:readonly Topic[]){
  owner=h;pages=opening.map(text=>({host:h,text}))
  ask(topics);panel.showModal();turn(0)
 }
 return {show,open:()=>panel.open,close:()=>panel.close(),page:()=>pages[at]!,turn:()=>at,speaking:()=>performance.now()-started<length&&!line.classList.contains('spoken')}
}

function perform(bones:T.Bone[],id:Host['id'],time:number,walking:boolean,accent:number){
 const step=walking?.46*Math.sin(time*8.6):0
 bones[1]!.rotation.x=step;bones[2]!.rotation.x=-step
 const left=bones[3]!.rotation,right=bones[4]!.rotation
 const sway=.5+.5*Math.sin(time*3.3)
 left.set(.14*step,0,0);right.set(-.14*step,0,0)
 if(id==='chicken'){
  // Lift the drumstick like a dumbbell, then switch to the empty hand.
  right.x=-.52*(.25+accent*.75)*sway
  left.x=-.64*accent*(1-sway)
 }else if(id==='toast'){
  left.x=.48*accent
  right.z=-.42*accent
  right.x=-.26*sway
 }else if(id==='spoon'){
  left.y=(.41+.084*sway)*accent
  right.z=(.057+.16*accent)*Math.sin(time*14)
 }else{
  right.z=-(.09+.31*accent)*Math.sin(time*8)
  left.z=.18+.37*accent
 }
}
// A little camera on a stick for whoever is filming, one mesh like the rest.
function stick(hand:T.Object3D){
 const holder=group(hand,0,.025,.229),parts=new T.Group(),rod=group(parts)
 rod.rotation.x=.42
 box(rod,ink,0,.21,0,.036,.5,.036)
 box(rod,0x656279,0,.0,0,.066,.14,.066)
 const lens=group(parts,0,.44,.2)
 box(lens,ink,0,0,0,.25,.17,.1);box(lens,honey,-.07,.1,0,.07,.035,.06);box(lens,0x9adbe4,0,0,-.055,.2,.125,.012)
 oval(lens,0x9adbe4,.02,0,.06,.058,.058,.03);oval(lens,0xe24f3d,.095,.05,.052,.014,.014,.01)
 bake(holder,parts)
 return holder
}
const soap=new T.SphereGeometry(1,10,8),film=new T.MeshStandardMaterial({color:0xd9f6ff,roughness:.08,transparent:true,opacity:.42,depthWrite:false})
const spot=new T.Matrix4()
// Bubbles leave the shaken vial, slow down in the air and drift with the breeze.
function bubbles(actor:T.Object3D){
 const mesh=new T.InstancedMesh(soap,film,9)
 mesh.frustumCulled=false;actor.add(mesh)
 return (t:number,on:number)=>{
  mesh.visible=on>.05
  if(!mesh.visible)return
  for(let i=0;i<9;i++){
   const u=(t*.27+i/9)%1,rise=1.5*(1-(1-u)**2),r=on*.075*(1+.5*Math.sin(i*4.3))*Math.min(1,u*7,(1-u)*14)
   spot.makeScale(r,r,r).setPosition(.54+.26*u*Math.sin(i*2.4)+.05*Math.sin(t*2+i),1.46+rise,.45+.3*u+.12*u*Math.cos(i*3.1))
   mesh.setMatrixAt(i,spot)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
}
export function botta(scene:T.Scene,friendship?:Friendship){
 const set=group(scene),point=new T.Vector3(),view={x:-.804,z:.595}
 set.name='botta';set.visible=false
 const buildings=bottaVillage(scene)
 buildings.visible=false
 let card:ReturnType<typeof visitCard>|undefined
 let current=0,time=0,reaction=-1,travel=0,wide=false
 const ear=eavesdrop(),heard=new Map<string,number>(),names=bottaHomes.map(h=>h.name)
 const visiting=()=>card?.open()??false,open=()=>visiting()||ear.open()
 const paired=()=>visiting()&&!!card!.page().pair
 // What a mouth full of words does with the hands, line after line.
 const talking:readonly (readonly Played[])[]=[['chat','call','taste'],['chat','stretch','taste'],['chat','game','taste'],['chat','lab','pose']]
 let actors:ReturnType<typeof populate>|undefined
 function populate(){
  const face=portraits(),smile=portraits(true)
  return bottaHomes.map((h,i)=>{
   const actor=group(set,h.x,0,h.counter),props=new T.Group()
   const portrait=cook(actor,props,i,face)
   const bones=bake(actor,props,i)
   function dance(t:number,traveling:boolean,kick:number,accent:number){
    portrait.material=accent>.3?smile:face
    // On stage the day's gesture and its props stay behind.
    actor.scale.set(1,1,1);if(host.camera)host.camera.visible=false;host.soap?.(t,0)
    perform(bones,h.id,t,traveling,accent)
    if(!traveling){
     bones[1]!.rotation.x=kick
     bones[2]!.rotation.x=-kick
    }
   }
   const host={actor,bones,portrait,face,smile,visits:0,dance,hammer:undefined as T.Group|undefined,camera:undefined as T.Group|undefined,soap:undefined as ReturnType<typeof bubbles>|undefined,act:bottaAct(i)}
   return host
  })
 }
 function band(){
  actors??=populate()
  set.visible=true
  return actors
 }
 function meet(i:number){
  if(!set.visible||open()||!actors)return
  const h=bottaHomes[i]!,host=actors[i]!
  current=i;view.z=.595
  point.copy(host.actor.position)
  reaction=time
  const own=(who:Host)=>bottaHomes.indexOf(who)
  card??=visitCard(who=>({lines:personalTalk('botta',own(who),time)??[hostOpening(own(who),host.visits++)],topics:bottaTopics(own(who),who.choices)}),()=>{reaction=time})
  const bonus=friendship?.(h.id,'talk'),first=host.visits++===0?[hostOpening(i,0)]:personalTalk('botta',i,time)??[hostOpening(i,host.visits)]
  card.show(h,bonus?[...first,bonus]:first,bottaTopics(i,h.choices))
 }
 function listen(g:ReturnType<typeof bottaMeetings>[number],p:T.Vector3){
  if(open())return
  point.set(g.x,0,g.z);wide=g.members.length>2
  view.x=p.x<g.x?-.28:.28;view.z=.96
  heard.set(g.members.join(),g.cycle)
  ear.start({names,members:g.members,lines:groupTalk('botta',g.members,g.cycle,time,g.scene),reset(){}})
 }
 const residents=bottaHomes.map((h,i)=>({...h,meet:()=>meet(i)}))
 const first=residents[0]!
 point.set(first.x,0,first.counter)
 const actions=residents.map((person,i)=>({
  label:i?'보따 · '+person.name+' 인사하기':'유튜버 보따 · 인사하기',run:person.meet
 }))
 function tick(p:T.Vector3,visible:boolean,t=performance.now()/1000){
  const elapsedTime=Math.max(0,t-time),dt=T.MathUtils.clamp(elapsedTime,0,.35)
  time=t
  if(!open())travel+=elapsedTime
  const d=Math.hypot(p.x-bottaCenter.x,p.z-bottaCenter.z)
  buildings.visible=visible&&d<65
  set.visible=visible&&d<35
  if(!set.visible){if(visiting())card!.close();ear.close();return}
  actors??=populate()
  let near=nearBotta(p.x,p.z),range=2.34
  const from=bottaHomes[current]!,elapsed=Math.max(0,time-reaction)
  const meetings=bottaMeetings(travel),page=visiting()?card!.page():undefined,voice=ear.now()
  if(page){
   point.copy(actors[current]!.actor.position);point.y=0
   if(page.pair)point.lerp(actors[current^1]!.actor.position,.5).setY(0)
  }
  for(const [i,host] of actors.entries()){
   const {actor,portrait,face,smile,bones}=host
   const h=bottaHomes[i]!
   const path=bottaLife(i,travel)
   actor.position.set(path.x,0,path.z)
   const dist=Math.hypot(p.x-path.x,p.z-path.z)
   if(dist<range){range=dist;near=h}
   const pair=!!page?.pair&&(h.id===from.id||h.id===from.partner)
   const speaking=page?h.id===page.host.id:voice?.who===i
   const pulse=Math.sin(time*(2.06+.157*i)+i*1.76)
   const age=voice?voice.seconds:elapsed
   // At a talk the voice leads; otherwise the day decides what they are up to.
   let act:Played|undefined
   if(page)act=speaking?card!.speaking()?talking[i]![card!.turn()%3]!:undefined:pair?'listen':undefined
   else if(voice)act=!voice.members.includes(i)?undefined:speaking?voice.mood==='laugh'?'laugh':voice.mood==='shine'?'call':voice.mood==='gloom'?'listen':voice.speaking?voice.line%4===2?talking[i]![1+voice.line%2]!:'chat':undefined:voice.mood==='laugh'?'laugh':'listen'
   else if(path.kind!=='stall'&&path.kind!=='walk'&&path.kind!=='chase'&&path.kind!=='bonk')act=path.kind
   const playful=!open()&&(act!==undefined||path.kind==='bonk')
   const accent=speaking?Math.max(0,Math.sin(Math.PI*Math.min(1,age/2.4))):playful?path.kind==='nap'||path.kind==='listen'?.1:.72:0
   const walking=path.moving&&!open()
   const gaze=pair?(i%2?-.63:.63):page?(speaking||dist<1.87?Math.atan2(p.x-path.x,p.z-path.z):path.yaw):voice||dist>=1.87||meetings.some(g=>g.members.includes(i))?path.yaw+.103*pulse:Math.atan2(p.x-path.x,p.z-path.z)
   const turn=gaze-actor.rotation.y
   actor.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*8))
   actor.rotation.z=.019*pulse+accent*(i===3?.125*Math.sin(time*7):i===1?.098:-.052)
   actor.rotation.x=i===1?.134*accent:i===2?.029*Math.sin(13*time)*accent:0
   actor.position.y=.009*pulse+(walking?.052*Math.abs(Math.cos(time*8.6)):0)+accent*(i===3?.165:.043)
   portrait.material=accent>.2?smile:face
   perform(bones,h.id,time,walking,accent)
   if(playful&&path.kind==='bonk'){
    if(!host.hammer){
     const hammer=group(actor,.53,1.13,.38)
     box(hammer,0x8f6b43,0,.17,0,.095,.48,.095)
     box(hammer,0xffb636,0,.43,0,.43,.21,.26)
     for(const x of [-.22,.22])oval(hammer,0xed6c76,x,.43,0,.11,.13,.14)
     host.hammer=hammer
    }
    host.hammer.visible=true;host.hammer.rotation.z=-.8+.65*Math.sin(time*5)
    bones[4]!.rotation.x=-.7+.5*Math.sin(time*5)
   }else if(host.hammer)host.hammer.visible=false
   host.act.play(act,time,host)
   // Nobody grins through a surprise or a nap.
   if(act==='surprised'||act==='listen')portrait.material=face
   else if(act==='nap')portrait.material=smile
   const filming=host.act.gain('film'),selfie=i===3?host.act.gain('selfie'):0
   if(i!==2&&(filming>.02||selfie>.02)){
    host.camera??=stick(bones[i===1?4:3]!)
    if(i===3)host.camera.position.set(-.141,.275,.196)
    host.camera.visible=true;host.camera.scale.setScalar(Math.max(filming,selfie))
    host.camera.rotation.x=.75*selfie
   }else if(host.camera)host.camera.visible=false
   if(i===3){const lab=host.act.gain('lab');if(lab>.05)host.soap??=bubbles(actor);host.soap?.(time,lab)}
  }
  if(open())return
  const meeting=meetings.find(g=>heard.get(g.members.join())!==g.cycle&&Math.hypot(p.x-g.x,p.z-g.z)<(g.members.length>2?4.2:3.2))
  if(meeting)return {label:meeting.members.slice(0,2).map(i=>names[i]).join(' · ')+(meeting.members.length>2?' 외 둘':'')+' 대화 살짝 엿듣기',run:()=>listen(meeting,p)}
  if(!near)return
  const side=p.x<near.x?-1:1
  view.x=-side*.804;view.z=.595
  return actions[bottaHomes.indexOf(near)]
 }
 return {spot:bottaSpot,point,view,residents,open,paired,wide:()=>ear.open()&&wide,listening:ear.open,tick,band,meet:first.meet,blocked:bottaBlocked}
}
