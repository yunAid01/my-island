import * as T from 'three'
import {advanceSnack,type Snack} from '../world/snack.ts'
import {tastingFocus} from './snack-motion.ts'
import {snackTray} from './snack-tray.ts'
import {houseKey} from '../world/indoor-presence.ts'
import {housePlan,type HousePlan} from '../world/house-plan.ts'
import {roomLayout} from './room-layout.ts'
import {roomEditor} from './room-editor.ts'
import {pages,roomTarget,type RoomActivity} from '../world/room-activities.ts'
import {roomActivities} from './room-activities.ts'

const css=`
#game:not(.indoors) .roomPlay,#game.decorating .roomPlay{display:none}
#roomLeave{position:absolute;top:max(4vh,env(safe-area-inset-top));left:4vw;background:#16695e;color:#fff9ec}
#roomAdvice{position:absolute;top:max(4vh,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:max-content;max-width:45vw;background:#37231de6;color:#fff4cd;text-align:center;padding:10px 18px;border-radius:21px;line-height:1.5;word-break:keep-all;pointer-events:none}
#roomExtra{position:absolute;right:4vw;bottom:calc(6vh + 57px);background:#ffe19b;color:#684022}
#game.indoors .fieldActions{display:flex}
@media(max-width:720px){
 #roomAdvice{top:max(calc(4vh + 55px),calc(env(safe-area-inset-top) + 55px));max-width:84vw;padding:8px 14px;font-size:13px}
 #game.indoors #leftHUD{top:max(calc(4vh + 122px),calc(env(safe-area-inset-top) + 122px))}
}
@media(max-height:500px) and (min-width:540px){
 #roomAdvice{top:3vh;max-width:43vw;font-size:12px;padding:7px 10px}
 #game.indoors #leftHUD{top:calc(4vh + 52px)}
 #game.indoors :is(#roomExtra,#roomLeave,#openRoomDecor,#use){font-size:12px;padding:9px 12px}
 #roomExtra{bottom:calc(6vh + 45px)}
}
`
// The editor sees the full cutaway. Walking and activity shots use the same
// perspective lens so changing focus moves the viewer through real space.
export function roomCamera(camera:T.PerspectiveCamera){
 const eye=new T.Vector3(),aim=new T.Vector3(),look=new T.Vector3(),close=new T.Vector3()
 function overview(plan:HousePlan,aspect:number){
  const a=.705,c=Math.cos(a),s=Math.sin(a)
  const slope=Math.tan(camera.fov*Math.PI/360)
  let distance=0
  for(const y of [-2.35,2.35])for(const z of [-plan.depth/2,plan.depth/2]){
   const offset=y*s+z*c
   distance=Math.max(distance,offset+Math.max((plan.width/2+.48)/aspect,Math.abs(c*y-s*z)+.3)/slope)
  }
  camera.position.set(0,2+s*distance,c*distance)
  camera.lookAt(0,2,0)
 }
 function follow(plan:HousePlan,p:T.Vector3,kind:RoomActivity|undefined,dt:number,snap=false,snack?:Snack){
  const portrait=camera.aspect<1
  const inset=portrait?Math.max(1.32,.55/camera.aspect):1.2
  if(kind==='bed'){
   aim.set(p.x,p.y+.39,p.z-.61)
   eye.set(2.32,3.55,2.61).multiplyScalar(portrait?inset*.84:1).add(aim)
  }else if(kind==='tea'){
   aim.set(p.x-.068,.61,p.z+.17)
   eye.set(-1.31,1.36,3.64).multiplyScalar(inset).add(aim)
  }else if(kind==='books'){
   aim.set(p.x+.056,1.075,p.z+.22)
   eye.set(1.46,1.04,3.26).multiplyScalar(inset).add(aim)
  }else{
   const range=portrait?10.8:9+plan.depth*.29
   aim.set(p.x*(portrait?.953:.66),.9,.65*p.z-.65)
   eye.set(.77*p.x+.52,.9+range*.545,aim.z+range*.838)
  }
  if(snack){
   const k=tastingFocus(snack.age)
   close.set(p.x,1.12,p.z+.24)
   aim.lerp(close,k)
   close.x+=.47;close.y+=.57;close.z+=Math.max(3.25,2.52/camera.aspect)
   eye.lerp(close,k)
  }
  const u=snap?1:1-Math.exp(-dt*(kind?6:8))
  camera.position.lerp(eye,u)
  look.lerp(aim,u)
  camera.lookAt(look)
 }
 return {overview,follow}
}

