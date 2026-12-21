import * as T from 'three'
import {group,box,oval} from './toys.ts'
import {ground} from '../world/journey.ts'

const ink=0x211c22,cream=0xfff9e9,red=0xed544a,honey=0xffb630,wood=0x995631
const cast=[
 {name:'chicken',skin:0xffe4bf,shirt:0x596165,hair:0x37343a,w:.60,h:.55,tilt:.12},
 {name:'toast',skin:0xffe7cd,shirt:0xffdc86,hair:0x191520,w:.565,h:.61,tilt:-.06},
 {name:'spoon',skin:0xffd4a1,shirt:0xff8624,hair:0x25232b,w:.626,h:.58,tilt:-.13},
 {name:'peace',skin:0xffe3c5,shirt:0x4999df,hair:0xff90e1,w:.574,h:.54,tilt:.08}
] as const

// Paint eyes, brows and mouths in one atlas. Each cheek has its own
// profile and projects onto its own quarter, with no mirrored face behind.
function portraits(){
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
   line('M-120 -15L-65 -5M49 1L83 -19M57 -43L96 -75',13)
   line('M-109 74L-88 51L-82 59L-62 42L-56 51L-37 37L-29 46L-8 34L2 41L22 30L32 40L43 32L60 45L68 38L94 58',13)
   line('M-77 85Q-67 67 2 63Q55 52 68 64C96 114 -103 158 -77 85Z',8,'#fffdfa')
   line('M-41 90Q-10 103 30 78M-18 82L-13 103M2 79L11 97',5)
  }else if(i===1){
   line('M-108 -65L-57 -43M40 -56L89 -49M-95 4L-54 -14M51 -11L85 0',11)
   line('M-116 -45C-173 45 -44 79 -23 5Q-19 -15 -35 -35M-23 -13Q-7 -21 19 -13M35 -43C-21 45 112 66 128 0Q134 -26 109 -45',9)
   line('M-4 -5Q-38 61 6 40L19 49M-44 105Q12 124 68 72',8)
   for(let j=0;j<7;j++)line('M'+(-53+j*14)+' '+(74-j*2)+'l5 11',6)
  }else if(i===2){
   line('M-123 -64L-105 -78L-97 -62L-84 -72L-70 -57L-54 -65L-42 -52M32 -60L46 -45L52 -59L68 -44L76 -58L99 -45L108 -52L117 -46',14)
   line('M-125 -31C-173 57 -49 79 -24 14Q-19 -20 -47 -36M-19 0Q2 -23 21 0M42 -33C-21 36 106 88 127 11Q136 -16 112 -30',8)
   line('M-103 -11L-64 -1M51 -1L95 -11',10)
   line('M-79 -7L-73 1M65 -2L69 2',18)
   line('M-2 0Q-41 47 2 43L16 47M-62 92Q-45 61 -13 91Q8 68 37 91M53 65Q19 98 50 125M-57 115Q-2 146 37 109',8)
  }else{
   line('M-122 -67L-68 -46M66 -42L99 -74',13)
   line('M-145 -44L-23 -35L-25 41L-135 39ZM-21 -19H17M18 -37L142 -48L140 39L23 41Z',9)
   line('M-97 -18L-69 7M63 4L94 -20',13)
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

// Static set dressing uses just two shared geometries, even for the small
// colour accents on the food. Keep the four individual portrait surfaces.
function bake(set:T.Group,details:T.Group){
 const groups=new Map<T.BufferGeometry,T.Mesh[]>()
 details.updateMatrixWorld()
 details.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  if(!groups.has(m.geometry))groups.set(m.geometry,[])
  groups.get(m.geometry)!.push(m)
 })
 const finish=new T.MeshStandardMaterial({roughness:.79})
 for(const [geo,parts] of groups){
  const mesh=new T.InstancedMesh(geo,finish,parts.length)
  parts.forEach((m,i)=>{
   mesh.setMatrixAt(i,m.matrixWorld)
   mesh.setColorAt(i,(m.material as T.MeshStandardMaterial).color)
  })
  mesh.castShadow=mesh.receiveShadow=true
  set.add(mesh)
 }
}

