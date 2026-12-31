import * as T from 'three'
import {group,box,oval,shape} from '../../pets/toys.ts'
import {playerHandForm} from '../../people/player-hand.ts'
import {fitPortrait,homeHeadY} from '../visual/home-proportions.ts'
import {hairPart,sculpture} from '../visual/neighbor-model.ts'
import {bottaBlocked,bottaCenter,bottaHomes,bottaSpot,nearBotta,bottaLife,bottaMeetings,hostOpening} from '../../../world/residents/botta/botta-village.ts'
import type {Friendship} from '../../../world/residents/dialogue/conversation.ts'
import {bottaVillage} from './botta-village.ts'
import {bottaAct,type Played} from './botta-acts.ts'
import {bottaTopics,groupTalk,personalTalk} from '../../travel/travel-talk-now.ts'
import {residentGreeting} from '../dialogue/living-controls.ts'
import {travelDialogue} from '../../travel/travel-dialogue.ts'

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
  const dye=g.getAttribute('color')
  const joint=m.parent!.userData.joint??0
  normal.getNormalMatrix(m.matrixWorld)
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).toArray(vertices,vertices.length)
   v.fromBufferAttribute(n,i).applyNormalMatrix(normal).toArray(normals,normals.length)
   if(dye)colors.push(dye.getX(i),dye.getY(i),dye.getZ(i))
   else colors.push(c.r,c.g,c.b)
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
  for(const [x,y,z] of [[0,0,0],[-.18,.442,0],[.18,.442,0],[-.356,.781,.192],[.356,.781,.192]] as const){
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
 const head=group(person,0,homeHeadY,0)
 head.rotation.set(-.18,0,tilt)
 const geo=new T.SphereGeometry(1,32,18),pos=geo.getAttribute('position'),uv=geo.getAttribute('uv')
 for(let j=0;j<pos.count;j++){
  const u=pos.getX(j),v=pos.getY(j),d=pos.getZ(j)
  const jaw=1+([.09,.044,.11,.058][i]!)*Math.exp(-((v+.49)**2)/.145)
  const cheek=1+.27*v*v
  pos.setXYZ(j,u*w*jaw*cheek,v*h,d*.504*cheek)
  uv.setXY(j,(i+.5+u*.474)/4,d<0?.96:.5+v*.486)
 }
 geo.computeVertexNormals()
 const portrait=new T.Mesh(geo,face)
 fitPortrait(head,portrait)
 person.updateMatrixWorld()
 portrait.name='botta-'+name
 portrait.applyMatrix4(head.matrixWorld)
 portrait.castShadow=true
 set.add(portrait)
 const locks=hairPart(head,{hair:'short',hairColor:hair,prop:'',top:shirt})
 locks.scale.set(w/.657,h/.566,.504/.551)
 const p=locks.geometry.getAttribute('position'),dye=locks.geometry.getAttribute('color')
 const comb=locks.geometry.getAttribute('comb'),blue=new T.Color(0x2986ff)
 const sweep=[-.123,.061,.021,0][i]!
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
  if(!comb.getX(j))continue
  if(i===3&&x>0)dye.setXYZ(j,blue.r,blue.g,blue.b)
  const fall=i===2?.042*Math.cos(23*x):i===3?.082*Math.abs(x):x*sweep
  const lift=i===1?.136*Math.sin(5*x)**2:i===0?.116*Math.exp(-((x+.27)**2)*12):0
  p.setXYZ(j,x+sweep*Math.max(y,0),y+fall*Math.max(0,z*2)+lift*Math.max(0,y*1.5),z)
 }
 locks.geometry.computeVertexNormals()
 for(const s of [-1,1]){
  const leg=group(person,.18*s,.442,0)
  leg.userData.joint=s<0?1:2
  const jeans=sculpture()
  jeans.rings(ink,[[-.325,.111,.12],[-.277,.132,.142],[-.24,.12,.131],[-.058,.145,.155],[.013,.135,.151]],12,.88)
  jeans.mesh(leg,'host-jeans')
  oval(leg,ink,.006*s,-.3125,.071,.1615,.1295,.2255)
  if(legs){set.add(leg);leg.name='stroll-leg';legs.push(leg)}
  oval(person,shirt,.306*s,.773,.086,.122,.204,.152).rotation.z=s*.44
  const high=i===2&&s===-1||i===0&&s===1||i===1&&s===-1
  const hand=new T.Vector3(s*(i===3?.497:.355),i===3?1.056:high?.978:.806,i===3?.388:.421)
  const elbow=new T.Vector3(s*.356,.781,.077)
  const forearm=group(person)
  forearm.userData.joint=s<0?3:4
  const reach=hand.clone().sub(elbow)
  const mid=elbow.lerp(hand,.5)
  const arm=oval(forearm,skin,mid.x,mid.y,mid.z,.092,reach.length()/2+.059,.096)
  arm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),reach.normalize())
  shape(forearm,playerHandForm(s),skin,hand.x,hand.y,hand.z,.224,.256,.23).rotation.x=-1.31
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
 const top=sculpture(),rib=new T.Color(shirt).multiplyScalar(.74).getHex()
 top.rings(shirt,[[.304,.353,.279],[.336,.393,.316],[.394,.401,.317],[.63,.35,.279],[.783,.381,.294],[.861,.297,.233],[.926,.172,.166]],18,.87)
 top.rings(rib,[[.325,.392,.318],[.364,.405,.326],[.387,.404,.322]],18,.88)
 top.mesh(person,'host-knit')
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
 // Keep the snacks and controller clear of the lower cheeks in profile.
 for(const piece of person.children)if(piece.userData.joint>=3)piece.position.z+=.14
 return portrait
}

