// The turning preview of a set.
import {applyAvatar} from '../player-avatar.ts'
import * as T from 'three'
import {clothes} from '../../world/player-clothes.ts'
import {seatRole} from '../island-storage.ts'
import {friend} from '../friends.ts'
import {guestStyle} from '../guest-style.ts'
import {dressPlayer} from '../player-clothes.ts'
import {daylight,contactShade} from '../daylight.ts'
import {previewStage} from '../preview-stage.ts'

// The fitting mirror has its own model and camera. It never dresses the live
// player during a preview and draws only when the selection or angle changes.
export function mirror(host:HTMLElement){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.47,1.47,1.47,-1.47,.05,16)
 daylight(scene,256)
 camera.position.set(0,2.05,6)
 camera.lookAt(0,1.17,0)
 const models=new Map<number,ReturnType<typeof friend>>()
 let player:ReturnType<typeof friend>,running=0
 const stage=previewStage(520,520,{get:()=>player.root.rotation.y,set:turn})
 function turn(yaw:number){
  player.root.rotation.y=yaw
  stage.render(scene,camera)
 }
 function show(owner:number,index:number,avatar?:string,hat?:number){
  stage.mount(host)
  const role=seatRole(owner)
  if(player)player.root.visible=false
  let next=models.get(role)
  if(!next){
   next=friend(scene,owner===1)
   if(role===2||role===3)guestStyle(next.root,role)
   contactShade(next.root,1.43)()
   models.set(role,next)
  }
  player=next
  player.root.visible=true
  applyAvatar(player.root,avatar)
  dressPlayer(player.root,index,hat)
  player.animate(.45,0,false)
  turn(-.14)
  // A dress that moves by itself keeps the mirror running while it is shown.
  cancelAnimationFrame(running)
  const live=()=>{if(!host.checkVisibility())return;stage.render(scene,camera);running=requestAnimationFrame(live)}
  if(clothes[index]?.ruby)running=requestAnimationFrame(live)
 }
 return {show,rotate:()=>turn(player.root.rotation.y+Math.PI/2)}
}