function cook(set:T.Group,props:T.Group,i:number,face:T.Material){
 const {w,h,skin,shirt,hair,name,tilt}=cast[i]!
 const x=1.36*(i-1.5),z=.081*x*x-.21
 const person=group(props,x,0,z)
 person.rotation.y=-.115*x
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
  box(person,ink,.13*s,.267,0,.21,.41,.243)
  oval(person,ink,.136*s,.094,.071,.129,.094,.188)
  oval(person,shirt,.306*s,.773,.086,.122,.204,.152).rotation.z=s*.44
  const high=i===2&&s===-1||i===0&&s===1
  const hand=new T.Vector3(s*(i===3?.458:.355),i===3?1.29:high?.978:.806,i===3?.57:.421)
  const elbow=new T.Vector3(s*(i===3?.46:.356),.781,.192)
  const reach=hand.clone().sub(elbow)
  const mid=elbow.lerp(hand,.5)
  const arm=oval(person,skin,mid.x,mid.y,mid.z,.092,reach.length()/2+.059,.096)
  arm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),reach.normalize())
  oval(person,skin,hand.x,hand.y,hand.z,.104,.102,.094)
  if(i===3)for(const k of [-1,1]){
   oval(person,skin,hand.x+k*.064,1.418,.579,.039,.103,.047).rotation.z=-k*.36
  }
 }
 oval(person,shirt,0,.697,0,.347,.427,.242)
 if(i===0){
  const wing=group(person,.411,1.06,.484)
  wing.rotation.z=-.48
  box(wing,cream,0,.028,0,.08,.29,.09)
  oval(wing,0xb9681f,0,.212,0,.19,.238,.147)
  for(let a=0;a<10;a++)oval(wing,a%3?honey:0xcd7822,.135*Math.sin(a*2.4),.084+a*.028,.114,.052)
 }
 if(i===2){
  box(person,0x7b8299,-.355,1.104,.486,.046,.391,.042)
  oval(person,0xccccdf,-.355,1.322,.497,.096,.12,.038)
  oval(person,cream,-.331,1.366,.524,.047,.05,.015)
 }
}

function lunch(set:T.Group){
 const props=new T.Group(),faces=portraits()
 cast.forEach((_,i)=>cook(set,props,i,faces))
 for(const x of [-2.25,2.25])for(const z of [.36,.97])box(props,wood,x,.33,z,.133,.66,.138)
 box(props,wood,0,.667,.67,5.34,.121,.99)
 box(props,honey,0,.741,.67,5.39,.042,1.01)
 for(let j=-11;j<=11;j++){
  const c=j%2?cream:honey
  box(props,c,j*.23,.618,1.18,.23,.28,.035)
  oval(props,c,j*.23,.477,1.18,.115,.068,.018)
 }
 for(const x of [-1.52,-.244,1.52]){
  oval(props,cream,x,.793,.797,.578,.055,.279)
  for(const d of [-1,0,1]){
   const a=x+.31*d
   if(x< -1){
    box(props,0xb66a33,a,.949,.8,.26,.24,.24).rotation.z=.12*d
    box(props,cream,a,1.04,.8,.265,.062,.246).rotation.z=.12*d
   }else if(x>0){
    oval(props,cream,a,.898,.811,.134,.103,.16)
    oval(props,red,a,1.003,.814,.149,.069,.216)
    box(props,0xffab89,a,1.051,.813,.042,.026,.262).rotation.y=.21
   }else{
    oval(props,red,a,.972,.803,.149,.149,.144)
    oval(props,0x42965f,a,1.113,.8,.09,.029,.084)
   }
  }
 }
 // A little tripod set to one side keeps the table and the visitors in view.
 const tripod=group(props,-2.39,0,1.54)
 tripod.rotation.y=-1.07
 for(let j=0;j<3;j++){
  const leg=group(tripod);leg.rotation.y=j*2*Math.PI/3
  box(leg,ink,.137,.552,0,.047,1.137,.047).rotation.z=.244
 }
 box(tripod,ink,0,1.173,0,.459,.303,.214)
 box(tripod,0x85b0bb,0,1.173,.112,.354,.202,.021)
 oval(tripod,red,.139,1.259,.13,.038)
 oval(tripod,ink,0,1.173,-.181,.128,.128,.136)
 bake(set,props)
}

