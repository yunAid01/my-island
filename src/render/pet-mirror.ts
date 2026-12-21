import * as T from 'three'
import {daylight,contactShade} from './daylight.ts'
import {petModel} from './pet-model.ts'
import type {petTeams} from './pet-teams.ts'
import {petNames,rosters,type PetId,type PetLook} from '../world/pet-looks.ts'

// One lazy preview context for the whole roster. The preview has its own
// pose, so turning a pet cannot steer it or disturb the walk animation.
function fittingRoom(){
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,22)
 daylight(scene,512)
 const display=new T.WebGLRenderer({alpha:true,antialias:true})
 display.setSize(480,480,false)
 const canvas=display.domElement
 canvas.setAttribute('aria-hidden','true')
 const models=new Map<PetId,ReturnType<typeof petModel>>()
 const icons=new Map<PetId,HTMLCanvasElement>()
 const turntable=new T.Group()
 scene.add(turntable)
 let pet:ReturnType<typeof petModel>,from=0,start=0,drag=-1,frame=0
 function focus(height:number,half:number){
  camera.position.set(0,height+1.95,8)
  camera.lookAt(0,height,0)
  camera.zoom=1/half
  camera.updateProjectionMatrix()
 }
 function select(id:PetId){
  let next=models.get(id)
  if(!next){
   next=petModel(scene,id)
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
  display.render(scene,camera)
 }
 // Portraits use the original face even after a change of clothes, so
 // two pets in matching suits remain easy to distinguish in the picker.
 function portrait(id:PetId){
  let icon=icons.get(id)
  if(icon)return icon
  select(id)
  pet.dress('base')
  pet.move(.05,0,.04)
  focus(id==='dragon'?.715:.62,id==='dragon'?.795:.69)
  turn(0)
  icon=document.createElement('canvas')
  icon.width=icon.height=104
  icon.setAttribute('aria-hidden','true')
  icon.getContext('2d')!.drawImage(canvas,0,0,104,104)
  icons.set(id,icon)
  return icon
 }
 canvas.onpointerdown=e=>{
  if(drag!==-1)return
  from=turntable.rotation.y;start=e.clientX;drag=e.pointerId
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
  turntable.rotation.y=0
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
 function show(id:PetId,look:PetLook){
  select(id)
  const bunny=look==='bunny',dragon=id==='dragon'
  focus(dragon?(bunny?.86:.76):bunny?.8:.61,bunny?(dragon?1.12:1.02):dragon?1.026:.87)
  pet.dress(look)
  pet.move(performance.now()*.001,0,.04)
  turn(turntable.rotation.y)
 }
 return {open,portrait,show,rotate:(delta:number)=>turn(turntable.rotation.y+delta)}
}

const swatches={
 sheep:'<path fill="#fff4ce" d="M8 27Q0 22 5 15Q3 8 11 7Q16 0 22 6Q30 5 30 13Q36 19 30 25Q27 33 20 30Q13 34 8 27Z"/><path fill="white" d="M11 22Q7 13 17 12Q27 12 25 22Q19 28 11 22ZM8 15Q0 11 1 17Q3 20 8 17ZM28 15Q36 11 35 17Q33 20 28 17Z"/>',
 bunny:'<path fill="#ff9db8" d="M9 15Q1 -1 10 2Q15 4 16 13H20Q25 -2 31 3Q34 7 27 16C40 37 -7 37 9 15Z"/><path fill="white" d="M10 24C9 15 27 15 26 24Q19 31 10 24Z"/>',
 base:'<path fill="#91d4c8" d="M13 6Q18 11 23 6L34 13L29 20L26 18V30H10V18L7 20L2 13Z"/><path fill="#fff8db" d="M14 6Q18 10 22 6Q22 12 18 12T14 6ZM18 16L23 21L18 25L13 21Z"/>'
}
export function petMirror(team:ReturnType<typeof petTeams>,active:()=>0|1){
 let room:ReturnType<typeof fittingRoom>|undefined
 const selected:PetId[]=['boksul','park']
 return (host:HTMLElement)=>{
  const role=active(),closet=team.closets[role]
  const mirror=room??=fittingRoom()
  let id=selected[role]!
  host.innerHTML='<section aria-label="펫 옷장">'+
   '<div class="petPicker" role="group" aria-label="옷을 입힐 친구"></div>'+
   '<div class="petRack"><div class="petStage"><div class="meadow" aria-hidden="true"></div>'+
   '<button aria-label="왼쪽으로 돌리기">‹</button><button aria-label="오른쪽으로 돌리기">›</button></div>'+
   '<div class="coatOptions"><h3></h3><output></output></div></div></section>'
  const picker=host.querySelector<HTMLElement>('.petPicker')!
  const stage=host.querySelector<HTMLElement>('.petStage')!
  const options=host.querySelector<HTMLElement>('.coatOptions')!
  const status=options.querySelector('output')!
  const heading=options.querySelector('h3')!
  const names={sheep:'양털 후드',bunny:'딸기 토끼옷',base:''}
  for(const key of rosters[role]){
   const button=document.createElement('button')
   button.dataset.pet=key
   button.append(mirror.portrait(key),petNames[key])
   button.onclick=()=>{id=selected[role]=key;update()}
   picker.append(button)
  }
  for(const look of ['sheep','bunny','base'] as const){
   const button=document.createElement('button')
   button.dataset.outfit=look
   button.innerHTML='<svg viewBox="0 0 36 36" aria-hidden="true" stroke="#835643" stroke-width="1.5" stroke-linejoin="round">'+swatches[look]+'</svg><span>'+names[look]+'</span>'
   button.onclick=()=>{
    if(closet.current(id)!==look||closet.temporary())team.change(role,id,look)
    update()
   }
   options.append(button)
  }
  const motion=document.createElement('select')
  motion.setAttribute('aria-label','용용이 이동 방식 (이 기기)')
  motion.style.gridColumn='1 / -1'
  motion.innerHTML='<option value="free">자유롭게 걷고 날기</option><option value="walk">걸어서 따라오기</option><option value="fly">날아서 따라오기</option>'
  motion.value=team.dragonMode()
  motion.onchange=()=>{
   const mode=motion.value
   if(id==='dragon'&&(mode==='free'||mode==='walk'||mode==='fly'))team.dragonMode(mode)
  }
  options.append(motion)
  mirror.open(stage)
  stage.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>mirror.rotate(i?Math.PI/4:-Math.PI/4))
  function update(){
   const look=closet.current(id)
   names.base=id==='plaza'||id==='boksul'||id==='park'?'분홍 잠옷':'기본 모습'
   heading.textContent=petNames[id]
   options.querySelector('[data-outfit=base] span')!.textContent=names.base
   for(const b of picker.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.pet===id))
   for(const b of options.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.outfit===look))
   mirror.show(id,look)
   motion.hidden=id!=='dragon'
   const home=id==='plaza'?'광장':'산책'
   status.textContent=closet.temporary()?'이번 산책 동안만 입어요.':home+' · '+names[look]
  }
  update()
 }
}