// Keep each portrait and costume identical to the village originals. On the
// promenade the legs pivot independently; no shop or dialog is instantiated.
export function walkingHosts(scene:T.Scene,working=false){
 const faces=portraits(),smile=portraits(true)
 return cast.map(({name},i)=>{
  const root=group(scene),body=group(root),legs:T.Group[]=[],props=new T.Group()
  root.name='stroll-'+name
  const portrait=cook(body,props,i,faces,working?undefined:legs)
  const bones=bake(body,props,working?i:undefined)
  return {root,body,legs,bones,emote:(on:boolean)=>{portrait.material=on?smile:faces}}
 })
}

import {away as strolling,played} from './botta-away.ts'
import {visitCard,type Host} from './botta-visit.ts'
import {bonk,perform,stick,bubbles} from './botta-motion.ts'
export function botta(scene:T.Scene,friendship?:Friendship){
 const set=group(scene),point=new T.Vector3(),view={x:-.804,z:.595}
 set.name='botta';set.visible=false
 const buildings=bottaVillage(scene)
 buildings.visible=false
 let card:ReturnType<typeof visitCard>|undefined
 let current=0,time=0,reaction=-1,travel=0,behind=0,wide=false
 const ear=travelDialogue(),heard=new Map<string,number>(),names=bottaHomes.map(h=>h.name)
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
  set.visible=true;for(const host of actors)host.actor.visible=true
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
  const prefix=residentGreeting(h.id,'alley','shop'),bonus=friendship?.(h.id,'talk'),first=host.visits++===0?[hostOpening(i,0)]:personalTalk('botta',i,time)??[hostOpening(i,host.visits)]
  card.show(h,[...(prefix?[prefix]:[]),...first,...(bonus?[bonus]:[])],bottaTopics(i,h.choices))
 }
 function listen(g:ReturnType<typeof bottaMeetings>[number],p:T.Vector3){
  if(open())return
  point.set(g.x,0,g.z);wide=g.members.length>2
  view.x=p.x<g.x?-.28:.28;view.z=.96
  heard.set(g.members.join(),g.cycle)
  ear.start({names,members:g.members,lines:groupTalk('botta',g.members,g.cycle,time,g.scene),reset(){}})
 }
 const residents=bottaHomes.map((h,i)=>({...h,get spot(){const w=strolling(h.id,travel);return w?{x:w.x+1.4*Math.sin(w.yaw),z:w.z+1.4*Math.cos(w.yaw)}:h.spot},meet:()=>meet(i)}))
 const first=residents[0]!
 point.set(first.x,0,first.counter)
 const actions=residents.map((person,i)=>({
  label:i?'보따 · '+person.name+' 인사하기':'유튜버 보따 · 인사하기',run:person.meet
 }))
 function tick(p:T.Vector3,visible:boolean,t=performance.now()/1000,suppressResidents=false){
  const elapsedTime=Math.max(0,t-time),dt=T.MathUtils.clamp(elapsedTime,0,.35)
  time=t
  behind=open()?behind+elapsedTime:Math.max(0,behind-elapsedTime*.35);travel=t-behind
  const d=Math.hypot(p.x-bottaCenter.x,p.z-bottaCenter.z)
  buildings.visible=visible&&d<65
  const walks=bottaHomes.map(h=>strolling(h.id,travel)),shows=(i:number)=>{const w=walks[i];return w?Math.hypot(p.x-w.x,p.z-w.z)<46:d<35}
  set.visible=visible&&!suppressResidents&&bottaHomes.some((_,i)=>shows(i))
  if(!set.visible){if(visiting())card!.close();ear.close();return}
  actors??=populate()
  let near=nearBotta(p.x,p.z),range=2.34
  if(near&&walks[bottaHomes.indexOf(near)])near=undefined
  const from=bottaHomes[current]!,elapsed=Math.max(0,time-reaction)
  const meetings=bottaMeetings(travel),page=visiting()?card!.page():undefined,voice=ear.now()
  if(page){
   point.copy(actors[current]!.actor.position);point.y=walks[current]?.y??0
   if(page.pair)point.lerp(actors[current^1]!.actor.position,.5).setY(walks[current]?.y??0)
  }
  for(const [i,host] of actors.entries()){
   const {actor,portrait,face,smile,bones}=host
   const h=bottaHomes[i]!
   const walk=walks[i],path=walk??bottaLife(i,travel)
   actor.visible=shows(i);if(!actor.visible)continue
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
   else if(walk)act=played(walk.gesture)
   else if(path.kind!=='stall'&&path.kind!=='walk'&&path.kind!=='chase'&&path.kind!=='bonk')act=path.kind
   const playful=!open()&&(act!==undefined||path.kind==='bonk')
   const accent=speaking?Math.max(0,Math.sin(Math.PI*Math.min(1,age/2.4))):playful?path.kind==='nap'||path.kind==='listen'?.1:.72:0
   const walking=path.moving&&!open()
   const gaze=pair?(i%2?-.63:.63):page?(speaking||dist<1.87?Math.atan2(p.x-path.x,p.z-path.z):path.yaw):walk||voice||dist>=1.87||meetings.some(g=>g.members.includes(i))?path.yaw+.103*pulse:Math.atan2(p.x-path.x,p.z-path.z)
   const turn=gaze-actor.rotation.y
   actor.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*8))
   actor.rotation.z=.019*pulse+accent*(i===3?.125*Math.sin(time*7):i===1?.098:-.052)
   actor.rotation.x=i===1?.134*accent:i===2?.029*Math.sin(13*time)*accent:0
   actor.position.y=(walk?.y??0)+.009*pulse+(walking?.052*Math.abs(Math.cos(time*8.6)):0)+accent*(i===3?.165:.043)
   portrait.material=accent>.2?smile:face
   perform(bones,h.id,time,walking,accent)
   if(walk?.sit)for(const leg of [bones[1]!,bones[2]!])leg.rotation.x=-1.32
   host.hammer=bonk(host,playful&&path.kind==='bonk',time)
   host.act.play(act,time,host)
   // Nobody grins through a surprise or a nap.
   if(act==='surprised'||act==='listen')portrait.material=face
   else if(act==='nap')portrait.material=smile
   const filming=host.act.gain('film'),selfie=i===3?host.act.gain('selfie'):0
   if(i!==2&&(filming>.02||selfie>.02)){
    host.camera??=stick(bones[i===1?4:3]!,bake)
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
  const side=p.x<(walks[bottaHomes.indexOf(near)]?.x??near.x)?-1:1
  view.x=-side*.804;view.z=.595
  return actions[bottaHomes.indexOf(near)]
 }
 return {spot:bottaSpot,point,view,residents,open,samples:()=>set.visible&&!open()?(actors??[]).flatMap((host,i)=>{const path=bottaLife(i,travel);return strolling(bottaHomes[i]!.id,travel)||path.moving||path.kind==='nap'?[]:[{id:bottaHomes[i]!.id,x:path.x,y:host.actor.position.y,z:path.z,stationary:true}]}):[],paired,wide:()=>ear.open()&&wide,listening:ear.open,tick,band,meet:first.meet,blocked:bottaBlocked}
}
