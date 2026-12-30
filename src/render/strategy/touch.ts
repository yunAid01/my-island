import * as T from 'three'
import {nearest,type Ground} from './boards.ts'
import type {Marks} from './marks.ts'
import type {Body} from './mover.ts'

type Board={ground():Ground,bodies():Body[],marks():Marks|undefined,tap(i:number):void,drop(from:number,to:number):void,settle(b:Body):void}
// Fingers on the board: tap a piece and a place, or drag the piece there.
export function boardTouch(box:HTMLElement,camera:T.Camera,turn:T.Group,o:Board){
 let pull:{id:number,from:number,x:number,y:number,moved:boolean}|undefined
 const ray=new T.Raycaster(),point=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3()
 // The piece under a finger, or else the place on the board.
 function under(e:PointerEvent){
  const r=box.getBoundingClientRect();point.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(point,camera)
  const h=ray.intersectObjects(o.bodies().filter(b=>b.at>=0).map(b=>b.mesh),true)[0],i=h?o.bodies().findIndex(b=>b.mesh===h.object.parent):-1
  plane.constant=-o.ground().top
  const place=ray.ray.intersectPlane(plane,hit)?nearest(o.ground(),turn.worldToLocal(hit.clone()).x,turn.worldToLocal(hit.clone()).z):-1
  return {piece:i<0?-1:o.bodies()[i]!.at,place}
 }
 box.addEventListener('pointerdown',e=>{
  const m=o.marks();if(e.button||!m||(e.target as Element).closest('button'))return
  const u=under(e),open=(i:number)=>m.go.includes(i)||m.take.includes(i)
  // A tall piece must not hide the empty place behind it that I may go to.
  const i=open(u.place)?u.place:open(u.piece)?u.piece:u.piece>=0?u.piece:u.place
  if(i<0)return
  pull={id:e.pointerId,from:i,x:e.clientX,y:e.clientY,moved:false};box.setPointerCapture(e.pointerId);o.tap(i)
 })
 box.addEventListener('pointermove',e=>{
  if(pull?.id!==e.pointerId||o.marks()?.hold!==pull.from)return
  if(!pull.moved&&Math.hypot(e.clientX-pull.x,e.clientY-pull.y)<9)return
  pull.moved=true;under(e)
  const b=o.bodies().find(b=>b.at===pull!.from);if(!b||!ray.ray.intersectPlane(plane,hit))return
  const p=turn.worldToLocal(hit.clone());b.mesh.position.set(p.x,o.ground().top+.14,p.z)
 })
 const release=(e:PointerEvent,cancel:boolean)=>{
  if(pull?.id!==e.pointerId)return
  const was=pull;pull=undefined;if(!was.moved)return
  under(e);const b=o.bodies().find(b=>b.at===was.from),p=turn.worldToLocal(hit.clone()),i=nearest(o.ground(),p.x,p.z)
  if(!cancel&&i>=0&&i!==was.from)o.drop(was.from,i)
  if(b)o.settle(b)
 }
 box.addEventListener('pointerup',e=>release(e,false));box.addEventListener('pointercancel',e=>release(e,true))
 return {pulling:()=>!!pull?.moved}
}
