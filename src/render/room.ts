import * as T from 'three'
import {housePlan} from '../world/house-plan.ts'
import {roomLayout} from './room-layout.ts'
import {roomEditor} from './room-editor.ts'
import {residentHome} from './resident-home.ts'
import type {neighborModel} from './neighbor-model.ts'
export function interior(scene:T.Scene,reset:()=>void,active:()=>number=()=>0){
 const room=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.1,140)
 room.background=new T.Color(0x453333)
 const sun=new T.DirectionalLight(0xffe9c2,2)
 sun.position.set(4,8,4)
 room.add(sun,new T.HemisphereLight(0xfff7ec,0xffd5ba,1.8))
 const layouts=new Map<number,ReturnType<typeof roomLayout>>()
 const homes=new Map<string,ReturnType<typeof residentHome>>()
 let visit:ReturnType<ReturnType<typeof residentHome>['welcome']>|undefined
 let layout:ReturnType<typeof roomLayout>
 let actor:T.Group|undefined
 const outside=new T.Vector3(),hud=document.getElementById('game')!,button=document.getElementById('use')!
 const editor=roomEditor(hud,reset,d=>layout.paint(d))
 const plaque=document.createElement('div')
 plaque.id='residentHome'
 plaque.hidden=true
 hud.append(plaque)
 function arrive(root:T.Group,place:ReturnType<typeof roomLayout>){
  reset();actor=root;outside.copy(root.position);layout=place
  width=0
  room.add(layout.root,root);root.position.set(0,0,layout.plan.entry);root.rotation.y=Math.PI
  hud.classList.add('indoors');button.hidden=false;button.textContent='Space · 밖으로'
 }
 function enter(root:T.Group,id:number,level:number){
  if(actor)return
  const place=layouts.get(level)??roomLayout(housePlan(level))
  layouts.set(level,place)
  arrive(root,place)
  editor.enter(active(),id)
 }
 function visitHome(root:T.Group,host:ReturnType<typeof neighborModel>,id:string,name:string){
  if(actor)return
  const place=homes.get(id)??residentHome(id)
  homes.set(id,place)
  arrive(root,place)
  visit=place.welcome(host)
  plaque.textContent=name+'의 집 · '+place.theme
  plaque.hidden=false
  button.textContent='집 나가기'
 }
 function exit(){
  if(!actor)return
  if(visit){visit.leave();visit=undefined;plaque.hidden=true}
  else editor.exit()
  layout.root.removeFromParent()
  scene.add(actor);actor.position.copy(outside);actor.rotation.y=0;actor=undefined
  hud.classList.remove('indoors');reset()
 }
 let width=0,height=0,editing=false,pan=0,clock=0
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
  // Fit the nearest upper corners while decorating. On narrow screens,
  // follow the walker across the room so they stay large enough to see.
  const plan=layout.plan
  const slope=Math.tan(camera.fov*Math.PI/360)*w/h
  const near=.4*plan.depth+1.8
  const distance=Math.max(5+plan.depth,near+Math.min(editing?Infinity:15,(plan.width/2+.35)/slope))
  pan=editing?0:Math.max(0,plan.width/2+.35-slope*(distance-near))
  camera.position.set(0,1+.6*distance,.8*distance);camera.lookAt(0,1,0)
 }
 function update(x:number,z:number,dt:number){
  frame()
  clock+=dt
  layout.animate?.(clock)
  if(editing)return 0
  const p=actor!.position
  const {left,near,far}=layout.plan
  const clear=visit?.clear??layout.plan.clear
  const u=T.MathUtils.clamp(p.x+x*dt*4,left,-left),v=T.MathUtils.clamp(p.z+z*dt*4,far,near)
  const a=p.x,b=p.z
  if(clear(u,p.z))p.x=u
  if(clear(p.x,v))p.z=v
  visit?.tick(dt,p)
  camera.position.x=T.MathUtils.clamp(p.x,-pan,pan)
  if(x||z)actor!.rotation.y=Math.atan2(x,z)
  return Math.hypot(a-p.x,b-p.z)
 }
 return {enter,visitHome,exit,update,room,camera,inside:()=>!!actor,editing:editor.editing}
}
