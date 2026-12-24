import * as T from 'three'
import {batch,box,group,shape} from './toys.ts'
import {span,rise} from '../world/harbor.ts'
import {station,canBoardCity,cityBuildings,cityEntry,cityClear,cityStep,trafficAt,railAt} from '../world/city.ts'
import {stationWorksite} from './station-worksite.ts'
import {guestStyle} from './guest-style.ts'
import {friend} from './friends.ts'
import {applyAvatar} from './player-avatar.ts'
import {dressPlayer} from './player-clothes.ts'
import type {Pose} from '../world/pair.ts'

const cream=0xffeed6,wood=0xa76a48,roof=0xb85b43,teal=0x367f82,ink=0x35495c,trim=0xe9f1f2
function sign(parent:T.Object3D,text:string,x:number,y:number,z:number,w=3){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128
 const ctx=canvas.getContext('2d')!;ctx.fillStyle='#fff4d7';ctx.fillRect(0,0,512,128)
 ctx.fillStyle='#334b55';ctx.font='bold 62px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,65,480)
 const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),side:T.DoubleSide})
 const mesh=new T.Mesh(new T.PlaneGeometry(w,w/4),material)
 mesh.position.set(x,y,z);parent.add(mesh)
}
function track(p:T.Object3D,z:number,length:number){
 for(let x=-length/2+.5;x<length/2;x+=.85)box(p,0x80625a,x,.09,z,.25,.12,1.7)
 for(const d of [-.65,.65])box(p,0xa1aeb8,0,.145,z+d,length,.13,.085)
}
function train(p:T.Object3D,x:number,z:number,color:number,modern:boolean){
 const root=group(p,x,.32,z),g=group(root)
 const wheelModel=new T.CylinderGeometry(.29,.29,.15,12)
 for(let car=0;car<(modern?3:2);car++){
  const u=-car*4.6
  box(g,color,u,.91,0,4.25,1.65,1.55)
  box(g,cream,u,1.7,0,4.1,.24,1.62)
  for(const side of [-1,1]){
   for(let k=-1;k<=1;k++)box(g,0x456475,u+k*1.05,1.17,side*.78,.74,.6,.05)
   box(g,0xffda9d,u,.49,side*.788,4.1,.12,.04)
   for(const wheel of [-1.32,1.32])shape(g,wheelModel,ink,u+wheel,.14,side*.64).rotation.x=Math.PI/2
  }
  box(g,0x4a6676,u+2.17,1.16,0,.09,.69,1.13)
  for(const s of [-1,1])box(g,0xffe4a7,u+2.22,.59,s*.48,.10,.21,.24)
 }
 batch(g);return root
}
export function countryStation(home:T.Scene){
 const site=group(home,station.x/span,0,station.z/span)
 site.scale.set(1/span,1/rise,1/span)
 site.name='country-train-terminal'
 if(!canBoardCity()){
  stationWorksite(site)
  sign(site,'꾸익역 · 공사 중',0,1.65,2.87,3.2)
  sign(site,'열차 운행 중단',0,2.42,.65,2.7)
  return site
 }
 const g=group(site)
 box(g,0xdac6a7,0,.04,0,8.5,.12,7.2)
 box(g,cream,0,1.38,-.9,5.1,2.7,2.75)
 for(const side of [-1,1]){
  box(g,roof,0,3.0,-.9+side*.81,5.65,.18,1.86).rotation.x=side*.4
  box(g,wood,side*2.35,1.4,.48,.18,2.8,.22)
  box(g,teal,side*1.51,1.55,.51,1.1,.9,.09)
  box(g,cream,side*1.51,1.55,.57,.055,.91,.055)
  box(g,cream,side*1.51,1.55,.57,1.1,.06,.055)
  box(g,wood,side*2.45,1.25,2.19,.16,2.5,.16)
 }
 box(g,wood,0,.85,.51,1.3,1.7,.12)
 box(g,0xf5b35b,0,2.37,.53,2.8,.45,.16)
 box(g,teal,0,2.54,1.52,5.5,.19,1.7)
 box(g,wood,-2.8,.44,1.6,1.2,.13,.4)
 box(g,wood,2.8,.44,1.6,1.2,.13,.4)
 track(g,-2.8,7.5)
 batch(g)
 sign(site,'꾸익역',0,2.55,2.43,2.55)
 const local=train(site,1.1,-2.8,teal,false);local.scale.setScalar(.65)
 return site
}

