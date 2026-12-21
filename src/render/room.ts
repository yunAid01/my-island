import * as T from 'three'
import {housePlan} from '../world/house-plan.ts'
import {roomLayout} from './room-layout.ts'
import {roomEditor} from './room-editor.ts'
import {pages,roomTarget} from '../world/room-activities.ts'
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
export function interior(scene:T.Scene,reset:()=>void,active:()=>number=()=>0){
 const room=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.1,140)
 room.background=new T.Color(0x453333)
 const sun=new T.DirectionalLight(0xffe9c2,2)
 sun.position.set(4,8,4)
 room.add(sun,new T.HemisphereLight(0xfff7ec,0xffd5ba,1.8))
 const layouts=new Map<number,ReturnType<typeof roomLayout>>()
 let layout:ReturnType<typeof roomLayout>
 let actor:T.Group|undefined
 const outside=new T.Vector3(),hud=document.getElementById('game')!,button=document.getElementById('use')!
 const editor=roomEditor(hud,reset,d=>layout.paint(d))
 const act=roomActivities(room)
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
 function target(){
  return actor?roomTarget(layout.plan,actor.position.x,actor.position.z):undefined
 }
 function prompts(){
  const kind=act.kind(),near=target()
  const labels={door:'밖으로',bed:'침대에 눕기',dresser:opened?'서랍 닫기':'서랍 열기',
   fire:unlit.has(home)?'불 켜기':'불 끄기',tea:'차 마시기',books:'책 읽기'}
  const action=kind?({bed:'일어나기',books:'책 덮기',tea:'찻잔 내려놓기'} as const)[kind]:near&&labels[near]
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
  if(!actor||editor.editing())return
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
  act.finish()
  layout.animate(clock,1,false,true)
  button.hidden=true
  editor.exit()
  layout.root.removeFromParent()
  scene.add(actor);actor.position.copy(outside);actor.rotation.y=0;actor=undefined
  hud.classList.remove('indoors');reset()
 }
 let width=0,height=0,editing=false,pan=0,clock=0,focus=0,distance=0
 // Frame the live 3D room in the area left free by the editor, including
 // portrait phones where the controls sit below the scene.
 function frame(){
  if(width===innerWidth&&height===innerHeight&&editing===editor.editing())return
  width=innerWidth;height=innerHeight;editing=editor.editing()
  camera.zoom=1;focus=0
  let w=width,h=height
  if(editing){
   const panel=editor.panel.getBoundingClientRect()
   if(panel.left>width*.4)w=panel.left
   else h=panel.top
   camera.setViewOffset(w,h,0,0,width,height)
  }else{
   camera.aspect=w/h
   camera.clearViewOffset()
  }
  // Fit the nearest upper corners while decorating. On narrow screens,
  // follow the walker across the room so they stay large enough to see.
  const plan=layout.plan
  const slope=Math.tan(camera.fov*Math.PI/360)*w/h
  const near=.4*plan.depth+1.8
  distance=Math.max(5+plan.depth,near+Math.min(editing?Infinity:15,(plan.width/2+.35)/slope))
  pan=editing?0:Math.max(0,plan.width/2+.35-slope*(distance-near))
  camera.position.set(0,1+.6*distance,.8*distance);camera.lookAt(0,1,0)
 }
 function follow(p:T.Vector3,dt:number){
  const target=act.busy()?1:0
  focus=T.MathUtils.damp(focus,target,6.2,dt)
  if(Math.abs(focus-target)<.001)focus=target
  camera.position.x=T.MathUtils.lerp(T.MathUtils.clamp(p.x,-pan,pan),p.x,focus)
  camera.position.z=.8*distance+p.z*focus
  const zoom=1+focus*.92
  if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
 }
 function update(x:number,z:number,dt:number){
  frame()
  clock+=dt
  layout.animate(clock,dt,opened,!unlit.has(home))
  if(editing)return 0
  const p=actor!.position
  if(act.busy()){
   act.update(dt,Math.hypot(x,z)>.1)
   follow(p,dt)
   prompts()
   return 0
  }
  const {left,near,far,clear}=layout.plan
  const u=T.MathUtils.clamp(p.x+x*dt*4,left,-left),v=T.MathUtils.clamp(p.z+z*dt*4,far,near)
  const a=p.x,b=p.z
  if(clear(u,p.z))p.x=u
  if(clear(p.x,v))p.z=v
  follow(p,dt)
  if(x||z)actor!.rotation.y=Math.atan2(x,z)
  if(opened&&target()!=='dresser')opened=false
  prompts()
  return Math.hypot(a-p.x,b-p.z)
 }
 return {enter,exit,use,update,room,camera,busy:act.busy,pose:act.pose,sleeping:act.sleeping,
  inside:()=>!!actor,editing:editor.editing}
}