function visitCard(){
 const panel=document.createElement('dialog')
 panel.id='bottaVisit'
 panel.setAttribute('aria-labelledby','bottaTitle')
 panel.innerHTML=`<style>
 body:has(#bottaVisit[open]) #game>:not(canvas){visibility:hidden}
 #bottaVisit{margin:auto auto max(4dvh,env(safe-area-inset-bottom));width:min(424px,94vw);color:#493025;border:3px solid #fffcf1;border-radius:24px;padding:14px 18px;background:#fff3c8;box-shadow:0 6px #e8b968}
 #bottaVisit::backdrop{background:linear-gradient(transparent 54%,#17353066)}
 #bottaVisit .clapper{display:flex;align-items:center;gap:12px}
 #bottaVisit h2{margin:0 auto 0 0;font-size:18px}
 #bottaVisit p{margin:8px 0 12px;word-break:keep-all;line-height:1.5;font-size:15px}
 #bottaVisit button{box-shadow:none;padding:9px 14px;font-size:14px;background:#fffefa;color:#59342a}
 #bottaVisit .picks{display:flex;gap:7px}
 #bottaVisit .picks button{flex:1;background:#216958;color:white}
 #bottaVisit .picks button[aria-pressed=true]{background:#ad392a}
 @media(max-height:475px){#bottaVisit{padding:6px 12px}#bottaVisit p{margin:4px 0}}
 </style><div class="clapper"><h2 id="bottaTitle">유튜버 보따 · 꾸익 섬 먹방</h2><button>닫기</button></div>
 <p aria-live="polite"></p><div class="picks"></div>`
 document.body.append(panel)
 const line=panel.querySelector('p')!,choices=panel.querySelector('.picks')!
 panel.querySelector('button')!.onclick=()=>panel.close()
 for(const [crop,answer] of [
  ['당근','당근 튀김을 하나씩 들고… 자, 다 같이 바삭!'],
  ['토마토','토마토 샌드위치 완성! 어라, 벌써 한 조각이 사라졌어.'],
  ['호박','호박 수프에 빵을 퐁당! 잠깐, 숟가락이 세 개뿐인데?']
 ] as const){
  const pick=document.createElement('button')
  pick.textContent=crop
  pick.onclick=()=>{
   line.textContent=answer
   for(const b of choices.children)b.setAttribute('aria-pressed',String(b===pick))
  }
  choices.append(pick)
 }
 function show(){
  line.textContent='오늘은 텃밭 옆에서 먹방 촬영 중! 다음 메뉴에 쓸 채소를 골라 줄래?'
  for(const b of choices.children)b.setAttribute('aria-pressed','false')
  panel.showModal()
 }
 return {show,open:()=>panel.open,close:()=>panel.close()}
}

export function botta(scene:T.Scene){
 const x=-7.6,z=12.8,spot={x,z:z+3},set=group(scene,x,ground('home',0,x,z)!,z)
 set.name='botta';set.visible=false
 let card:ReturnType<typeof visitCard>|undefined
 const open=()=>card?.open()??false
 function meet(){
  if(!set.visible||open())return
  card??=visitCard()
  card.show()
 }
 const greet={label:'유튜버 보따 · 인사하기',run:meet}
 function tick(p:T.Vector3,visible:boolean){
  const d=Math.hypot(p.x-x,p.z-z)
  set.visible=visible&&d<26
  if(!set.visible){if(open())card!.close();return}
  if(!set.children.length)lunch(set)
  if(Math.abs(p.x-x)<3.42&&p.z>z&&p.z<z+4&&!open())return greet
 }
 const blocked=(u:number,v:number)=>Math.abs(u-x)<3.06&&v>z-1.13&&v<z+1.73
 return {spot,point:set.position,open,tick,meet,blocked}
}