function cityScene(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.1,160)
 scene.background=new T.Color(0xb6e5ef)
 scene.fog=new T.Fog(0xb6e5ef,62,120)
 const sky=new T.HemisphereLight(0xfff7e7,0xb6c9de,2.05),sun=new T.DirectionalLight(0xffead5,2.2)
 sun.position.set(-15,30,18);scene.add(sky,sun)
 const g=group(scene)
 box(g,0xaac5a9,0,-.25,0,48,.5,43)
 box(g,0x657786,0,.02,0,48,.07,5.3)
 for(const z of [-3,3])box(g,0xe4dcd2,0,.055,z,48,.13,.55)
 for(let x=-22;x<=22;x+=3)box(g,0xffe3a8,x,.08,0,1.3,.016,.075)
 for(const cross of [-15,0,15])for(let j=0;j<7;j++)
  box(g,0xfff7e5,cross,.081,(j-3)*.66,2.5,.017,.32)
 for(const side of [-1,1])box(g,0xe4dcd2,0,.021,side*10.7,5.8,.09,14.4)
 for(const b of cityBuildings){
  box(g,0x9aafbc,b.x,.13,b.z,b.w+.65,.26,b.d+.8)
  box(g,b.color,b.x,b.h/2,b.z,b.w,b.h,b.d)
  box(g,0x385768,b.x,b.h+.19,b.z,b.w+.3,.38,b.d+.3)
  box(g,0x5e8490,b.x,b.h+.7,b.z,b.w*.42,1.1,b.d*.35)
  // Ground-floor plinth, a ledge at every slab and corner pilasters give the
  // facade a readable structure before any window is placed.
  box(g,0x385768,b.x,.42,b.z,b.w+.1,.34,b.d+.1)
  for(let y=.85+1.43;y<b.h-.2;y+=1.43)box(g,trim,b.x,y,b.z,b.w+.1,.075,b.d+.1)
  for(const sx of [-1,1])for(const sz of [-1,1])
   box(g,0x385768,b.x+sx*(b.w/2-.06),b.h/2,b.z+sz*(b.d/2-.06),.26,b.h,.26)
  // Framed glazing on all four faces: a pale frame plate, the pane standing
  // just proud of it and a projecting sill. (nx,nz) is the outward normal.
  const glaze=(x:number,y:number,z:number,nx:number,nz:number,lit:boolean)=>{
   const across=nx!==0,at=(o:number):[number,number]=>[x+nx*o,z+nz*o]
   const [fx,fz]=at(.02),[px,pz]=at(.045),[sx,sz]=at(.07)
   box(g,trim,fx,y,fz,across?.05:1.1,1,across?1.1:.05)
   box(g,lit?0xffe7ad:0x486d85,px,y+.04,pz,across?.04:.9,.8,across?.9:.04)
   box(g,trim,sx,y-.5,sz,across?.14:1.2,.07,across?1.2:.14)
  }
  for(let y=1.5;y<b.h-.5;y+=1.43){
   const floor=Math.floor(y)
   for(let k=0;k<Math.floor(b.w/1.5);k++)for(const side of [-1,1]){
    const u=b.x-b.w/2+.82+k*1.5
    if(y<2&&side>0&&Math.abs(u-b.x)<1.1)continue
    glaze(u,y,b.z+side*b.d/2,0,side,(k+floor)%3===0)
   }
   for(let k=0;k<Math.floor(b.d/1.5);k++)for(const side of [-1,1]){
    const v=b.z-b.d/2+.82+k*1.5+(b.d%1.5)/2
    glaze(b.x+side*b.w/2,y,v,side,0,(k+floor+1)%4===0)
   }
  }
  // Entrance: door, glass transom and a cantilevered canopy on two brackets.
  box(g,0x32576d,b.x,.98,b.z+b.d/2+.045,1.6,1.9,.10)
  box(g,0xffe7ad,b.x,1.86,b.z+b.d/2+.06,1.3,.16,.06)
  box(g,trim,b.x,2.12,b.z+b.d/2+.42,2.3,.1,.86)
  for(const s of [-1,1])box(g,0x385768,b.x+s*1.02,1.98,b.z+b.d/2+.2,.07,.24,.4)
  // Roof: parapet, plant room louvres, solar rack and a beacon mast.
  for(const s of [-1,1]){
   box(g,0x385768,b.x,b.h+.47,b.z+s*(b.d/2+.1),b.w+.3,.18,.1)
   box(g,0x385768,b.x+s*(b.w/2+.1),b.h+.47,b.z,.1,.18,b.d+.3)
  }
  for(let i=0;i<4;i++)box(g,trim,b.x,b.h+.4+i*.24,b.z+b.d*.175+.01,b.w*.38,.05,.03)
  box(g,0x9aafbc,b.x-b.w*.32,b.h+.62,b.z-b.d*.22,.9,.5,.7)
  box(g,0x9aafbc,b.x-b.w*.32,b.h+.92,b.z-b.d*.22,.5,.1,.5)
  for(let i=0;i<3;i++)box(g,0x2f4f7a,b.x+b.w*.3,b.h+.55,b.z-b.d*.3+i*.55,1.3,.05,.45).rotation.x=-.32
  box(g,ink,b.x+b.w*.12,b.h+2.05,b.z,.07,1.7,.07)
  box(g,0xff6b5b,b.x+b.w*.12,b.h+2.93,b.z,.16,.12,.16)
 }
 // Street lamps: footing, tapered column, outreach arm and a lantern head.
 for(const x of [-4,4,12,-12])for(const z of [-14,4,16]){
  const reach=z>0?-1:1
  box(g,0x9aafbc,x,.12,z,.36,.24,.36)
  box(g,ink,x,.4,z,.2,.32,.2)
  box(g,ink,x,1.25,z,.12,2.5,.12)
  box(g,ink,x,2.42,z+reach*.22,.09,.07,.5)
  box(g,ink,x,2.55,z+reach*.46,.4,.06,.3)
  box(g,0xffe7a6,x,2.44,z+reach*.46,.32,.14,.22)
 }
 for(const side of [-1,1]){
  box(g,0x6e9481,side*5.2,.12,16.2,3.2,.24,2.8)
  for(const x of [side*4.5,side*6.2]){
   shape(g,new T.CylinderGeometry(.15,.22,1.4,7),wood,x,.86,16.2)
   shape(g,new T.IcosahedronGeometry(.82,1),0x4f9b75,x,1.85,16.2,1,1.3,1)
  }
 }
 box(g,0xd0c5ac,0,.19,-17.6,48,.37,4.6);track(g,-18.8,48)
 box(g,0x5f96ab,0,2.7,-16.6,10,.22,2.7)
 for(const x of [-4.65,4.65])box(g,ink,x,1.35,-16.6,.23,2.7,.23)
 batch(g)
 sign(g,'미래도시 중앙역',0,2.75,-15.16,5.4)
 const rail=train(scene,0,-18.8,0x55a1b9,true)
 const cars=Array.from({length:6},(_,i)=>{
  const r=group(scene),b=group(r)
  box(b,[0xef966a,0x5cb2af,0xfbd17c,0x7394c0,0xea8996,0xefe9d8][i]!,0,.48,0,1.12,.55,2.1)
  box(b,0x466d7e,0,.92,-.12,.94,.39,1.08)
  const tyre=new T.CylinderGeometry(.25,.25,.12,10)
  for(const d of [-1,1])for(const z of [-.62,.62])
   shape(b,tyre,ink,d*.53,.26,z).rotation.z=Math.PI/2
  box(b,0xf9e4b7,0,.49,1.06,.81,.19,.03);batch(b);return r
 })
 const actors=new Map<number,ReturnType<typeof friend>>()
 const person=(role:number)=>{
  if(!actors.has(role)){const actor=friend(scene,role%2===1);if(role===2||role===3)guestStyle(actor.root,role);actors.set(role,actor)}
  return actors.get(role)!
 }
 const route=group(scene)
 box(route,0x80b4a6,0,-.45,0,78,.7,45)
 box(route,0xceb291,0,-.035,0,78,.4,3.4);track(route,0,78)
 for(let x=-32;x<34;x+=4.2){
  const z=-5-Math.abs(Math.sin(x))*5
  shape(route,new T.CylinderGeometry(.24,.3,2,7),wood,x,.9,z)
  shape(route,new T.IcosahedronGeometry(1.45,1),0x428d64,x,2.6,z,1,1.4,1)
  if(x>5)box(route,0x87a9b7,x,2,-14,3.2,6+Math.abs(Math.sin(x))*3,4)
 }
 batch(route)
 const moving=group(route,0,.1,0)
 train(moving,0,0,0x55a1b9,true)
 route.visible=false
 return {scene,camera,rail,cars,person,actors,moving,route,g}
}
type Options={role:()=>number,avatar:()=>string|undefined,wearing:()=>number,hat:()=>number|undefined,online:boolean,openChat:()=>void,reset:()=>void,leave:()=>void}
export function cityTour(ctx:Options){
 let world:ReturnType<typeof cityScene>|undefined
 let mode:'idle'|'outbound'|'city'|'inbound'='idle',elapsed=0,started=0
 let point={...cityEntry},yaw=0,px=0,pz=0,pointer=-1
 const keys=new Set<string>(),hud=document.createElement('section')
 hud.id='futureCity';hud.hidden=true
 hud.innerHTML='<style>body.city-playing #game>:not(canvas,.speech){visibility:hidden!important}body.city-playing #game .speech{z-index:21}#futureCity{position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui,sans-serif;color:#405267}#futureCity[hidden],#futureCity [hidden]{display:none!important}#futureCity .citybar{position:absolute;top:12px;left:12px;right:12px;display:flex;justify-content:space-between;align-items:start;gap:6px}#futureCity output{border-radius:22px;background:#fff7df;padding:12px;font-weight:800;max-width:60vw}#futureCity button{pointer-events:auto;background:#327a80;color:white;border:2px solid #fff2dc;border-radius:22px;font-weight:bold;padding:12px;min-height:42px}#futureCity .citypad{position:absolute;bottom:22px;left:18px;width:98px;height:98px;border-radius:50%;border:3px solid white;background:#fff5d9a5;pointer-events:auto;touch-action:none;display:grid;place-items:center}#futureCity i{display:block;width:44px;height:44px;border-radius:50%;background:#327a80;border:3px solid white}#futureCity .cityhint{position:absolute;bottom:24px;right:15px;max-width:55vw;background:#203e55dd;color:white;border-radius:15px;padding:9px;text-align:right}</style><div class="citybar"><output></output><div><button type="button" data-city-chat>대화 · C</button> <button type="button" data-city-return>꾸익역 행 열차</button></div></div><div class="citypad"><i></i></div><span class="cityhint">방향키 / WASD · 산책</span>'
 document.body.append(hud)
 const chat=hud.querySelector<HTMLButtonElement>('[data-city-chat]')!,back=hud.querySelector<HTMLButtonElement>('[data-city-return]')!,title=hud.querySelector('output')!,pad=hud.querySelector<HTMLDivElement>('.citypad')!,knob=pad.querySelector('i')!
 const open=()=>mode!=='idle',walking=()=>mode==='city'
 function reset(){keys.clear();px=pz=0;pointer=-1;knob.style.transform='none'}
 function depart(){if(mode!=='city')return;mode='inbound';started=elapsed;reset()}
 back.onclick=depart
 chat.hidden=!ctx.online;chat.onclick=()=>{reset();ctx.openChat()}
 function drag(e:PointerEvent){
  if(e.pointerId!==pointer)return
  const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,n=Math.max(30,Math.hypot(x,z))
  px=x/n;pz=z/n;knob.style.transform='translate('+px*24+'px,'+pz*24+'px)'
 }
 pad.onpointerdown=e=>{pointer=e.pointerId;pad.setPointerCapture(pointer);drag(e)}
 pad.onpointermove=drag;pad.onlostpointercapture=reset
 window.addEventListener('blur',reset)
 window.addEventListener('keydown',e=>{
  if(!open()||document.querySelector('dialog[open]'))return
  if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();depart()}
  else if(/^(Key[WASD]$|Arrow)/.test(e.code)){e.preventDefault();e.stopImmediatePropagation();keys.add(e.code)}
 },true)
 window.addEventListener('keyup',e=>keys.delete(e.code),true)
 function enter(){
  if(!canBoardCity()||open())return
  world??=cityScene();point={...cityEntry};yaw=Math.PI;elapsed=started=0
  mode='outbound';hud.hidden=false;document.body.classList.add('city-playing');ctx.reset();reset()
 }
 function finish(){mode='idle';hud.hidden=true;document.body.classList.remove('city-playing');ctx.reset();reset();ctx.leave()}
 function frame(renderer:T.WebGLRenderer,dt:number,clock:number,peers:readonly Pose[]){
  if(!world||!open())return
  elapsed+=Math.min(.2,dt)
  const {scene,camera,rail,cars,actors,person,moving,route,g}=world
  if(mode!=='city'&&elapsed-started>=5){
   if(mode==='inbound'){finish();return}
   mode='city'
  }
  if(!open())return
  title.textContent=mode==='outbound'?'열차 출발 · 미래도시로':mode==='inbound'?'열차 복귀 · 꾸익역으로':'미래도시 · 중앙역'
  back.disabled=!walking();pad.hidden=!walking();chat.disabled=!walking()
  const travelNow=mode!=='city'
  route.visible=travelNow;g.visible=!travelNow;rail.visible=!travelNow
  moving.position.set((elapsed-started)*5-12,0,0)
  if(mode==='inbound'){moving.rotation.y=Math.PI;moving.position.x=-moving.position.x}else moving.rotation.y=0
  rail.position.x=railAt(clock)
  cars.forEach((c,i)=>{const q=trafficAt(clock,i);c.position.set(q.x,.12,q.z);c.rotation.y=q.yaw;c.visible=!travelNow})
  const role=ctx.role(),me=person(role)
  actors.forEach(a=>{a.root.visible=false})
  if(travelNow){
   camera.position.set(moving.position.x+10,6,12);camera.lookAt(moving.position.x-3,1,0)
  }else{
   const pressed=(k:string,a:string)=>Number(keys.has('Key'+k)||keys.has('Arrow'+a))
   if(document.querySelector('dialog[open]'))reset()
   const dx=px+pressed('D','Right')-pressed('A','Left'),dz=pz+pressed('S','Down')-pressed('W','Up')
   const next=cityStep(point,dx,dz,dt),d=Math.hypot(next.x-point.x,next.z-point.z)
   if(d>.001)yaw=Math.atan2(next.x-point.x,next.z-point.z)
   point=next;me.root.position.set(point.x,.12,point.z);me.root.rotation.y=yaw;me.root.visible=true
   applyAvatar(me.root,ctx.avatar());dressPlayer(me.root,ctx.wearing(),ctx.hat());me.animate(clock,d>.001?1:0,false,d)
   for(const p of peers){
    if(p.zone!=='travel'||!p.city||!cityClear(p.x,p.z)||p.role===role)continue
    const other=person(p.role),d=Math.hypot(p.x-other.root.position.x,p.z-other.root.position.z)
    other.root.visible=true;other.root.position.set(p.x,.12,p.z);other.root.rotation.y=p.yaw
    applyAvatar(other.root,p.avatar);dressPlayer(other.root,p.wearing,p.hat);other.animate(clock,d>.03?1:0,false,Math.min(d,.25))
   }
   camera.position.set(point.x+5,10,point.z+10);camera.lookAt(point.x,1.2,point.z)
  }
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 return {enter,open,walking,frame,chatView:()=>world?.camera,speaker:(role:number)=>world?.actors.get(role)?.root,point:()=>({x:point.x,y:.12,z:point.z,yaw})}
}
