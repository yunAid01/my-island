import {offer} from '../../hud/key-label.ts'
import {siruModel} from '../visual/siru.ts'
import {applyAvatar} from '../../people/player-avatar.ts'
import * as T from 'three'
import {advanceSnack,type Snack} from '../../../world/plaza/snack.ts'
import {hostSip} from '../dialogue/host-sip.ts'
import type {Friendship,Treat} from '../../../world/residents/dialogue/conversation.ts'
import {cottageKey} from '../../../world/homes/indoor-presence.ts'
import type {IndoorView} from '../../people/roommates.ts'
import {group} from '../../pets/toys.ts'
import {friend} from '../../people/friends.ts'
import {guestStyle} from '../../people/guest-style.ts'
import {seatRole} from '../../online/island-storage.ts'
import type {neighborModel} from '../visual/neighbor-model.ts'
import {atCottageDoor,moveVisitor,nearby} from '../../../world/residents/home/cottage-plan.ts'
import {walkingAxes} from '../../../world/land/view.ts'
import {cottageShell} from './cottage-shell.ts'
import {residentHome} from './resident-home.ts'
import {cottageActivity,friendCottageActivity} from './cottage-activities.ts'
import {addCakeMysteryTrigger} from './cake-mystery-card.ts'
import type {FriendResident} from '../../../world/residents/roster/friend-residents.ts'
import {contactShade} from '../../sky/daylight.ts'
import {dressPlayer} from '../../player-clothes.ts'
type Resident=ReturnType<typeof neighborModel>
type Visitor=ReturnType<typeof friend>
type Spot=NonNullable<ReturnType<typeof nearby>>
export function visitScene(owner:Resident,player:Visitor,id:string,friendship?:Friendship,villager?:FriendResident){
 const {plan,root,welcome,setSipping}=residentHome(id),scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,85)
 cottageShell(scene,id)
 const siru=!villager&&id==='hyerin'?siruModel(scene):undefined
 const kennel=plan.items[0]
 if(siru)siru.root.position.set(kennel.x-.22,.018,kennel.z+1.303)
 const stay=welcome(owner),actor=player.root,sip=hostSip(owner)
 let serveAt:number|undefined,snack:Snack|undefined,shared=false
 scene.add(root,actor)
 actor.position.set(0,.02,plan.entry)
 actor.rotation.y=Math.PI
 const shadow=group(scene)
 contactShade(shadow,1.45)()
 const p=actor.position
 const hostShade=group(scene)
 contactShade(hostShade,1.6)()
 const previous=new T.Vector3(),look=new T.Vector3(),eye=new T.Vector3(),focus=new T.Vector3()
 const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 let facing=0,last:Spot['kind']|undefined,mode=0
 function frame(t:number,dt:number,x:number,z:number,width:number,height:number,activity?:Spot['kind'],step=0,view=0,treat?:Treat){
  const ratio=width/Math.max(1,height),s=Math.sign(plan.host.x)
  const tan=.334/Math.min(1,ratio)
  const cut=last!==activity||mode!==view||ratio!==camera.aspect||still
  if(activity&&!last){previous.copy(p);facing=actor.rotation.y}
  if(!activity&&last){
   p.copy(previous);actor.rotation.y=facing
   owner.root.position.set(plan.host.x,.02,plan.host.z)
  }
  const yaw=view===1?-.39:view===2?.39:0
  const u=x*Math.cos(yaw)+z*Math.sin(yaw),v=z*Math.cos(yaw)-x*Math.sin(yaw)
  let distance:number,angle:number,elevation:number
  if(activity){
   const a=plan.stage(activity)
   p.set(a.visitor.x,.02,a.visitor.z)
   owner.root.position.set(a.host.x,.02,a.host.z)
   // Keep the pair on opposite sides of the frame. Move the lens along
   // their eyeline between the establishing shot and each reply.
   const across=activity==='tea'||activity==='shelf'
   const front=across?s*(activity==='tea'?1:-1)*Math.PI/2:0
   const offset=(step%3===1?-.32:step%3===2?.29:.06)*(activity==='hobby'?.5:1)
   const side=across?Math.sign(Math.sin(front)):Math.sign(a.host.x-p.x)
   actor.rotation.y=front+side*.87
   owner.root.rotation.y=front-side*.87
   angle=front+offset
   elevation=activity==='hobby'?.373:step%3===0?.322:step%3===1?.153:.225
   const blend=.5+offset*.25*side
   focus.lerpVectors(owner.root.position,p,blend);focus.y=1.21
   distance=Math.max(2.74,2.7/ratio)/tan*(step%3===0?1.1:1)
  }else{
   const moved=moveVisitor(plan,p,u,v,dt)
   if(x||z)actor.rotation.y=Math.atan2(u,v)
   player.animate(t,moved>.001?1:0,false,moved)
   const near=view===3
   if(near)focus.set(p.x*.83,1.14,Math.min(p.z*.86-.45,ratio<1?1.05:2.9))
   else focus.set(0,1.33,.18)
   angle=yaw;elevation=near&&ratio>1?.45:.61
   distance=near?Math.max(3.32,3.68/ratio)/tan:Math.max(5.55,7.45/ratio)/tan+3.75
  }
  shadow.position.copy(p)
  hostShade.position.copy(owner.root.position)
  if(siru){
   const dog=siru.root,play=activity==='hobby'
   const pair=plan.stage('hobby')
   const x=play?(pair.host.x+pair.visitor.x)/2:kennel.x-.22
   const z=play?pair.host.z+.629:kennel.z+1.303
   const gap=Math.hypot(dog.position.x-x,dog.position.z-z)
   const k=still?1:Math.min(1,dt*2.05/Math.max(.001,gap))
   dog.position.x+=(x-dog.position.x)*k
   dog.position.z+=(z-dog.position.z)*k
   dog.rotation.y=play?.286*Math.sin(t*2.514):.447
   siru.tick(t,Math.min(1,gap*5),play)
  }
  if(activity){
   owner.animate(t,0,false,step%2===0)
   player.animate(t,0,false)
  }else stay.tick(dt,p)
  const item=activity==='tea'&&step===3?'tea':activity==='host'?treat:undefined
  if(!item){serveAt=undefined;shared=false}
  else serveAt??=t
  snack=item&&serveAt!==undefined?advanceSnack({kind:item,age:0},t-serveAt):undefined
  if(!shared&&item&&serveAt!==undefined&&t-serveAt>=1.6){shared=true;friendship?.(id,item)}
  setSipping(activity==='tea'&&!!snack)
  sip.pose(snack?.age,item)
  player.snack(snack)
  const k=cut?1:1-Math.exp(-dt*9)
  eye.setFromSphericalCoords(distance,Math.PI/2-elevation,angle).add(focus)
  camera.position.lerp(eye,k);look.lerp(focus,k)
  camera.lookAt(look)
  camera.fov=2*Math.atan(tan)*180/Math.PI
  camera.setViewOffset(width,height,0,activity?height*(ratio>1.86?.222:.184):0,width,height)
  camera.updateMatrixWorld()
  last=activity;mode=view
  return nearby(plan,p)
 }
 function dispose(){
  sip.dispose();player.snack(undefined)
  stay.leave()
  actor.removeFromParent()
  scene.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()})
  scene.clear()
 }
 return {plan,scene,camera,actor,frame,dispose,snack:()=>snack}
}

