import {transportEnabled,isLocalWater,variantOffer,selectVariant,selectedWater,transportBaseName} from '../world/local-transport.ts'
import * as T from 'three'
import {watercraft,craftOrder,ownsWatercraft,canBuyWatercraft,buyWatercraft,equipWatercraft,equippedWatercraft,waterBounds,watercraftSwell,watercraftStart,steerWatercraft,type Watercraft,type WatercraftKit} from '../world/watercraft.js'
import {watercraftSite} from '../world/watercraft-site.ts'
import {waterparkCabin,waterparkDeck} from '../world/waterpark.ts'
import {span,rise} from '../world/harbor.ts'
import {group,box,oval,shape,batch} from './toys.ts'
import {personalVessel} from './personal-vessels.ts'
import {personalBoats,type PersonalCraft} from '../world/personal-fleet.ts'
import {boatAppearanceSelections} from '../world/boat-appearance.ts'
import {boatPhoto,developBoatPhotos} from './watercraft-photo.ts'
import {friend} from './friends.ts'
import {applyAvatar} from './player-avatar.ts'
import {dressPlayer} from './player-clothes.ts'
import {guestStyle} from './guest-style.ts'

type Wallet={miles:number,watercraft?:WatercraftKit}
type Host={
 state:()=>Wallet,save:()=>boolean,saveVariant?:()=>boolean,locked:()=>boolean,reset:()=>void,notice:(text:string)=>void,
 canLaunch:()=>boolean,role:()=>number,avatar:()=>string|undefined,wearing:()=>number,hat:()=>number|undefined,leave?:()=>void
}
const desc={raft:'노를 저어 천천히 바다를 한 바퀴',banana:'견인선에 이어진 통통 튀는 물놀이 보트',motorboat:'빠른 가속과 기민한 조종',yacht:'넓은 선실과 갑판, 가장 빠른 바다 산책'}
const miles=(n:number)=>n.toLocaleString('ko-KR')+'마일'
const cylinder=new T.CylinderGeometry(1,1,1,12)

// A small, original boat-club sign mounted on the actual cabin front.
// No new obstruction or shore walk tile is introduced.
export function watercraftSign(home:T.Object3D){
 const root=group(home,watercraftSite.x/span,(waterparkDeck.y+.9)/rise,(waterparkCabin.back-.08)/span)
 root.scale.set(1/span,1/rise,1/span);root.rotation.y=Math.PI
 root.name='watercraft-club'
 box(root,0xe7c993,0,1.22,0,1.25,.72,.16)
 box(root,0x207c83,0,1.22,.095,1.13,.60,.03)
 box(root,0xfff5d8,0,1.07,.117,.72,.09,.027)
 box(root,0xffdb70,-.06,1.27,.12,.055,.34,.027)
 const sail=shape(root,new T.ConeGeometry(.17,.29,3),0xfff7df,.11,1.29,.13,1,1,.15)
 sail.rotation.z=-.35
 batch(root);return root
}

