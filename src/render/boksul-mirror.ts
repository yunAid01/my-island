import * as T from 'three'
import {walker} from './walker.ts'
import {daylight,contactShade} from './daylight.ts'
import type {boksulCloset} from './boksul-closet.ts'
import type {BoksulLook} from '../world/boksul.ts'

// Allocate the small preview only on the first visit. Its pose and orientation
// never affect Boksul's position, stride or heading in the island scene.
function fittingRoom(){
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-.89,.89,.89,-.89,.01,22)
 camera.position.set(0,2.58,8)
 camera.lookAt(0,.61,0)
 daylight(scene,512)
 const pet=walker(scene,'pajamas',false,true)
 contactShade(pet.root,1.3)()
 const display=new T.WebGLRenderer({alpha:true,antialias:true})
 display.setSize(500,500,false)
 const canvas=display.domElement
 canvas.setAttribute('aria-hidden','true')
 let yaw=0,from=0,start=0,drag=-1,frame=0
 function turn(angle:number){
  yaw=angle
  pet.root.rotation.y=yaw
  display.render(scene,camera)
 }
 canvas.onpointerdown=e=>{
  if(drag!==-1)return
  from=yaw;start=e.clientX;drag=e.pointerId
  canvas.setPointerCapture(drag)
 }
 canvas.onpointermove=e=>{
  if(drag!==e.pointerId)return
  turn(from+(e.clientX-start)*Math.PI*2/canvas.clientWidth)
 }
 canvas.onlostpointercapture=()=>{drag=-1}
 function open(host:HTMLElement){
  host.append(canvas)
  drag=-1
  turn(0)
  cancelAnimationFrame(frame)
  let last=0
  function idle(ms:number){
   if(!canvas.closest('dialog[open]'))return
   if(ms-last>=40){
    pet.move(ms*.001,0,Math.min(.08,(ms-last)*.001))
    display.render(scene,camera)
    last=ms
   }
   frame=requestAnimationFrame(idle)
  }
  frame=requestAnimationFrame(idle)
 }
 function dress(look:BoksulLook){
  pet.dress(look)
  pet.move(performance.now()*.001,0,.04)
  turn(yaw)
 }
 return {open,dress,rotate:(delta:number)=>turn(yaw+delta)}
}

export function boksulMirror(closet:ReturnType<typeof boksulCloset>,apply:(look:BoksulLook)=>void){
 let room:ReturnType<typeof fittingRoom>|undefined
 return (host:HTMLElement)=>{
  host.innerHTML='<section class="boksulRack" aria-label="복슬이 옷장">'+
   '<div class="boksulStage"><div class="meadow" aria-hidden="true"></div>'+
   '<button aria-label="왼쪽으로 돌리기">‹</button><button aria-label="오른쪽으로 돌리기">›</button></div>'+
   '<div class="coatOptions"><h3>복슬이 옷장</h3><output></output>'+
   '<button data-boksul="sheep"><i aria-hidden="true"></i>양털 후드</button>'+
   '<button data-boksul="pajamas"><i aria-hidden="true"></i>분홍 잠옷</button></div></section>'
  const stage=host.querySelector<HTMLElement>('.boksulStage')!
  const status=host.querySelector('output')!
  const options=host.querySelectorAll<HTMLButtonElement>('[data-boksul]')
  const arrows=stage.querySelectorAll('button')
  const mirror=room??=fittingRoom()
  mirror.open(stage)
  arrows.forEach((el,i)=>el.onclick=()=>mirror.rotate(i?Math.PI/4:-Math.PI/4))
  function update(saved:boolean){
   const look=closet.current()
   for(const b of options)b.setAttribute('aria-pressed',String(b.dataset.boksul===look))
   mirror.dress(look)
   status.textContent=saved?(look==='sheep'?'양털 후드':'분홍 잠옷')+' 착용 중':'이번 산책 동안만 입어요.'
  }
  for(const button of options)button.onclick=()=>{
   const look=button.dataset.boksul as BoksulLook
   const saved=closet.choose(look)
   apply(look)
   update(saved)
  }
  update(true)
 }
}