export function interior(scene:T.Scene,reset:()=>void,active:()=>number=()=>0){
 const room=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.1,140)
 room.background=new T.Color(0x453333)
 const view=roomCamera(camera)
 const sun=new T.DirectionalLight(0xffe1b8,2.3)
 sun.position.set(-7,13,6)
 sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024)
 sun.shadow.normalBias=.021
 sun.shadow.bias=-.00032
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:13,bottom:-13,near:.5,far:36})
 sun.shadow.camera.updateProjectionMatrix()
 const windowLight=new T.DirectionalLight(0xbadfff,.79)
 windowLight.position.set(3,4,-7)
 room.add(sun,windowLight,new T.HemisphereLight(0xfff7ec,0xffc295,1.27))
 const layouts=new Map<number,ReturnType<typeof roomLayout>>()
 let layout:ReturnType<typeof roomLayout>
 let actor:T.Group|undefined
 const outside=new T.Vector3(),hud=document.getElementById('game')!,button=document.getElementById('use')!
 const editor=roomEditor(hud,reset,d=>layout.paint(d))
 const act=roomActivities(room,hud)
 const style=document.createElement('style')
 style.textContent=css
 document.head.append(style)
 const leave=document.createElement('button'),extra=document.createElement('button'),hint=document.createElement('output')
 leave.id='roomLeave';leave.textContent='집 나가기';leave.onclick=exit
 extra.id='roomExtra';hint.id='roomAdvice'
 for(const node of [leave,extra,hint])node.className='roomPlay'
 hud.append(leave,hint,extra)
 const unlit=new Set<number>()
 let home=0,opened=false,page=0
 let snack:Snack|undefined,previousYaw=0
 const tray=snackTray(hud,kind=>{
  if(!actor||editor.editing()||act.busy()||snack)return
  previousYaw=actor.rotation.y
  snack={kind,age:0}
  prompts()
 },reset)
 function stopSnack(){
  if(actor&&snack)actor.rotation.y=previousYaw
  snack=undefined
  tray.close()
 }
 function target(){
  return actor?roomTarget(layout.plan,actor.position.x,actor.position.z):undefined
 }
 function prompts(){
  const kind=act.kind(),near=target()
  const labels={door:'밖으로',bed:'침대에 눕기',dresser:opened?'서랍 닫기':'서랍 열기',
   fire:unlit.has(home)?'불 켜기':'불 끄기',tea:'차 마시기',books:'책 읽기'}
  const action=kind?({bed:'일어나기',books:'책 덮기',tea:act.teaLabel()} as const)[kind]:near&&labels[near]
  tray.button.hidden=!!snack||act.busy()||opened
  if(snack){
   button.hidden=extra.hidden=true
   const message=snack.kind==='cookie'?'바삭바삭, 별 쿠키 한 입!':'후후… 따뜻한 차 한 모금!'
   if(hint.textContent!==message)hint.textContent=message
   return
  }
  const text=kind==='books'?(page+1)+' / '+pages.length+'　'+pages[page]:
   kind==='bed'?'포근한 침대에서 잠깐 쉬어 가자.':kind==='tea'?'따뜻한 차 한 모금…':
   opened?'서랍 안에서 소품을 골라 서랍장 위에 놓아 봐.':
   near==='fire'?(unlit.has(home)?'장작이 식었어.':'장작이 타닥타닥 타고 있어.'):
   near==='bed'?'푹신한 침대가 비어 있어.':near==='dresser'?'서랍에 어떤 소품이 있을까?':
   near==='books'?'오늘 읽을 책은 「찻잔 속 별」이야.':near==='tea'?'차가 식기 전에 한 잔 할까?':
   '침대나 서랍장 가까이 걸어가 봐.'
  button.hidden=!action
  if(action&&button.textContent!=='Space · '+action)button.textContent='Space · '+action
  if(hint.textContent!==text)hint.textContent=text
  extra.hidden=!opened&&kind!=='books'
  const label=opened?'소품 바꾸기':page===pages.length-1?'처음부터':'다음 쪽'
  if(!extra.hidden&&extra.textContent!==label)extra.textContent=label
 }
 extra.onclick=()=>{
  if(opened)editor.cabinet()
  else if(act.kind()==='books'){page=(page+1)%pages.length;prompts()}
 }
 function use(){
  if(!actor||editor.editing()||snack||tray.opened())return
  if(act.kind()==='tea'){act.nextTea();prompts();return}
  if(act.busy()){act.stop();prompts();return}
  const near=target()
  if(!near)return
  if(near==='door'){exit();return}
  reset()
  if(near==='dresser'){
   opened=!opened
   const {dresser,clear}=layout.plan
   const z=dresser.z+1.94
   if(opened&&actor.position.z<z&&Math.abs(actor.position.x-dresser.x)<1.66&&clear(actor.position.x,z))actor.position.z=z
  }else if(near==='fire'){
   if(unlit.has(home))unlit.delete(home)
   else unlit.add(home)
  }else{
   page=0
   act.start(near,actor,layout)
  }
  prompts()
 }
 function enter(root:T.Group,id:number,level:number){
  reset();actor=root;outside.copy(root.position)
  layout=layouts.get(level)??roomLayout(housePlan(level))
  layouts.set(level,layout)
  width=0
  home=id;opened=false
  room.add(layout.root,root);root.position.set(0,0,layout.plan.entry);root.rotation.y=Math.PI
  editor.enter(active(),id)
  hud.classList.add('indoors');prompts()
 }
 function exit(){
  if(!actor)return
  stopSnack();act.finish()
  layout.animate(clock,1,false,true)
  button.hidden=true
  editor.exit()
  layout.root.removeFromParent()
  scene.add(actor);actor.position.copy(outside);actor.rotation.y=0;actor=undefined
  hud.classList.remove('indoors');reset()
 }
 let width=0,height=0,editing=false,clock=0
 // Frame the live 3D room in the area left free by the editor, including
 // portrait phones where the controls sit below the scene.
 function frame(){
  if(width===innerWidth&&height===innerHeight&&editing===editor.editing())return
  width=innerWidth;height=innerHeight;editing=editor.editing()
  let w=width,h=height
  if(editing){
   stopSnack();act.finish()
   const panel=editor.panel.getBoundingClientRect()
   if(panel.left>width*.4)w=panel.left
   else h=panel.top
   w=Math.max(1,w);h=Math.max(1,h)
   camera.setViewOffset(w,h,0,0,width,height)
   view.overview(layout.plan,w/h)
  }else{
   camera.aspect=w/h
   camera.clearViewOffset()
   view.follow(layout.plan,actor!.position,act.kind(),0,true,snack)
  }
 }
 function update(x:number,z:number,dt:number,elapsed=dt){
  frame()
  clock+=dt
  layout.animate(clock,dt,opened,!unlit.has(home))
  if(editing)return 0
  const p=actor!.position
  if(tray.opened())return 0
  if(snack){
   const next=advanceSnack(snack,elapsed)
   if(next){
    snack=next
    actor!.rotation.y=previousYaw*(1-tastingFocus(next.age))
    view.follow(layout.plan,p,undefined,dt,false,next)
    return 0
   }
   stopSnack()
  }
  if(act.busy()){
   act.update(dt,Math.hypot(x,z)>.1)
   view.follow(layout.plan,p,act.kind(),dt)
   prompts()
   return 0
  }
  const {left,near,far,clear}=layout.plan
  const u=T.MathUtils.clamp(p.x+x*dt*4,left,-left),v=T.MathUtils.clamp(p.z+z*dt*4,far,near)
  const a=p.x,b=p.z
  if(clear(u,p.z))p.x=u
  if(clear(p.x,v))p.z=v
  view.follow(layout.plan,p,undefined,dt)
  if(x||z)actor!.rotation.y=Math.atan2(x,z)
  if(opened&&target()!=='dresser')opened=false
  prompts()
  return Math.hypot(a-p.x,b-p.z)
 }
 return {enter,exit,use,update,room,camera,busy:()=>!!snack||act.busy(),snack:()=>snack??act.sip(),pose:act.pose,sleeping:act.sleeping,
  viewFor:(role:number)=>({key:houseKey(home,role),scene:room,camera,actor:actor!,clear:layout.plan.clear,snack:snack??act.sip(),focus:!!snack||act.busy()||editor.editing()}),
  inside:()=>!!actor,editing:editor.editing}
}