function seaStage(){
 const scene=new T.Scene();scene.background=new T.Color(0xaddfe5);scene.fog=new T.Fog(0xaddfe5,34,88)
 scene.add(new T.HemisphereLight(0xfffaf0,0x75afc0,2.2))
 const sun=new T.DirectionalLight(0xfff1d8,2.1);sun.position.set(-8,14,8);scene.add(sun)
 const sea=new T.Mesh(new T.PlaneGeometry(180,180,70,70).rotateX(-Math.PI/2),new T.ShaderMaterial({
  fog:true,uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{time:{value:0}}]),
  vertexShader:`
   #include <fog_pars_vertex>
   uniform float time;varying vec2 p;
   void main(){p=position.xz;vec3 v=position;
    v.y+=.11*sin(.21*p.x+.16*p.y-time*1.4)+.055*sin(-.3*p.x+.28*p.y-time*1.9);
    vec4 mvPosition=modelViewMatrix*vec4(v,1.);gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,
  fragmentShader:`
   #include <fog_pars_fragment>
   uniform float time;varying vec2 p;
   void main(){
    float chop=sin(.7*p.x+.46*p.y-time*1.8)+.38*sin(-.64*p.x+.8*p.y+time*1.2);
    float fleck=.5+.5*sin(p.x*2.31-p.y*.93+sin(p.y*2.1+time*.43));
    float glint=pow(max(0.,sin(p.x*4.1+p.y*3.1+1.6*chop-time*2.4)),20.)*pow(fleck,3.);
    vec3 c=mix(vec3(.19,.68,.72),vec3(.08,.39,.56),smoothstep(-14.,23.,p.y));
    c+=.026*chop+glint*vec3(.15,.21,.22);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    #include <fog_fragment>
   }`
 }))
 sea.name='watercraft-sea';scene.add(sea)
 const shores=group(scene,0,-.32,-41)
 // Baked, distant coastal sandbank with a stepped stone beacon; the
 // recreational water bounds remain in front of the land.
 oval(shores,0xd8c392,0,0,0,24,.8,10)
 oval(shores,0x82bb83,0,.58,-1,21,1.2,8)
 shape(shores,cylinder,0xb0a185,-10,.4,1,2.1,1.0,2.1)
 shape(shores,cylinder,0xfff5d8,-10,2.55,1,1.25,3.7,1.25)
 shape(shores,cylinder,0xbd685c,-10,3.5,1,1.29,.56,1.29)
 shape(shores,cylinder,0x344e60,-10,4.7,1,1.4,.25,1.4)
 shape(shores,cylinder,0xf2c75f,-10,5.1,1,.72,.57,.72)
 shape(shores,new T.ConeGeometry(1.22,.77,12),0x397f89,-10,5.82,1)
 for(let i=0;i<8;i++){
  const x=-14+i*4.0,z=-1+Math.sin(i*4)*1.25
  shape(shores,cylinder,0x997045,x,1.36,z,.18,1.4,.18)
  for(const u of [-1,0,1])oval(shores,0x55976b,x+u*.52,2.15+.13*Math.cos(i*3),z,.7,.62,.75)
 }
 batch(shores)
 const buoys=group(scene)
 const add=(x:number,z:number,index:number)=>{
  const g=group(buoys,x,.02,z)
  oval(g,index%2?0xf4b54b:0xed735d,0,.06,0,.29,.24,.29)
  shape(g,cylinder,0xfff4dc,0,.28,0,.09,.34,.09)
  oval(g,0x305961,0,.46,0,.095)
 }
 let count=0
 for(let z=-waterBounds.z;z<=waterBounds.z;z+=5.5)for(const s of [-1,1])add(s*waterBounds.x,z,count++)
 for(let x=-waterBounds.x+5;x<waterBounds.x;x+=5)for(const s of [-1,1])add(x,s*waterBounds.z,count++)
 batch(buoys)
 // Short tapered foam strips open into a V behind the stern. Broken
 // segments drift and fade instead of drawing full circles on the sea.
 const wakePoints:number[]=[]
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const a=.13+i*.29,b=a+.21,xa=side*(.13+a*.72),xb=side*(.13+b*.72)
  wakePoints.push(xa-.046,0,-a,xa+.046,0,-a,xb,0,-b)
 }
 const wakeGeometry=new T.BufferGeometry();wakeGeometry.setAttribute('position',new T.Float32BufferAttribute(wakePoints,3))
 const wakes=Array.from({length:13},()=>{
  const m=new T.Mesh(wakeGeometry,new T.MeshBasicMaterial({color:0xdffff5,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
  m.visible=false;scene.add(m);return {mesh:m,born:-10}
 })
 return {scene,sea,wakes}
}
export function watercraftRide(host:Host){
 const game=document.getElementById('game')!
 const panel=document.createElement('dialog')
 panel.id='watercraftShop';panel.setAttribute('aria-label','파도 보트 클럽')
 panel.innerHTML=`<style>
 #watercraftShop{width:min(720px,94vw);max-height:92dvh;overflow:auto;padding:22px 26px 24px}
 #watercraftShop .top{display:flex;align-items:center;gap:12px;margin-bottom:4px}
 #watercraftShop h2{font-size:23px;margin:0;flex:1}
 #watercraftShop output{font-size:15px;font-weight:800;background:#ffd66b;padding:8px 15px;border-radius:14px}
 #watercraftShop .watercraft-list{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:14px 0}
 #watercraftShop section{position:relative;display:flex;flex-direction:column;background:#fffdf4;border-radius:20px;padding:10px;box-shadow:0 3px 0 #e8d9b4}
 #watercraftShop section.selected{box-shadow:0 0 0 4px #ffd66b,0 7px 0 #e0b23f}
 #watercraftShop figure{margin:0;aspect-ratio:5/4;border-radius:14px;overflow:hidden;background:linear-gradient(#cdeff0 54%,#5fbfc4 54%,#3fa7b1)}
 #watercraftShop img{display:block;width:100%;height:100%;object-fit:contain}
 #watercraftShop section.later img{filter:saturate(.75);opacity:.88}
 #watercraftShop strong{margin:9px 4px 2px;font-size:16px}
 #watercraftShop small{flex:1;margin:0 4px 9px;line-height:1.45;font-size:12.5px;color:#7d6751;word-break:keep-all}
 #watercraftShop .pace{display:flex;gap:3px;margin:0 4px 8px}#watercraftShop .pace i{flex:1;height:7px;border-radius:4px;background:#eee2c4}#watercraftShop .pace i.on{background:#35a08f}
 #watercraftShop button{min-height:44px;font-size:14px;font-weight:800;padding:9px 12px;background:#1f7d69;color:#fffbe8;border-radius:14px;box-shadow:0 3px 0 #2a1d162e;transition:transform .16s cubic-bezier(.34,1.56,.64,1)}
 #watercraftShop button:active{transform:translateY(2px) scale(.98)}
 #watercraftShop button:disabled{background:#eee4cb;color:#8a7763;box-shadow:none}
 #watercraftShop [data-close]{background:#f3ead0;color:#5f4636}
 #watercraftShop [data-launch]{display:block;width:min(340px,100%);margin:4px auto 0;font-size:17px;min-height:50px}
 #watercraftShop p{font-size:14px;line-height:1.55;margin:0;color:#7d6751}
 #game.watercraft-open.indoors .roomPlay{display:none}
 #game.watercraft-open #use,#game.watercraft-open #crew,#game.watercraft-open #pocketMap{display:none}
 #watercraftHud{position:absolute;left:50%;transform:translateX(-50%);top:max(12px,env(safe-area-inset-top));width:min(430px,92vw);z-index:15;pointer-events:none}
 #watercraftHud .water-banner{background:#fffaea;color:#5f4636;padding:10px 12px 10px 18px;border-radius:20px;display:flex;justify-content:space-between;align-items:center;gap:8px;box-shadow:0 4px 0 #d8c096,0 10px 20px #28445533}
 #watercraftHud b{font-size:15px}#watercraftHud small{display:block;font-size:12px}
 #watercraftHud button{pointer-events:auto;padding:8px 14px;background:#1f7d69;color:#fffbe8;border-radius:13px;box-shadow:0 3px 0 #2a1d162e;min-height:42px;font-size:13px;white-space:nowrap}
 #watercraftHud[hidden]{display:none}
 @media(max-width:620px){#watercraftShop{padding:16px 14px 18px}#watercraftShop h2{font-size:19px}#watercraftShop output{font-size:13px;padding:7px 11px}#watercraftShop .watercraft-list{grid-template-columns:1fr 1fr;gap:9px}#watercraftShop section{padding:7px}#watercraftShop small{font-size:12px}#watercraftShop strong{font-size:15px}}
 </style><div class="top"><h2>꾸익 선박 구매점</h2><output></output><button data-close>닫기</button></div><p>뗏목부터 차례로 키워 가요. 장만한 배는 항구에 매여 있고 언제든 다시 타요.</p><button data-art>3D 선박 디자인 10종</button><div class="watercraft-list"></div><button data-launch>바다 산책 시작</button>`
 document.body.append(panel)
 const list=panel.querySelector<HTMLElement>('.watercraft-list')!,wallet=panel.querySelector('output')!,launch=panel.querySelector<HTMLButtonElement>('[data-launch]')!
 const hud=document.createElement('div');hud.id='watercraftHud';hud.hidden=true
 hud.innerHTML='<div class="water-banner"><div><b></b><small>방향키 또는 조이스틱 · 부표 안에서만 이동</small></div><button>내리기 · 항구</button></div>'
 game.append(hud)
 const label=hud.querySelector('b')!,leave=hud.querySelector('button')!
 let stage:ReturnType<typeof seaStage>|undefined,camera=new T.PerspectiveCamera(42,1,.15,150),active=false
 const appearances=boatAppearanceSelections(),models=new Map<PersonalCraft,ReturnType<typeof personalVessel>>(),riders=new Map<number,ReturnType<typeof friend>>()
 let rider:ReturnType<typeof friend>|undefined,model:ReturnType<typeof personalVessel>|undefined,id:Watercraft='raft',appearance:PersonalCraft='raft',motion=watercraftStart(),wakeIndex=0,lastWake=-10,bank=0
 const identity=new T.Quaternion()
 function transact(action:()=>boolean){
  const home=host.state(),before=home.watercraft?structuredClone(home.watercraft):undefined,amount=home.miles
  if(host.locked()||!action())return
  if(!host.save()){
   home.miles=amount
   if(before)home.watercraft=before
   else delete home.watercraft
   host.notice('저장 상태를 확인한 뒤 다시 시도해 줘.');return
  }
  refresh()
 }
 function appearanceFor(state:Wallet){return transportEnabled(state)?selectedWater(state,host.role()):appearances.get(state,host.role())}
 function refresh(){
  const state=host.state(),equipped=equippedWatercraft(state)
  wallet.textContent=miles(state.miles)
  list.replaceChildren()
  for(const kind of craftOrder){
   const spec=watercraft[kind],owned=ownsWatercraft(state,kind),allowed=canBuyWatercraft(state,kind)
   const row=document.createElement('section');row.classList.toggle('selected',kind===equipped);row.classList.toggle('later',!owned&&!allowed)
   row.innerHTML='<figure><img alt="" data-photo="'+kind+'"></figure><strong>'+spec.name+'</strong><small>'+desc[kind]+'</small><div class="pace" role="img" aria-label="최고 속도 초속 '+spec.speed+'미터">'+[2,5,8,11,12.5].map(n=>'<i'+(spec.speed>n?' class="on"':'')+'></i>').join('')+'</div>'
   const print=boatPhoto(kind);if(print)row.querySelector('img')!.src=print
   const b=document.createElement('button')
   b.dataset.craft=kind
   b.textContent=kind===equipped?'선택 중':owned?'선택':allowed?miles(spec.price)+' 구매':miles(spec.price)
   b.disabled=host.locked()||kind===equipped||(!owned&&!allowed)
   if(!owned&&!allowed)b.title='앞 단계 보트를 먼저 구입하거나 마일리지를 모아 주세요.'
   b.onclick=()=>transact(()=>owned?equipWatercraft(state,kind):buyWatercraft(state,kind))
   row.append(b);list.append(row)
  }
  const modelId=appearanceFor(state)
  launch.textContent=personalBoats[modelId].name+' 타기'
  launch.disabled=!host.canLaunch()
 }
 function show(){
  if(active||panel.open||!host.canLaunch())return
  host.reset();refresh();panel.showModal()
  developBoatPhotos((kind,url)=>panel.querySelector<HTMLImageElement>('[data-photo='+kind+']')?.setAttribute('src',url))
 }
 function close(){if(panel.open)panel.close();host.reset()}
 panel.querySelector<HTMLButtonElement>('[data-close]')!.onclick=close
 panel.querySelector<HTMLButtonElement>('[data-art]')!.onclick=()=>{void import('./boat-art-showcase.ts').then(m=>{
  if(!panel.open)return
  const state=host.state(),role=host.role(),local=transportEnabled(state),offer=(id:string)=>isLocalWater(id)?variantOffer(state,role,id):undefined
  m.boatArtShowcase(id=>local?!!offer(id)?.allowed&&!host.locked():appearances.allowed(state,role,id),id=>{
   if(local){if(isLocalWater(id)&&!host.locked()&&selectVariant(state,role,id,()=>host.saveVariant?.()===true)){host.notice('내 선박에 저장했어요.');refresh()}else host.notice('구매 조건 또는 저장 상태를 확인해 줘.')}
   else if(appearances.choose(state,role,id)){host.notice('보유 선박의 외형을 바꿨어요. 이번 접속에만 적용됩니다.');refresh()}
  },local?id=>{const v=offer(id);return !v?'전시 전용':!v.eligible?'기본 선박 먼저 구매':v.owned?'내 배로 선택':v.price.toLocaleString('ko-KR')+'마일 구매·선택'}:undefined,
  local?id=>{const v=offer(id);return v?'개인 소유 · '+transportBaseName(v.id)+' 등급의 기존 속도와 안전 거리 유지':'전시용 또는 기존 기본 선박. 구매점 기본 목록에서 선택하세요.'}:undefined)
 })}
 panel.addEventListener('cancel',host.reset)
 panel.addEventListener('keydown',e=>e.stopPropagation())
 panel.addEventListener('close',host.reset)
 function begin(){
  if(active||!host.canLaunch())return
  close();host.leave?.();stage??=seaStage()
  id=equippedWatercraft(host.state());appearance=appearanceFor(host.state());model=models.get(appearance)
  if(!model){model=personalVessel(appearance);models.set(appearance,model);stage.scene.add(model.root)}
  for(const item of models.values())item.root.visible=item===model
  const role=host.role()
  rider=riders.get(role)
  if(!rider){rider=friend(stage.scene,role%2===1);if(role===2||role===3)guestStyle(rider.root,role);riders.set(role,rider)}
  for(const actor of riders.values())actor.root.visible=actor===rider
  applyAvatar(rider.root,host.avatar());dressPlayer(rider.root,host.wearing(),host.hat())
  model.root.add(rider.root);rider.root.position.copy(model.seat);rider.root.rotation.set(0,0,0)
  motion=watercraftStart();bank=0;lastWake=-10;wakeIndex=0
  stage.wakes.forEach(w=>{w.born=-10;w.mesh.visible=false})
  model.root.position.set(motion.x,watercraftSwell(motion.x,motion.z,0),motion.z);model.root.rotation.set(0,0,0)
  camera.position.set(motion.x+7,10,motion.z+13);camera.lookAt(motion.x,0,motion.z)
  game.classList.add('indoors','watercraft-open');hud.hidden=false;label.textContent=personalBoats[appearance].name;active=true
  host.reset()
 }
 launch.onclick=begin
 function exit(){
  if(!active)return
  active=false;hud.hidden=true;game.classList.remove('indoors','watercraft-open')
  if(model)model.root.visible=false
  if(rider)rider.root.visible=false
  host.reset()
 }
 leave.onclick=exit
 function frame(renderer:T.WebGLRenderer,x:number,z:number,dt:number,t:number){
  if(!active||!stage||!model||!rider)return false
  const last=motion.yaw;motion=steerWatercraft(motion,id,x,z,dt)
  const turn=Math.atan2(Math.sin(motion.yaw-last),Math.cos(motion.yaw-last))
  bank=T.MathUtils.damp(bank,T.MathUtils.clamp(-turn*2.1,-.18,.18),5,dt)
  const {x:px,z:pz,yaw,speed}=motion
  model.root.position.set(px,watercraftSwell(px,pz,t),pz)
  model.root.rotation.set(.038*Math.sin(t*2.2),yaw,bank+.025*Math.cos(t*2.7))
  rider.ridePose(t,identity)
  stage.sea.material.uniforms.time!.value=t
  if(speed>.5&&t-lastWake>.14){
   lastWake=t;const w=stage.wakes[wakeIndex++%stage.wakes.length]!,back=id==='banana'?3.8:id==='yacht'?3:1.9
   w.born=t;w.mesh.position.set(px-Math.sin(yaw)*back,.0,pz-Math.cos(yaw)*back);w.mesh.rotation.y=yaw;w.mesh.visible=true
  }
  for(const w of stage.wakes){
   const age=t-w.born
   w.mesh.visible=age>=0&&age<1.8
   if(w.mesh.visible){w.mesh.position.y=watercraftSwell(w.mesh.position.x,w.mesh.position.z,t)+.055;w.mesh.scale.setScalar(.7+age*.83);w.mesh.material.opacity=.55*(1-age/1.8)}
  }
  const aspect=Math.max(.35,renderer.domElement.clientWidth/Math.max(1,renderer.domElement.clientHeight))
  const tall=id==='yacht'?1.24:1,dist=(aspect<.85?1.25:1)*tall
  camera.aspect=aspect
  camera.position.x=T.MathUtils.damp(camera.position.x,px+7*dist,8,dt)
  camera.position.y=T.MathUtils.damp(camera.position.y,10*dist,8,dt)
  camera.position.z=T.MathUtils.damp(camera.position.z,pz+13*dist,8,dt)
  camera.lookAt(px,id==='yacht'?1.7:0,pz);camera.updateProjectionMatrix()
  label.textContent=personalBoats[appearance].name+' · '+speed.toFixed(1)+' m/s'
  renderer.render(stage.scene,camera)
  return true
 }
 return {show,exit,frame,inside:()=>active,open:()=>panel.open}
}
