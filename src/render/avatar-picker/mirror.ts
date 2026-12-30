import * as T from 'three'
import {friend} from '../people/friends.ts'
import {guestStyle} from '../people/guest-style.ts'
import {applyAvatar} from '../people/player-avatar.ts'
import {seatRole} from '../online/island-storage.ts'
import {daylight,contactShade} from '../sky/daylight.ts'
import {previewStage,type PreviewMount} from '../draw/preview-stage.ts'
export type Seat=0|1

// A single off-player scene supplies both the portraits and the turnable preview.
export function mirror(host:HTMLElement){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,18)
 const actors=new Map<number,ReturnType<typeof friend>>()
 const portraits=new Map<string,HTMLCanvasElement>()
 let actor:ReturnType<typeof friend>
 // Mobile browsers may refuse another WebGL context. Keep selection usable.
 let stage:PreviewMount
 try{stage=previewStage(464,464,{get:()=>actor.root.rotation.y,set:turn})}
 catch{return}
 daylight(scene,256)
 function draw(owner:Seat,look:string|undefined,portrait:boolean){
  const role=seatRole(owner)
  if(actor)actor.root.visible=false
  let next=actors.get(role)
  if(!next){
   next=friend(scene,owner===1)
   if(role===2||role===3)guestStyle(next.root,role)
   contactShade(next.root,1.43)()
   actors.set(role,next)
  }
  actor=next
  actor.root.visible=true
  applyAvatar(actor.root,look)
  actor.animate(.5,0,false)
  const focus=portrait?1.31:1.115
  camera.position.set(0,focus+1.1,6)
  camera.lookAt(0,focus,0)
  camera.zoom=1/(portrait?1.06:1.33)
  camera.updateProjectionMatrix()
  turn(portrait?0:-.16)
 }
 function turn(yaw:number){
  actor.root.rotation.y=yaw
  stage.render(scene,camera)
 }
 function portrait(owner:Seat,look:string|undefined){
  const id=seatRole(owner)+'-'+look
  let img=portraits.get(id)
  if(!img){
   draw(owner,look,true)
   img=stage.snapshot(164)
   portraits.set(id,img)
  }
  return img
 }
 return {portrait,show:(owner:Seat,look:string|undefined)=>{stage.mount(host,'prepend');draw(owner,look,false)},rotate:()=>turn(actor.root.rotation.y+Math.PI/2)}
}
