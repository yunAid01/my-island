import * as T from 'three'
import {box,oval,group,shape,batch} from './toys.ts'
import {joiner,slope} from './house-kit.ts'
import {litGlass} from './window-glow.ts'
import {atelierMesh} from './atelier.ts'
import {retailShelf,priceTag} from './retail-display.ts'
import {fishingStoreSite,shopClear,nearShopClerk} from '../world/fishing-store.ts'
import {span,rise} from '../world/harbor.ts'
import {rods} from '../world/fishing-rods.ts'
import {tackle} from '../world/fishing-kit.js'
import type {IndoorView} from './roommates.ts'
import {furnitureShowroom} from './furniture-showroom.ts'
import {showroomBounds,showroomClear,showroomEntry,showroomTarget} from '../world/furniture-showroom.ts'
import {furnishings} from '../world/furniture.ts'
const teal=0x307b78,cream=0xffedc9,oak=0xa16a43,ink=0x30545a,brass=0xe5b867
const cylinder=new T.CylinderGeometry(1,1,1,14),ring=new T.TorusGeometry(1,.14,7,20)
function sign(parent:T.Group,text:string,w:number,h:number,x:number,y:number,z:number){
 const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d')!
 ctx.fillStyle='#fff5dc';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#427b74';ctx.lineWidth=10;ctx.strokeRect(6,6,500,116)
 ctx.fillStyle='#30545a';ctx.font='bold 54px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,66)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);parent.add(m)
}
function rodSample(parent:T.Group,color:number,x:number,y:number,z:number){
 const g=group(parent,x,y,z)
 shape(g,cylinder,oak,0,.31,0,.04,.62,.04)
 shape(g,new T.CylinderGeometry(.012,.032,1.34,10),color,0,1.13,0)
 for(const h of [.65,1.05,1.47])shape(g,ring,brass,.055,h,0,.062,.062,.062).rotation.y=Math.PI/2
 const reel=atelierMesh('reel');reel.position.y=.38;reel.rotation.x=-Math.PI/2;reel.scale.setScalar(.58);g.add(reel)
 g.rotation.z=-.095
}
function netSample(parent:T.Group,color:number,x:number,y:number,z:number){
 const g=group(parent,x,y,z);g.rotation.x=-Math.PI/2;g.scale.setScalar(.72)
 const handle=atelierMesh('handle'),rim=atelierMesh('rim'),lace=atelierMesh('lace')
 rim.material=rim.material.clone();rim.material.color.setHex(color)
 rim.position.z=lace.position.z=1.58;g.add(handle,rim,lace)
}
export function fishingStoreExterior(home:T.Object3D){
 const root=group(home,fishingStoreSite.x/span,.02/rise,fishingStoreSite.z/span);root.scale.set(1/span,1/rise,1/span);root.rotation.y=Math.PI/2;root.name='fishing-store'
 const g=group(root),k=joiner(63),rope=0xd9c08c,post=0x7d5238
 // Raised on harbour piles, with weatherboards and a deep shingled roof.
 k.stones(0xa9b3b0,0,-.42,0,4.02,.5,2.5,2,.46,0x55605f)
 k.clapboard(0xf3e3c0,.06,2.6,1.94,1.05,10,0xa89570)
 for(const s of [-1,1])for(const z of [-1.04,1.04])k.box(post,s*1.92,1.36,z,.17,2.72,.17)
 k.box(post,0,2.7,0,4.16,.15,2.36)
 k.within(0,0,0,{},()=>k.gable({line:slope(1.5,1.12,6,.35),y:2.74,half:2.26,fill:0xe6d3ab,wall:1.92,trim:cream,colors:[0x33777a,0x2b686c,0x428a8b],tile:'round',step:.33,turn:true}))
 for(const s of [-1,1]){
  for(const e of [-1,1])k.box(post,s*1.27+e*.5,1.43,1.1,.1,1.16,.14)
  k.box(post,s*1.27,2.0,1.11,1.2,.1,.2);k.box(post,s*1.27,.8,1.2,1.24,.09,.3)
  k.box(cream,s*1.27,1.43,1.16,.045,1.08,.04);k.box(cream,s*1.27,1.52,1.16,.92,.045,.04)
  litGlass(box(g,0xa6d7d6,s*1.27,1.42,1.09,.94,1.1,.05),0xffe3a1,.1,.9)
  // Lure cards and floats stand in the window.
  for(let j=0;j<3;j++){k.ball([0xe35c48,0xf0b949,0x4a92b8][j]!,s*1.27+(j-1)*.28,.95,1.17,.075);k.pole(cream,s*1.27+(j-1)*.28,1.06,1.17,.012,.16)}
 }
 k.valance([teal,cream],0,2.6,1.3,4.1,13,.27);k.box(post,0,2.62,1.31,4.16,.07,.07)
 for(const e of [-1,1])k.box(ink,e*.58,1.14,1.09,.14,2.18,.16)
 k.box(ink,0,2.26,1.09,1.3,.14,.18)
 for(let j=0;j<6;j++)k.box(0x3f7f80,(j-2.5)*.172,1.1,1.11,.166,2.1,.08,undefined,.05)
 k.pole(cream,0,1.62,1.16,.31,.03,{rx:Math.PI/2});litGlass(shape(g,cylinder,0x82babb,0,1.62,1.185,.25,.02,.25),0xffe3a1,.1,.9).rotation.x=Math.PI/2
 for(const e of [-1,1])k.box(post,e*1.1,2.98,1.58,.07,.62,.1);
 k.ball(brass,.4,1.02,1.19,.065);k.box(oak,0,.08,1.24,1.44,.15,.34)
 // A carved fish swims over the ridge; the trade shows from the pier.
 k.within(0,4.2,.05,{rz:.06},()=>{
  for(const e of [-1,1])k.pole(post,e*.42,-.32,0,.035,.5)
  const body=new T.SphereGeometry(1,16,9);body.scale(.86,.34,.2);k.put(body,0xe98a52,0,0,0,undefined,0,p=>p.y<-.06?1.25:.92+.1*Math.sin(p.x*16));body.dispose()
  for(const e of [-1,1])k.ball(0xd06b3c,-1.02,e*.17,0,.27,.1,.07,{rz:-e*.75})
  k.ball(0xd06b3c,.05,.36,0,.3,.13,.05,{rz:-.2});k.ball(0xfff6e0,.55,.07,.17,.085,.085,.05);k.ball(0x2c2a35,.57,.07,.215,.04,.045,.02)
 })
 // Nets dry on one end wall; oars, rings and a bait barrel fill the other.
 k.within(1.99,0,0,{ry:Math.PI/2},()=>{for(let j=-3;j<=3;j++){k.box(rope,j*.24,1.5,.03,.022,1.1,.022,{rz:.42});k.box(rope,j*.24,1.5,.05,.022,1.1,.022,{rz:-.42})}for(let j=0;j<5;j++)k.ball(j%2?0xe35c48:0xf5e6c3,-.8+j*.4,.94,.07,.08)})
 for(const e of [0,1])k.within(-2.06,1.25,-.5+e*.3,{rx:.06*(e?1:-1)},()=>{k.pole(oak,0,0,0,.03,2.1);k.box(e?0xe35c48:teal,0,-.86,0,.05,.55,.17)})
 const ring_=new T.TorusGeometry(.27,.075,7,20);k.put(ring_,0xfff3dc,-2.03,1.75,.55,{ry:Math.PI/2},0,p=>Math.floor(Math.atan2(p.y,p.x)/Math.PI*4+8)%2?.62:1.1);ring_.dispose()
 k.barrel(0xa9744a,0x5a666a,1.72,1.42,.52);k.crate(0xc08a55,-1.7,0,1.42,.36,.2)
 for(let j=0;j<5;j++)k.ball(0x9fc3cf,-1.7+(j%3-1)*.09,.37,1.42+(j%2-.5)*.13,.13,.05,.05,{ry:j})
 g.add(k.bake('fishing-store-paint'))
 batch(g);sign(root,'파도 낚시용품점',2.5,.5,0,3.02,1.66)
 return root
}
function interiorScene(){
 const scene=new T.Scene();scene.background=new T.Color(0x4b6268)
 const sun=new T.DirectionalLight(0xffede0,2.55);sun.position.set(3,8,7)
 scene.add(sun,new T.HemisphereLight(0xfff3df,0x93bbae,1.75))
 const root=group(scene)
 box(root,oak,0,-.14,0,9.1,.28,7.5)
 for(let i=0;i<13;i++)box(root,[0xdcb982,0xe5c38d,0xcfae7b][i%3]!,i*.69-4.14,.015,0,.677,.035,7.42)
 box(root,cream,0,1.5,-3.68,9.08,3,.16)
 for(const s of [-1,1]){box(root,cream,s*4.47,1.5,0,.16,3,7.5);box(root,teal,s*4.36,.36,0,.11,.68,7.5)}
 box(root,teal,0,.36,-3.56,8.96,.68,.1)
 box(root,oak,0,.76,-3.49,8.94,.08,.14)
 box(root,oak,0,2.98,-3.48,8.94,.13,.14)
 for(const s of [-1,1]){
  box(root,oak,s*4.38,1.5,-3.47,.13,3,.16)
  box(root,oak,s*4.37,.76,0,.12,.08,7.38)
  box(root,oak,s*4.37,2.98,0,.12,.13,7.38)
  const window=group(root,s*4.345,1.83,-1.18);window.rotation.y=-s*Math.PI/2
  box(window,oak,0,0,0,1.44,1.23,.10)
  box(window,0x93c7d3,0,0,.071,1.26,1.06,.055)
  box(window,cream,0,0,.11,.055,1.06,.04)
  box(window,cream,0,0,.11,1.26,.055,.04)
  box(window,oak,0,-.67,.09,1.5,.11,.2)
 }
 for(let i=0;i<13;i++){
  const x=i*.69-4.14,offset=i%3*.49
  box(root,0xb9986b,x+.12,.039,-1.7+offset,.015,.008,.97)
  box(root,0xd4ad79,x-.16,.039,1.3-offset,.017,.008,.64)
 }
 for(const s of [-1,1]){
  const shelf=retailShelf(root,2.5,[.32,1.03,1.74],.54);shelf.position.set(s*3.76,0,.46);shelf.rotation.y=-s*Math.PI/2
  for(let i=0;i<3;i++)for(let k=0;k<2;k++){
   const item=group(shelf,-.78+i*.78,.37+k*.71,0)
   shape(item,cylinder,[0xc98c50,0xe5b66e,0x77b5b0][i]! ,0,.20,0,.20,.40,.20)
   shape(item,cylinder,cream,0,.42,0,.21,.075,.21)
   box(item,cream,0,.21,.20,.28,.18,.025);box(item,teal,0,.22,.217,.18,.04,.014);priceTag(shelf,item.position.x,.28+k*.71,.34)
  }
  for(let i=0;i<3;i++){
   const reel=atelierMesh('reel');reel.position.set(-.78+i*.78,1.86,.12);reel.scale.setScalar(.9);shelf.add(reel)
   priceTag(shelf,-.78+i*.78,1.69,.34)
  }
 }
 const right=group(root,2.65,0,-2.85);right.rotation.y=0
 box(right,oak,0,.15,0,2.03,.26,.5);box(right,oak,0,1.58,-.19,2.03,.10,.17)
 for(let i=0;i<3;i++)netSample(right,tackle.net[i+1]!.color,-.65+i*.65,.28,.1)
 const left=group(root,-2.65,0,-2.85)
 box(left,oak,0,.14,0,2.03,.26,.44);box(left,oak,0,1.58,-.16,2.03,.12,.19)
 for(let i=0;i<7;i++)rodSample(left,[0xab873e,0x6fb69b,0x5089b6,0xc0a6e2,0x8eb464,0xed9a80,0x7f90c1][i]!, -.84+i*.28,.25,.1)
 const counter=group(root,0,0,-1.95)
 box(counter,teal,0,.57,0,2.91,1.15,.68);box(counter,oak,0,1.17,0,3.05,.14,.83)
 for(let i=-3;i<=3;i++)box(counter,0x45958b,i*.39,.55,.354,.365,.91,.044)
 box(counter,0xe1b367,-.85,1.39,0,.49,.34,.37);box(counter,ink,-.85,1.58,.11,.37,.13,.045)
 for(let i=0;i<3;i++){box(counter,cream,.45+i*.16,1.27,.06,.12,.045,.23);priceTag(counter,.45+i*.16,1.15,.446)}
 const rug=box(root,0xa9c8bd,0,.045,1.8,2.62,.035,1.48)
 for(let i=-4;i<=4;i++)box(root,0xf5e9c8,i*.25,.069,1.8,.048,.012,1.22)
 // Original gull clerk: beak, apron, uniform cap, and articulated wings.
 const clerk=group(scene,0,0,-2.75)
 oval(clerk,0xfaf4df,0,.72,0,.49,.66,.42);oval(clerk,0xfaf4df,0,1.5,0,.52,.52,.47)
 oval(clerk,brass,0,1.34,.47,.27,.16,.25)
 for(const s of [-1,1]){
  oval(clerk,ink,s*.22,1.58,.42,.075,.10,.045)
  oval(clerk,0xf3ba90,s*.35,1.39,.39,.12,.055,.05)
  oval(clerk,teal,s*.46,.81,.01,.15,.38,.17).rotation.z=s*.21
 }
 box(clerk,teal,0,.74,.381,.63,.62,.12);box(clerk,cream,0,.44,.39,.54,.10,.12)
 oval(clerk,teal,0,1.86,0,.56,.13,.49);box(clerk,cream,0,1.82,.42,.45,.12,.24)
 batch(root);batch(clerk)
 sign(sceneGroup(scene),'낚싯대',1.68,.36,-2.65,2.39,-3.51)
 sign(sceneGroup(scene),'모래 · 계산대',2.62,.42,0,2.59,-3.51)
 sign(sceneGroup(scene),'뜰채',1.68,.36,2.65,2.39,-3.51)
 return scene
}
const sceneGroup=(scene:T.Scene)=>group(scene)
export function fishingStore(outsideScene:T.Scene,reset:()=>void,shop:()=>void,openFurniture?:(index?:number)=>void){
 let scene:T.Scene|undefined,actor:T.Group|undefined,fishingScene:T.Scene|undefined,showroom:ReturnType<typeof furnitureShowroom>|undefined
 let kind:'fishing-store'|'furniture-store'='fishing-store'
 const camera=new T.PerspectiveCamera(42,1,.1,65),outside=new T.Vector3();let yaw=0
 const hud=document.getElementById('game')!,useButton=document.getElementById('use')!
 const style=document.createElement('style');style.textContent='#game.fishing-store-open .roomPlay{display:none}@media(max-width:550px){#game.fishing-store-open #fishingStoreHint{top:66px!important;max-width:86vw!important;width:max-content!important}}';document.head.append(style)
 const exitButton=document.createElement('button');exitButton.id='fishingStoreExit';exitButton.textContent='매장 나가기';exitButton.hidden=true;exitButton.style.cssText='position:absolute;top:12px;left:12px;z-index:12;background:#17695f;color:#fff8dd';hud.append(exitButton)
 const hint=document.createElement('output');hint.id='fishingStoreHint';hint.hidden=true;hint.style.cssText='position:absolute;top:14px;left:50%;transform:translateX(-50%);max-width:48vw;text-align:center;background:#fff4d8;color:#30545a;padding:10px;border-radius:15px;font-weight:700;z-index:11;pointer-events:none';hud.append(hint)
 function prompts(){
  if(!actor)return
  if(kind==='furniture-store'&&showroom){
   showroom.refresh()
   const selected=showroomTarget(actor.position.x,actor.position.z,showroom.display())
   showroom.select(selected?.kind==='display'?selected.slot:-1)
   useButton.hidden=!selected
   const label=selected?.kind==='display'?furnishings[selected.index]!.name+' 살펴보기':'철수에게 말 걸기'
   if(useButton.textContent!==label)useButton.textContent=label
   const text=selected?.kind==='display'?furnishings[selected.index]!.price+'마일 · 진열 가구':selected?'철수 · 원하는 가구를 골라 봐!':'나뭇결 가구점 · 진열 가구 가까이 걸어가 봐'
   if(hint.textContent!==text)hint.textContent=text
   return
  }
  const near=nearShopClerk(actor.position.x,actor.position.z)
  useButton.hidden=!near;if(useButton.textContent!=='모래에게 말 걸기')useButton.textContent='모래에게 말 걸기'
  const text=near?'어서 와! 장비가 필요하니?':'파도 낚시용품점 · 계산대로 걸어가 봐';if(hint.textContent!==text)hint.textContent=text
 }
 function enter(root:T.Group,store:'fishing-store'|'furniture-store'='fishing-store'){
  if(actor)return
  if(store==='furniture-store'&&!openFurniture)return
  kind=store
  if(kind==='furniture-store'){showroom??=furnitureShowroom();showroom.refresh();scene=showroom.scene}
  else{fishingScene??=interiorScene();scene=fishingScene}
  reset();actor=root;outside.copy(root.position);yaw=root.rotation.y
  scene.add(root);root.position.set(0,0,kind==='furniture-store'?showroomEntry.z:2.5);root.rotation.y=Math.PI
  hud.classList.add('indoors','fishing-store-open');hud.dataset.retail=kind;exitButton.hidden=hint.hidden=false;camera.userData.aspect=undefined;prompts()
 }
 function exit(){
  if(!actor||document.querySelector('dialog[open]'))return
  outsideScene.add(actor);actor.position.copy(outside);actor.rotation.y=yaw;actor=undefined
  hud.classList.remove('indoors','fishing-store-open');delete hud.dataset.retail;exitButton.hidden=hint.hidden=true;useButton.hidden=true;reset()
 }
 exitButton.onclick=exit
 function use(){
  if(!actor||document.querySelector('dialog[open]'))return
  if(kind==='furniture-store'&&showroom){
   showroom.refresh()
   const target=showroomTarget(actor.position.x,actor.position.z,showroom.display())
   if(target){reset();openFurniture?.(target.kind==='display'?target.index:undefined)}
  }else if(nearShopClerk(actor.position.x,actor.position.z)){reset();shop()}
 }
 function update(x:number,z:number,dt:number){
  if(!actor||document.querySelector('dialog[open]'))return 0
  const p=actor.position,len=Math.max(1,Math.hypot(x,z)),speed=3.5*Math.min(dt,.05)/len
  const bounds=kind==='furniture-store'?showroomBounds:{x:2.85,minZ:-1.05,maxZ:2.85}
  const nx=T.MathUtils.clamp(p.x+x*speed,-bounds.x,bounds.x),nz=T.MathUtils.clamp(p.z+z*speed,bounds.minZ,bounds.maxZ)
  const moved=Math.hypot(nx-p.x,nz-p.z);p.set(nx,0,nz);if(moved>.001)actor.rotation.y=Math.atan2(x,z)
  prompts();return moved
 }
 function draw(renderer:T.WebGLRenderer){
  const canvas=renderer.domElement,aspect=Math.max(.45,canvas.clientWidth/Math.max(1,canvas.clientHeight))
  if(camera.userData.aspect!==aspect){
   camera.userData.aspect=aspect;camera.aspect=aspect
   const furniture=kind==='furniture-store'
   camera.position.set(aspect<.85?1.2:2.1,aspect<.85?(furniture?21.4:19.1):(furniture?12.5:10.7),aspect<.85?(furniture?23.2:21.4):(furniture?14.1:12.1))
   camera.lookAt(0,.65,-.1);camera.updateProjectionMatrix()
  }
  renderer.render(scene!,camera)
 }
 function view():IndoorView{return {key:kind,scene:scene!,camera,actor:actor!,clear:kind==='furniture-store'?showroomClear:shopClear,focus:!!document.querySelector('dialog[open]')}}
 return {enter,exit,use,update,draw,view,inside:()=>!!actor}
}
