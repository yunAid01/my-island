import * as T from 'three'
import {group,box,oval,batch} from './toys.ts'
import {roomFurnishings} from './room-furnishings.ts'
import {roomEditor} from './room-editor.ts'
export function interior(scene:T.Scene,reset:()=>void,active:()=>number=()=>0){
 const room=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.1,60)
 const wall=group(room),wood=0x9a5331,cream=0xffefc8
 room.background=new T.Color(0x453333)
 const sun=new T.DirectionalLight(0xffe9c2,2)
 sun.position.set(4,8,4)
 room.add(sun,new T.HemisphereLight(0xfff7ec,0xffd5ba,1.8))
 for(const side of [-1,1]){
  box(wall,wood,5*side,4,0,.26,.16,8.1)
  box(wall,wood,side*2.6,2.25,-3.8,2.4,2.35,.13)
  for(const x of [-.51,.51])for(const y of [-.5,.5])
   box(wall,0x9de4eb,side*2.6+x,2.25+y,-3.7,.94,.91,.1)
 }
 box(wall,wood,0,4,-4,10.18,.16,.25)
 box(wall,wood,-3,.28,-1.7,2.7,.55,4)
 box(wall,cream,-3,.61,-1.7,2.62,.32,3.92)
 box(wall,0xfffbeb,-3,.89,-3,1.91,.35,.81)
 box(wall,wood,3,.6,-2.8,2.68,1.2,1.5)
 for(const i of [-1,0,1]){
  box(wall,0xd4834f,3,.6+i*.36,-2,2.5,.33,.1)
  oval(wall,cream,3,.6+i*.36,-1.89,.09)
 }
 box(wall,0x538f7b,0,.016,3.75,2,.032,.5)
 batch(wall)
 const upgrades=[0,1,2].map(i=>box(room,[0xbd4845,0x4187ae,0xe7b632][i]!,2.42+i*.34,1.52,-2.8,.28,.65+i*.09,.41))
 let actor:T.Group|undefined
 const outside=new T.Vector3(),hud=document.getElementById('game')!,button=document.getElementById('use')!
 const editor=roomEditor(hud,reset,roomFurnishings(room))
 function enter(root:T.Group,id:number,level:number){
  reset();actor=root;outside.copy(root.position)
  room.add(root);root.position.set(0,0,2.7);root.rotation.y=Math.PI
  editor.enter(active(),id)
  upgrades.forEach((o,i)=>o.visible=i<level)
  hud.classList.add('indoors');button.hidden=false;button.textContent='Space · 밖으로'
 }
 function exit(){
  if(!actor)return
  editor.exit()
  scene.add(actor);actor.position.copy(outside);actor.rotation.y=0;actor=undefined
  hud.classList.remove('indoors');reset()
 }
 let width=0,height=0,editing=false
 // Frame the live 3D room in the area left free by the editor, including
 // portrait phones where the controls sit below the scene.
 function frame(){
  if(width===innerWidth&&height===innerHeight&&editing===editor.editing())return
  width=innerWidth;height=innerHeight;editing=editor.editing()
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
  // Leave space for the two tall corners closest to the camera while
  // editing. Keep the original walking distance when the tray closes.
  const aspect=w/h
  const d=editing?Math.max(1.04,.48+1.065/aspect):Math.max(1,.84/aspect)
  camera.position.set(0,7*d,10*d);camera.lookAt(0,1,0)
 }
 function update(x:number,z:number,dt:number){
  frame()
  if(editing)return 0
  const p=actor!.position
  const u=T.MathUtils.clamp(p.x+x*dt*4,-4.3,4.3),v=T.MathUtils.clamp(p.z+z*dt*4,-3.2,3.48)
  const ok=(x:number,z:number)=>!(x< -1.19&&z<.76||x>1.22&&z< -1.55)
  const a=p.x,b=p.z
  if(ok(u,p.z))p.x=u
  if(ok(p.x,v))p.z=v
  if(x||z)actor!.rotation.y=Math.atan2(x,z)
  return Math.hypot(a-p.x,b-p.z)
 }
 return {enter,exit,update,room,camera,inside:()=>!!actor,editing:editor.editing}
}