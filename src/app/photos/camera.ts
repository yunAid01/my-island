import * as T from 'three'
import {photoTripod} from '../../render/icons/photo-props.ts'
import {jpeg} from '../../render/photos/compose.ts'
import {viewfinder} from '../../render/photos/viewfinder.ts'
import {countdown,photoSite} from '../../world/photo-album.ts'
import {imageMax,thumbMax} from '../../world/photos/album.js'
import {aimAt,direction,lensHeight,photoLong,screenAngle,throughLens,turnAim,zoomAim,type Aim} from '../../world/photos/lens.ts'
import type {PhotoContext} from './index.ts'
import type {InteractionAction} from '../input/island-keyboard.ts'

type Shot={id:string,taken:number,place:string,image:string,thumb:string}
type Context=PhotoContext&{album:()=>void,busy:()=>boolean,full:()=>Promise<boolean>,keep:(photo:Shot)=>Promise<void>}
// A camera you set up yourself: put the tripod down, look through it, walk into
// the picture and let it count to three. There is one, and it stays where it is
// put until it is picked up or its owner leaves the island.
export function tripodCamera(o:Context){
 const tripod=photoTripod(),lens=new T.PerspectiveCamera(46,1,.12,420);o.scene.add(tripod)
 let aim:Aim={yaw:0,pitch:0,view:44},at='',looking=false,tall=innerHeight>innerWidth,deadline=0,asking=false,size=''
 const where=()=>{const {id,seed}=o.place();return id+'/'+seed}
 const eye=()=>({x:tripod.position.x,y:tripod.position.y+lensHeight,z:tripod.position.z})
 const finder=viewfinder(o.hud,{shoot,zoom:by=>{aim=zoomAim(aim,by)},tall:()=>{tall=!tall},pose:o.pose,wave:()=>{o.wave();face()},album:o.album,away:pack,step:()=>look(false)})
 function look(on:boolean){looking=on&&!!at;deadline=0;o.reset();finder.show(looking)}
 function pack(){look(false);at='';tripod.visible=false}
 function set(){
  if(!o.free())return
  const p=o.player(),site=photoSite(p.position.x,p.position.z,p.rotation.y,o.ground)
  if(!site)return o.notice('카메라 다리가 흔들려. 평평하고 탁 트인 곳에 세워 줘.')
  tripod.position.set(site.x,site.y,site.z);at=where()
  aim=aimAt(eye(),{x:p.position.x,y:p.position.y+.95,z:p.position.z},58)
  tall=innerHeight>innerWidth;look(true);face()
  o.notice('카메라를 세웠어! 화면을 끌면 렌즈가 돌아가.')
 }
 // People look at the camera unless they are walking.
 function face(){const p=o.player();p.rotation.y=Math.atan2(tripod.position.x-p.position.x,tripod.position.z-p.position.z)}
 function shoot(){
  if(!looking||asking||o.busy())return
  if(deadline){deadline=0;return}
  asking=true
  void o.full().then(full=>{
   asking=false
   if(full)return o.notice('사진첩이 가득 찼어. 사진첩에서 한 장 지우고 찍어 줘.')
   if(looking){deadline=performance.now()+3000;face()}
  })
 }
 function fit(){
  const w=o.view.clientWidth||innerWidth,h=o.view.clientHeight||innerHeight,box=finder.box(tall),key=[w,h,tall,aim.view].join()
  if(key!==size){
   size=key;lens.aspect=w/h;lens.fov=screenAngle(aim.view,h,box)
   // The photo sits above the buttons, so the middle of the lens moves up with it.
   lens.setViewOffset(w,h,(w/2-box.left-box.width/2),(h/2-box.top-box.height/2),w,h)
  }
  const e=eye(),d=direction(aim);lens.position.set(e.x,e.y,e.z);lens.lookAt(e.x+d.x,e.y+d.y,e.z+d.z)
  return box
 }
 function take(){
  const {renderer}=o,box=fit(),canvas=renderer.domElement,before=renderer.getPixelRatio(),long=Math.max(box.width,box.height)
  // One sharper frame for the photo alone; the screen gets its own size back at once.
  const ratio=Math.max(before,Math.min(3,photoLong/long)),out=document.createElement('canvas'),small=document.createElement('canvas')
  try{
   if(ratio!==before)renderer.setPixelRatio(ratio)
   o.drawWorld(lens)
   const k=canvas.width/(o.view.clientWidth||innerWidth),s=Math.min(1,photoLong/(long*k))
   out.width=Math.round(box.width*k*s);out.height=Math.round(box.height*k*s)
   out.getContext('2d')!.drawImage(canvas,box.left*k,box.top*k,box.width*k,box.height*k,0,0,out.width,out.height)
  }finally{if(ratio!==before){renderer.setPixelRatio(before);o.drawWorld(lens)}}
  const t=380/Math.max(out.width,out.height);small.width=Math.round(out.width*t);small.height=Math.round(out.height*t)
  small.getContext('2d')!.drawImage(out,0,0,small.width,small.height)
  return {id:crypto.randomUUID(),taken:Date.now(),place:o.place().id,image:jpeg(out,imageMax),thumb:jpeg(small,thumbMax,.8)}
 }
 // Dragging the picture turns the camera; two fingers or the wheel zoom.
 const fingers=new Map<number,{x:number,y:number}>(),swallow=(e:Event)=>{e.stopImmediatePropagation()}
 const gap=()=>{const [a,b]=[...fingers.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
 o.view.addEventListener('pointerdown',e=>{if(!looking)return;swallow(e);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});(e.target as Element).setPointerCapture?.(e.pointerId)},true)
 o.view.addEventListener('pointermove',e=>{
  const was=fingers.get(e.pointerId);if(!looking||!was)return
  swallow(e);const before=gap();fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(fingers.size>1){const after=gap();if(before>10&&after>10)aim=zoomAim(aim,after/before);return}
  const per=lens.fov*Math.PI/180/(o.view.clientHeight||innerHeight);aim=turnAim(aim,(e.clientX-was.x)*per,(e.clientY-was.y)*per)
 },true)
 for(const type of ['pointerup','pointercancel','lostpointercapture'] as const)o.view.addEventListener(type,e=>{if(fingers.delete(e.pointerId)&&looking)swallow(e)},true)
 for(const type of ['click','dblclick'] as const)o.view.addEventListener(type,e=>{if(looking)swallow(e)},true)
 o.view.addEventListener('wheel',e=>{if(!looking)return;swallow(e);e.preventDefault();aim=zoomAim(aim,Math.exp(-e.deltaY*.0011))},{capture:true,passive:false})
 addEventListener('keydown',e=>{
  if(!looking||document.querySelector('dialog[open]')||!['Space','Escape','KeyF','Enter'].includes(e.code))return
  e.preventDefault();swallow(e);if(e.repeat)return
  if(e.code==='Escape'){if(deadline)deadline=0;else look(false)}else if(e.code!=='KeyF')shoot()
 },true)
 return {
  set(){if(at===where()&&at){if(o.free())look(true)}else set()},
  framing:()=>looking,
  /** The lens in use, or the game's own camera when nobody looks through it. */
  view<C extends T.Camera>(usual:C):C|T.PerspectiveCamera{if(!looking)return usual;fit();return lens},
  steer:(input:{x:number,z:number})=>looking?throughLens(input,aim.yaw):input,
  nearby(x:number,z:number):InteractionAction|undefined{
   if(!at||looking||at!==where()||Math.hypot(x-tripod.position.x,z-tripod.position.z)>1.9)return
   return {label:'카메라 들여다보기',run:()=>look(true)}
  },
  afterFrame(){
   if(!at)return
   // Leaving the island packs the camera; anything else that takes the screen just closes the finder.
   if(at!==where())return pack()
   if(looking&&!o.free()&&!document.querySelector('dialog[open]'))look(false)
   tripod.visible=!looking;tripod.rotation.y=aim.yaw
   if(!looking)return
   const n=deadline?countdown(deadline,performance.now()):0;finder.draw(tall,deadline?String(n||''):'')
   if(!deadline||n)return
   deadline=0
   try{const photo=take();finder.click();void o.keep(photo).catch(()=>o.notice('사진을 담지 못했어. 연결을 확인하고 한 번 더 찍어 줘.'))}
   catch{o.notice('사진이 흔들렸어. 한 번 더 찍어 볼까?')}
  }
 }
}
