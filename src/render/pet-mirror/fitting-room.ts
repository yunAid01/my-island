import * as T from 'three'
import {daylight,contactShade} from '../sky/daylight.ts'
import {previewStage} from '../draw/preview-stage.ts'
import {companionModel} from '../travel/travel-pet-follow.ts'
import {isNewcomer,shopLook,type DressId,type WornLook} from '../../world/pets/pet-looks.ts'
import {newcomersHere,newcomersReady} from '../pets/newcomers/model.ts'
import type {DragonAction} from '../plaza/plaza-dragon.ts'

// One lazy preview context for the whole roster. The preview has its own
// pose, so turning a pet cannot steer it or disturb the walk animation.
export function fittingRoom(){
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,22)
 daylight(scene,512)
 const models=new Map<DressId,ReturnType<typeof companionModel>>()
 const icons=new Map<DressId,HTMLCanvasElement>()
 const turntable=new T.Group()
 scene.add(turntable)
 let pet:ReturnType<typeof companionModel>,frame=0,last:[DressId,WornLook]|undefined
 const stage=previewStage(480,480,{get:()=>turntable.rotation.y,set:turn})
 function focus(height:number,half:number){
  camera.position.set(0,height+1.95,8)
  camera.lookAt(0,height,0)
  camera.zoom=1/half
  camera.updateProjectionMatrix()
 }
 function select(id:DressId){
  let next=models.get(id)
  if(!next){
   next=companionModel(scene,id)
   contactShade(next.root,1.3)()
   models.set(id,next)
  }
  if(next!==pet){
   turntable.clear()
   turntable.add(next.root)
   pet=next
   turntable.rotation.y=0
  }
 }
 function turn(angle:number){
  turntable.rotation.y=angle
  stage.render(scene,camera)
 }
 // A newcomer's shapes may still be on their way: its picture is filled in when they arrive.
 function later(id:DressId){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=104;icons.set(id,canvas)
  void newcomersReady().then(()=>{
   const kept=last;icons.delete(id)
   const drawn=portrait(id);canvas.width=drawn.width;canvas.height=drawn.height;canvas.getContext('2d')?.drawImage(drawn,0,0);icons.set(id,canvas)
   if(kept)show(...kept)
  },()=>icons.delete(id))
  return canvas
 }
 // Portraits use the original face even after a change of clothes, so
 // two pets in matching suits remain easy to distinguish in the picker.
 function portrait(id:DressId){
  let icon=icons.get(id)
  if(icon)return icon
  if(id!=='siru'&&isNewcomer(id)&&!newcomersHere())return later(id)
  select(id)
  pet.dress('base')
  pet.move(.05,0,.04)
  focus(id==='siru'?.86:id==='tosil'?.79:id==='dragon'?.715:.62,id==='siru'?.98:id==='tosil'?.86:id==='dragon'?.795:.69)
  turn(0)
  icon=stage.snapshot(104)
  icons.set(id,icon)
  return icon
 }
 function open(host:HTMLElement){
  stage.mount(host)
  turntable.rotation.y=0
  cancelAnimationFrame(frame)
  let last=0
  function idle(ms:number){
   if(!stage.canvas.closest('dialog[open]'))return
   if(ms-last>=40){
    pet.move(ms*.001,0,Math.min(.08,(ms-last)*.001))
    stage.render(scene,camera)
    last=ms
   }
   frame=requestAnimationFrame(idle)
  }
  frame=requestAnimationFrame(idle)
 }
 function show(id:DressId,look:WornLook){
  last=[id,look];select(id)
  const tall=shopLook(look)!==undefined||look==='bunny'||look==='acorn'||look==='star'
  if(id==='dragon')focus(tall?.94:.845,tall?1.15:1.08)
  else if(id==='siru')focus(tall?.98:.88,tall?1.22:1.1)
  else if(id==='tosil')focus(.79,1.06)
  else focus(tall?.8:.61,tall?1.02:.87)
  pet.dress(look)
  pet.move(performance.now()*.001,0,.04)
  turn(turntable.rotation.y)
 }
 function react(action:DragonAction){
  pet.react?.(action)
 }
 return {open,portrait,show,react,rotate:(delta:number)=>turn(turntable.rotation.y+delta)}
}
