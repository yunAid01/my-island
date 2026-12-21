import * as T from 'three'
import {group} from './toys.ts'
import {friend} from './friends.ts'
import {guestStyle} from './guest-style.ts'
import {seatRole} from './island-storage.ts'
import type {neighborModel} from './neighbor-model.ts'
import {moveVisitor,nearby} from '../world/cottage-plan.ts'
import {walkingAxes} from '../world/view.ts'
import {cottageShell} from './cottage-shell.ts'
import {residentHome} from './resident-home.ts'
import {cottageActivity} from './cottage-activities.ts'
import {contactShade} from './daylight.ts'

type Resident=ReturnType<typeof neighborModel>
type Visitor=ReturnType<typeof friend>
type Spot=NonNullable<ReturnType<typeof nearby>>
export function visitScene(owner:Resident,player:Visitor,id:string){
 const {plan,root,welcome}=residentHome(id),scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,5,-5,.1,80)
 cottageShell(scene,id)
 const stay=welcome(owner),actor=player.root
 scene.add(root,actor)
 actor.position.set(0,.02,plan.entry)
 actor.rotation.y=Math.PI
 const shadow=group(scene)
 contactShade(shadow,1.45)()
 const p=actor.position
 let aspect=0
 function frame(t:number,dt:number,x:number,z:number,width:number,height:number){
  const moved=moveVisitor(plan,p,x,z,dt)
  if(x||z)actor.rotation.y=Math.atan2(x,z)
  player.animate(t,moved>.001?1:0,false,moved)
  shadow.position.copy(p)
  stay.tick(dt,p)
  const ratio=width/Math.max(1,height)
  if(aspect!==ratio){
   aspect=ratio
   const h=Math.max(5.65,5.38/aspect)
   camera.left=-h*aspect;camera.right=h*aspect;camera.bottom=-h;camera.top=h
   camera.position.set(0,12.82,15)
   camera.lookAt(0,1.82,0)
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }
  return nearby(plan,p)
 }
 function dispose(){
  stay.leave()
  actor.removeFromParent()
  scene.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()})
  scene.clear()
 }
 return {plan,scene,camera,frame,dispose}
}