const style=`
#neighborPanel#neighborPanel#neighborPanel.talking.cottage[open]{position:fixed;inset:0;margin:0;width:100%;max-width:none;height:100%;max-height:none;border:none;background:transparent;border-radius:0;padding:0;overflow:hidden;box-shadow:none}
#neighborPanel.cottage::backdrop{background:transparent}
.cottageView{height:100%;display:flex;flex-direction:column;justify-content:space-between;padding:max(14px,env(safe-area-inset-top)) 4vw max(16px,env(safe-area-inset-bottom));background:linear-gradient(#25120f50,transparent 20%,transparent 78%,#28101259);color:#fff7de}
.cottageView>div{display:flex;justify-content:space-between;align-items:center;gap:12px}
#neighborPanel#neighborPanel#neighborPanel .cottageView h2{margin:0;font-size:clamp(18px,2.1vw,24px);letter-spacing:-.05em;color:#fffdee;text-shadow:0 2px 3px #32151299}
.cottageView strong{font-size:13px;font-weight:600;color:#ffe3ac}
#neighborPanel .cottageView button{min-height:44px;background:#fff5d9;color:#613c24;box-shadow:0 3px 0 #45142c42}
#neighborPanel .cottageView .cottageAngle{margin-left:auto;background:#226457;color:#fffde7}
#neighborPanel .cottageView .useSpot{background:#126459;color:white}
#neighborPanel .cottageView .hint{position:absolute;top:max(76px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:max-content;max-width:80vw;pointer-events:none;font-size:13px;line-height:1.6;background:#352017b8;border-radius:18px;padding:9px 16px;color:#fffaf1;text-align:center;word-break:keep-all}
#neighborPanel .cottageView .spot{position:absolute;transform:translate(-50%,-50%);width:44px;height:44px;padding:0;background:transparent;box-shadow:none;display:grid;place-items:center}
.cottageView .spot span{display:grid;place-items:center;background:#ffdc79;color:#713b26;border-radius:55% 55% 55% 16%;transform:rotate(-45deg);height:26px;width:26px;border:2px solid #fff8d6;box-shadow:-2px 3px 6px #41182855;font-size:16px}
.cottageView .spot span b{transform:rotate(45deg);color:inherit}
.cottageView .spot:hover span,.cottageView .spot:focus-visible span{background:#fffadd;scale:1.16}
.cottageView .stick{touch-action:none;display:grid;place-items:center;flex:none;width:92px;height:92px;border-radius:50%;border:2px solid #fff6d77a;background:#ffefc523}
.cottageView .stick i{display:block;width:43px;height:43px;border-radius:50%;background:#fff6dcda;box-shadow:0 3px 5px #461b1438}
@media(max-height:510px){.cottageView{padding:8px 2vw}.cottageView .stick{width:75px;height:75px}.cottageView strong,.cottageView .hint{display:none}}
@media(max-width:530px){
 .cottageView>div{gap:5px}
 #neighborPanel .cottageView button:not(.spot){font-size:13px;padding:8px 11px;white-space:nowrap}
 #neighborPanel#neighborPanel#neighborPanel .cottageView h2{font-size:16px}
 .cottageView strong{font-size:11px}
}
`
export function cottageVisit(panel:HTMLDialogElement,wearing?:(index:number)=>number,avatar?:(index:number)=>string|undefined,friendship?:Friendship,eventActor?:()=>number|undefined){
 const players=new Map<number,Visitor>()
 const keys=new Set<string>()
 let room:ReturnType<typeof visitScene>|undefined,layer:HTMLElement|undefined,card:HTMLElement|undefined
 let update:((t:number,dt:number,renderer:T.WebGLRenderer,seat:number,sync?:(view:IndoorView)=>void)=>void)|undefined
 function leave(){
  if(!layer)return
  keys.clear();window.removeEventListener('blur',reset)
  room?.dispose();room=undefined;card=undefined;update=undefined
  layer.remove();layer=undefined
  panel.classList.remove('cottage')
  panel.setAttribute('aria-labelledby','neighborName')
  panel.onkeydown=panel.onkeyup=null
  if(panel.open)panel.close()
 }
 let dx=0,dz=0
 function reset(){keys.clear();dx=dz=0;const knob=layer?.querySelector('i');if(knob)knob.style.transform=''}
 function finish(){
  card?.remove();card=undefined
  if(layer){layer.inert=false;layer.style.visibility='';layer.focus()}
 }
 panel.addEventListener('cancel',e=>{if(layer){e.preventDefault();if(card)finish();else leave()}})
 panel.addEventListener('close',()=>{if(!panel.open)leave()})
 function enter(owner:Resident,name:string,id:string,villager?:FriendResident){
  if(layer)return
  reset()
  const view=document.createElement('section')
  layer=view;view.tabIndex=-1;view.dataset.arrows='own';view.className='cottageView'
  view.innerHTML='<style>'+style+'</style><div><section><h2 id="cottageTitle"></h2><strong></strong></section><button class="leaveHouse">집 나가기</button></div>'+
   '<div><div class="stick"><i></i></div><span class="hint">걸어가거나 별을 눌러 봐</span><button class="useSpot" hidden></button></div>'
  view.querySelector('h2')!.textContent=name+'의 집'
  const exit=view.querySelector('button')!,use=view.querySelector<HTMLButtonElement>('.useSpot')!
  const angle=document.createElement('button');angle.className='cottageAngle'
  let perspective=window.innerWidth<window.innerHeight?3:0
  const angles=['왼쪽에서','오른쪽에서','가까이','전체 보기']
  angle.textContent=angles[perspective]!
  angle.onclick=()=>{perspective=(perspective+1)%angles.length;angle.textContent=angles[perspective]!}
  exit.before(angle)
  const hint=view.querySelector<HTMLElement>('.hint')!
  const stick=view.querySelector<HTMLElement>('.stick')!,knob=stick.querySelector('i')!
  exit.onclick=leave;use.onclick=()=>act()
  function steer(e:PointerEvent){
   if(!stick.hasPointerCapture(e.pointerId))return
   const r=stick.getBoundingClientRect()
   const x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,k=Math.max(24,Math.hypot(x,z))
   dx=x/k;dz=z/k;knob.style.transform='translate('+dx*24+'px,'+dz*24+'px)'
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)}
  stick.onpointermove=steer;stick.onlostpointercapture=reset
  let current:Spot|undefined,activity:Spot['kind']|undefined
  function interact(spot:Spot){
   if(card)return
   reset()
   activity=spot.kind
   card=villager?friendCottageActivity(villager,spot.kind,finish):cottageActivity(id,spot.kind,finish)
   const role=eventActor?.();if(!villager&&id==='min'&&spot.kind==='host'&&role!==undefined){addCakeMysteryTrigger(card,role,next=>{card?.remove();card=next;panel.append(next);next.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus()},finish)}
   panel.append(card);view.inert=true;view.style.visibility='hidden'
   card.querySelector<HTMLButtonElement>('button[data-choice],button[data-finish]')?.focus({preventScroll:true})
  }
  const act=()=>{if(current)interact(current);else if(room&&atCottageDoor(room.actor.position))leave()}
  panel.onkeydown=e=>{
   e.stopPropagation()
   if(e.code==='Escape'){
    e.preventDefault()
    if(!e.repeat){if(card)finish();else leave()}
    return
   }
   if(card)return
   if(e.code==='Space'&&e.target!==angle&&e.target!==exit){
    e.preventDefault()
    if(!e.repeat)act()
   }else if(/^(Arrow(Left|Right|Up|Down)|Key[WASD])$/.test(e.code)){
    keys.add(e.code);e.preventDefault()
   }
  }
  panel.onkeyup=e=>keys.delete(e.code)
  window.addEventListener('blur',reset)
  panel.classList.add('talking','cottage')
  panel.setAttribute('aria-labelledby','cottageTitle')
  panel.replaceChildren(view)
  if(!panel.open)panel.showModal()
  view.focus()
  let start=0
  const markers:{button:HTMLButtonElement,point:T.Vector3}[]=[]
  const point=new T.Vector3()
  update=(time,dt,renderer,seat,sync)=>{
   if(!room){
    let actor=players.get(seat)
    if(!actor){
     actor=friend(new T.Scene(),!!seat)
     const role=seatRole(seat)
     if(role===2||role===3)guestStyle(actor.root,role)
     players.set(seat,actor)
    }
    applyAvatar(actor.root,avatar?.(seat))
    dressPlayer(actor.root,wearing?.(seat))
    room=visitScene(owner,actor,id,villager?undefined:friendship,villager)
    start=time
    view.querySelector('strong')!.textContent=villager?.bio??room.plan.theme
    for(const item of room.plan.obstacles){
     if(!('label' in item))continue
     const b=document.createElement('button')
     const label=villager&&item.kind==='hobby'?'취미 이야기 나누기':item.label
     b.className='spot';b.dataset.spot=item.kind;b.title=label
     b.setAttribute('aria-label',label)
     b.innerHTML='<span><b>✦</b></span>'
     b.onclick=()=>interact(item)
     const h={host:2.85,tea:1.43,hobby:2.23,shelf:2.45}[item.kind]
     markers.push({button:b,point:new T.Vector3(item.x,h,item.z)})
     view.append(b)
    }
   }
   const canvas=renderer.domElement
   const {x,z}=walkingAxes(keys,dx,dz)
   const spot=room.frame(time-start,dt,x,z,canvas.width,canvas.height,card?activity:undefined,Number(card?.dataset.step)||0,perspective,card?.dataset.tasting as Treat|undefined)
   sync?.({key:cottageKey(id),snack:room.snack(),scene:room.scene,camera:room.camera,actor:room.actor,host:owner.root,clear:room.plan.clear,focus:!!card})
   if(spot!==current){current=spot;hint.hidden=!!spot}
   const held=document.activeElement===use
   offer(use,spot?villager&&spot.kind==='hobby'?'취미 이야기 나누기':spot.label:atCottageDoor(room.actor.position)?'밖으로 나가기':'')
   // A hidden button drops the focus, and the walking keys with it.
   if(held&&use.hidden)view.focus()
   if(!card){
    const placed:{x:number,y:number}[]=[]
    for(const marker of markers){
     const p=point.copy(marker.point).project(room.camera)
     const left=T.MathUtils.clamp(50+50*p.x,8,92)
     let top=T.MathUtils.clamp(50-50*p.y,18,76)
     for(const prev of placed){
      if(Math.abs(prev.x-left)*window.innerWidth<4400&&Math.abs(prev.y-top)*window.innerHeight<4400)
       top=prev.y+(prev.y<47?1:-1)*4500/window.innerHeight
     }
     placed.push({x:left,y:top})
     marker.button.style.left=left+'%';marker.button.style.top=top+'%'
    }
   }
   renderer.render(room.scene,room.camera)
  }
 }
 function draw(renderer:T.WebGLRenderer,t:number,dt:number,seat:number,sync?:(view:IndoorView)=>void){
  if(!panel.open||!update)return false
  update(t,dt,renderer,seat,sync);return true
 }
 return {draw,enter,inside:()=>panel.open&&!!layer}
}
