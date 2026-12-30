import * as T from 'three'
import type {RoomPiece} from '../../world/furniture/furniture.ts'
import {pieceKey} from '../../world/furniture/furniture.ts'

export type HandView={camera:T.PerspectiveCamera,models:()=>ReadonlyMap<number,T.Group>}
type Table={pieces:()=>RoomPiece[]|undefined,choose:(p?:RoomPiece)=>void,hold:(from:RoomPiece,to:RoomPiece,done:boolean)=>void}
// Furniture under a finger in the room itself: press to choose it, slide to
// carry it. The room is everything on the screen that the panel leaves free.
export function roomHand(panel:HTMLDialogElement,view:HandView,table:Table){
 const ray=new T.Raycaster(),point=new T.Vector2(),floor=new T.Plane(new T.Vector3(0,1,0),0),spot=new T.Vector3()
 let held:{key:number,dx:number,dz:number,x:number,y:number,moved:boolean}|undefined
 const aim=(e:PointerEvent)=>ray.setFromCamera(point.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),view.camera)
 const own=(key:number)=>{const all=table.pieces();return all?.find(p=>pieceKey(all,p)===key)}
 function under(e:PointerEvent){
  aim(e)
  let best:number|undefined,near=Infinity
  for(const [key,model] of view.models())if(model.visible&&own(key)){const hit=ray.intersectObject(model,true)[0];if(hit&&hit.distance<near){near=hit.distance;best=key}}
  return best
 }
 function go(e:PointerEvent,done:boolean){
  const p=held&&own(held.key)
  if(!held||!p)return
  aim(e)
  if(ray.ray.intersectPlane(floor,spot))table.hold(p,{...p,x:spot.x+held.dx,z:spot.z+held.dz},done)
 }
 panel.addEventListener('pointerdown',e=>{
  const all=table.pieces(),r=panel.getBoundingClientRect()
  if(!all||e.target!==panel||e.button||e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)return
  const key=under(e),p=key===undefined?undefined:own(key)
  table.choose(p)
  if(!p||!ray.ray.intersectPlane(floor,spot))return
  held={key:key!,dx:p.x-spot.x,dz:p.z-spot.z,x:e.clientX,y:e.clientY,moved:false}
  panel.setPointerCapture(e.pointerId);e.preventDefault()
 })
 panel.addEventListener('pointermove',e=>{
  if(!held)return
  held.moved||=Math.hypot(e.clientX-held.x,e.clientY-held.y)>5
  if(held.moved)go(e,false)
 })
 panel.addEventListener('pointerup',e=>{if(held?.moved)go(e,true);held=undefined})
 panel.addEventListener('pointercancel',()=>{const p=held&&own(held.key);held=undefined;if(p)table.choose(p)})
}