const style=`
#neighborPanel.talking.cottage[open]{position:fixed;inset:0;margin:0;width:100%;max-width:none;height:100%;max-height:none;border:none;background:transparent;border-radius:0;padding:0;overflow:hidden;box-shadow:none}
#neighborPanel.cottage::backdrop{background:transparent}
.cottageView{height:100%;display:flex;flex-direction:column;justify-content:space-between;padding:max(14px,env(safe-area-inset-top)) 4vw max(16px,env(safe-area-inset-bottom));background:linear-gradient(#25120f50,transparent 20%,transparent 78%,#28101259);color:#fff7de}
.cottageView>div{display:flex;justify-content:space-between;align-items:center;gap:12px}
#neighborPanel .cottageView h2{margin:0;font-size:clamp(18px,2.1vw,24px);letter-spacing:-.05em;color:#fffdee;text-shadow:0 2px 3px #32151299}
.cottageView strong{font-size:13px;font-weight:600;color:#ffe3ac}
#neighborPanel .cottageView button{min-height:44px;background:#fff5d9;color:#613c24;box-shadow:0 3px 0 #45142c42}
#neighborPanel .cottageView .useSpot{background:#126459;color:white}
#neighborPanel .cottageView .hint{font-size:13px;line-height:1.6;background:#352017b8;border-radius:18px;padding:9px 16px;color:#fffaf1;text-align:center;word-break:keep-all}
#neighborPanel .cottageView .spot{position:absolute;transform:translate(-50%,-50%);width:44px;height:44px;padding:0;background:transparent;box-shadow:none;display:grid;place-items:center}
.cottageView .spot span{display:grid;place-items:center;background:#ffdc79;color:#713b26;border-radius:55% 55% 55% 16%;transform:rotate(-45deg);height:26px;width:26px;border:2px solid #fff8d6;box-shadow:-2px 3px 6px #41182855;font-size:16px}
.cottageView .spot span b{transform:rotate(45deg);color:inherit}
.cottageView .spot:hover span,.cottageView .spot:focus-visible span{background:#fffadd;scale:1.16}
.cottageView .stick{touch-action:none;display:grid;place-items:center;flex:none;width:92px;height:92px;border-radius:50%;border:2px solid #fff6d77a;background:#ffefc523}
.cottageView .stick i{display:block;width:43px;height:43px;border-radius:50%;background:#fff6dcda;box-shadow:0 3px 5px #461b1438}
@media(max-height:510px){.cottageView{padding:8px 2vw}.cottageView .stick{width:75px;height:75px}.cottageView strong,.cottageView .hint{display:none}}
`
export function cottageVisit(panel:HTMLDialogElement){
 const players=new Map<number,Visitor>()
 const keys=new Set<string>()
 let room:ReturnType<typeof visitScene>|undefined,layer:HTMLElement|undefined,card:HTMLElement|undefined
 let update:((t:number,dt:number,renderer:T.WebGLRenderer,seat:number)=>void)|undefined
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
  if(layer){layer.inert=false;layer.focus()}
 }
 panel.addEventListener('cancel',e=>{if(layer){e.preventDefault();if(card)finish();else leave()}})
 panel.addEventListener('close',()=>{if(!panel.open)leave()})
 function enter(owner:Resident,name:string,id:string){
  if(layer)return
  reset()
  const view=document.createElement('section')
  layer=view;view.tabIndex=-1;view.className='cottageView'
  view.innerHTML='<style>'+style+'</style><div><section><h2 id="cottageTitle"></h2><strong></strong></section><button class="leaveHouse">집 나가기</button></div>'+
   '<div><div class="stick"><i></i></div><span class="hint">걸어가거나 별을 눌러 봐</span><button class="useSpot" hidden></button></div>'
  view.querySelector('h2')!.textContent=name+'의 집'
  const exit=view.querySelector('button')!,use=view.querySelector<HTMLButtonElement>('.useSpot')!
  const hint=view.querySelector<HTMLElement>('.hint')!
  const stick=view.querySelector<HTMLElement>('.stick')!,knob=stick.querySelector('i')!
  exit.onclick=leave
  function steer(e:PointerEvent){
   if(!stick.hasPointerCapture(e.pointerId))return
   const r=stick.getBoundingClientRect()
   const x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,k=Math.max(24,Math.hypot(x,z))
   dx=x/k;dz=z/k;knob.style.transform='translate('+dx*24+'px,'+dz*24+'px)'
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)}
  stick.onpointermove=steer;stick.onlostpointercapture=reset
  let current:Spot|undefined
  function interact(spot:Spot){
   if(card)return
   reset()
   card=cottageActivity(id,spot.kind,finish)
   panel.append(card);view.inert=true
   card.querySelector('button')?.focus()
  }
  use.onclick=()=>{if(current)interact(current)}
  panel.onkeydown=e=>{
   e.stopPropagation()
   if(card)return
   if(e.code==='Space'){
    e.preventDefault()
    if(current&&!e.repeat)interact(current)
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
  let width=0,height=0
  update=(time,dt,renderer,seat)=>{
   if(!room){
    let actor=players.get(seat)
    if(!actor){
     actor=friend(new T.Scene(),!!seat)
     const role=seatRole(seat)
     if(role===2||role===3)guestStyle(actor.root,role)
     players.set(seat,actor)
    }
    room=visitScene(owner,actor,id)
    start=time
    view.querySelector('strong')!.textContent=room.plan.theme
    for(const item of room.plan.obstacles){
     if(!('label' in item))continue
     const b=document.createElement('button')
     b.className='spot';b.dataset.spot=item.kind;b.title=item.label
     b.setAttribute('aria-label',item.label)
     b.innerHTML='<span><b>✦</b></span>'
     b.onclick=()=>interact(item)
     const h={host:2.85,tea:1.43,hobby:2.23,shelf:2.45}[item.kind]
     markers.push({button:b,point:new T.Vector3(item.x,h,item.z)})
     view.append(b)
    }
   }
   const canvas=renderer.domElement
   const {x,z}=walkingAxes(keys,dx,dz)
   const spot=room.frame(time-start,dt,x,z,canvas.width,canvas.height)
   if(spot!==current){
    current=spot;use.hidden=!spot;hint.hidden=!!spot
    use.textContent=spot?'Space · '+spot.label:''
   }
   if(width!==canvas.width||height!==canvas.height){
    width=canvas.width;height=canvas.height
    for(const marker of markers){
     const p=marker.point.clone().project(room.camera)
     marker.button.style.left=(50+50*p.x)+'%';marker.button.style.top=(50-50*p.y)+'%'
    }
   }
   renderer.render(room.scene,room.camera)
  }
 }
 function draw(renderer:T.WebGLRenderer,t:number,dt:number,seat:number){
  if(!panel.open||!update)return false
  update(t,dt,renderer,seat);return true
 }
 return {draw,enter,inside:()=>panel.open&&!!layer}
}
