import * as T from 'three'
import {daylight,contactShade} from './daylight.ts'
import {previewStage} from './preview-stage.ts'
import {petModel} from './pet-model.ts'
import type {petTeams} from './pet-teams.ts'
import {petLooks,petNames,rosters,shopLook,type PetId,type PetLook,type WornLook} from '../world/pet-looks.ts'
import {shopSet} from './pet-model.ts'
import type {DragonAction} from './plaza-dragon.ts'

// One lazy preview context for the whole roster. The preview has its own
// pose, so turning a pet cannot steer it or disturb the walk animation.
function fittingRoom(){
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,22)
 daylight(scene,512)
 const models=new Map<PetId,ReturnType<typeof petModel>>()
 const icons=new Map<PetId,HTMLCanvasElement>()
 const turntable=new T.Group()
 scene.add(turntable)
 let pet:ReturnType<typeof petModel>,frame=0
 const stage=previewStage(480,480,{get:()=>turntable.rotation.y,set:turn})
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
  stage.render(scene,camera)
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
 function show(id:PetId,look:WornLook){
  select(id)
  const tall=shopLook(look)!==undefined||look==='bunny'||look==='acorn'||look==='star'
  if(id==='dragon')focus(tall?.94:.845,tall?1.15:1.08)
  else focus(tall?.8:.61,tall?1.02:.87)
  pet.dress(look)
  pet.move(performance.now()*.001,0,.04)
  turn(turntable.rotation.y)
 }
 function react(action:DragonAction){
  if('react' in pet)pet.react(action)
 }
 return {open,portrait,show,react,rotate:(delta:number)=>turn(turntable.rotation.y+delta)}
}

const swatches={
 acorn:'<path fill="#69ab6d" d="M18 6Q24 0 32 5Q27 13 18 9Z"/><path fill="#d98846" d="M6 17Q5 29 18 34Q31 29 30 17Z"/><path fill="#895638" d="M4 18Q3 10 15 7L16 3H20L21 7Q33 10 32 18Z"/><path fill="none" stroke="#ffe0a7" d="M10 14L13 11M16 14L19 11M22 14L25 11M11 22L13 26"/>',
 star:'<path fill="#575798" d="M8 12L17 5L26 11L34 30Q27 30 23 33L18 31L12 34Q9 30 2 30Z"/><path fill="#ffda65" d="M18 2L21 9L29 10L23 16L24 24L18 20L11 24L13 16L7 10L15 9Z"/>',
 sheep:'<path fill="#fff4ce" d="M8 27Q0 22 5 15Q3 8 11 7Q16 0 22 6Q30 5 30 13Q36 19 30 25Q27 33 20 30Q13 34 8 27Z"/><path fill="white" d="M11 22Q7 13 17 12Q27 12 25 22Q19 28 11 22ZM8 15Q0 11 1 17Q3 20 8 17ZM28 15Q36 11 35 17Q33 20 28 17Z"/>',
 bunny:'<path fill="#ff9db8" d="M9 15Q1 -1 10 2Q15 4 16 13H20Q25 -2 31 3Q34 7 27 16C40 37 -7 37 9 15Z"/><path fill="white" d="M10 24C9 15 27 15 26 24Q19 31 10 24Z"/>',
 base:'<path fill="#91d4c8" d="M13 6Q18 11 23 6L34 13L29 20L26 18V30H10V18L7 20L2 13Z"/><path fill="#fff8db" d="M14 6Q18 10 22 6Q22 12 18 12T14 6ZM18 16L23 21L18 25L13 21Z"/>'
}
export function petMirror(team:ReturnType<typeof petTeams>,active:()=>0|1,skillButton?:(id:PetId)=>HTMLButtonElement){
 let room:ReturnType<typeof fittingRoom>|undefined
 const selected:PetId[]=['boksul','park']
 return (host:HTMLElement)=>{
  const role=active(),closet=team.closets[role]
  const mirror=room??=fittingRoom()
  let id=selected[role]!
  host.innerHTML='<section aria-label="펫 옷장">'+
   '<div class="petPicker" role="group" aria-label="옷을 입힐 친구"></div>'+
   '<div class="petRack"><div class="petPreview"><div class="petStage"><div class="meadow" aria-hidden="true"></div>'+
   '<button aria-label="왼쪽으로 돌리기">‹</button><button aria-label="오른쪽으로 돌리기">›</button></div>'+
   '<div class="dragonCare" role="group" aria-label="용용이와 교감" hidden></div></div>'+
   '<div class="coatOptions"><h3></h3><output></output></div></div></section>'
  const picker=host.querySelector<HTMLElement>('.petPicker')!
  const stage=host.querySelector<HTMLElement>('.petStage')!
  const options=host.querySelector<HTMLElement>('.coatOptions')!
  const status=options.querySelector('output')!
  const heading=options.querySelector('h3')!
  const names={sheep:'양털 후드',bunny:'딸기 토끼옷',acorn:'도토리 탐험복',star:'별빛 망토',base:''}
  const care=host.querySelector<HTMLElement>('.dragonCare')!
  const feedback=document.createElement('output')
  feedback.setAttribute('aria-live','polite')
  const gestures=[
   ['pet','쓰다듬기','용용이가 눈을 살며시 감아요.','<path fill="#ff9789" d="M16 27C-9 11 9 0 16 10C23 0 41 11 16 27Z"/>'],
   ['snack','별 간식','별 간식을 오물오물!','<path fill="#ffce56" d="M16 2L21 11L30 13L23 20L24 29L16 25L8 29L9 20L2 13L11 11Z"/>'],
   ['play','놀아주기','용용이가 신나서 뛰어올라요!','<circle cx="16" cy="16" r="13" fill="#7ad1cb"/><path fill="#fff4c2" d="M7 7Q21 9 25 25Q10 23 7 7Z"/>']
  ] as const
  for(const [action,label,reply,icon] of gestures){
   const button=document.createElement('button')
   button.dataset.care=action
   button.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32" stroke="#71482e" stroke-width="1.6" stroke-linejoin="round">'+icon+'</svg>'+label
   button.onclick=()=>{
    if(id!=='dragon'||active()!==role)return
    mirror.react(action)
    team.dragonCare(role,action)
    feedback.textContent=reply
   }
   care.append(button)
  }
  care.append(feedback)
  for(const key of rosters[role]){
   const button=document.createElement('button')
   button.dataset.pet=key
   button.append(mirror.portrait(key),petNames[key])
   button.onclick=()=>{id=selected[role]=key;update()}
   picker.append(button)
  }
  for(const look of petLooks){
   const button=document.createElement('button')
   button.dataset.outfit=look
   button.innerHTML='<svg viewBox="0 0 36 36" aria-hidden="true" stroke="#835643" stroke-width="1.5" stroke-linejoin="round">'+swatches[look]+'</svg><span>'+names[look]+'</span>'
   button.onclick=()=>{
    if(closet.current(id)!==look||closet.temporary())team.change(role,id,look)
    update()
   }
   options.append(button)
  }
  // Sets from the pet shop hang behind the original looks.
  const rail=document.createElement('div');rail.className='shopRail';rail.style.cssText='display:contents';options.append(rail)
  let hung=''
  function hang(){
   const owned=team.rack()?.owned??[],key=owned.map(n=>shopSet(n)?.name??'').join()
   if(key===hung)return;hung=key
   rail.replaceChildren(...owned.flatMap(n=>{
    const set=shopSet(n);if(!set)return []
    const button=document.createElement('button');button.dataset.shopSet=String(n)
    const picture=set.picture();picture.style.cssText='width:48px;height:48px'
    const label=document.createElement('span');label.textContent=set.name;button.append(picture,label)
    button.onclick=()=>{team.wear(role,id,shopLook(closet.current(id))===n?undefined:n);update()}
    return [button]
   }))
  }
  const motion=document.createElement('select')
  motion.setAttribute('aria-label','용용이 이동 방식 (이 기기)')
  motion.style.gridColumn='1 / -1'
  motion.innerHTML='<option value="free">자유롭게 걷고 날기</option><option value="walk">걸어서 따라오기</option><option value="fly">날아서 따라오기</option>'
  motion.value=team.dragonMode(role)
  motion.onchange=()=>{
   const mode=motion.value
   if(id==='dragon'&&active()===role&&(mode==='free'||mode==='walk'||mode==='fly'))team.dragonMode(role,mode)
  }
  options.append(motion)
  mirror.open(stage)
  stage.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>mirror.rotate(i?Math.PI/4:-Math.PI/4))
  function update(){
   const look=closet.current(id),set=shopLook(look)
   hang()
   names.base=id==='plaza'||id==='boksul'||id==='park'?'분홍 잠옷':'기본 모습'
   heading.textContent=petNames[id]
   options.querySelector('[data-outfit=base] span')!.textContent=names.base
   for(const b of picker.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.pet===id))
   for(const b of options.querySelectorAll<HTMLButtonElement>('button[data-outfit]'))b.setAttribute('aria-pressed',String(b.dataset.outfit===look))
   for(const b of rail.querySelectorAll<HTMLButtonElement>('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.shopSet)===set))
   options.querySelector('[data-pet-skill]')?.remove()
   if(skillButton)options.append(skillButton(id))
   mirror.show(id,look)
   care.hidden=id!=='dragon'
   feedback.textContent='용용이에게 마음을 전해 보세요.'
   motion.hidden=id!=='dragon'
   const home=id==='plaza'?'광장':'산책'
   status.textContent=closet.temporary()?'이번 산책 동안만 입어요.':home+' · '+(set===undefined?names[look as PetLook]:shopSet(set)?.name??'몽실 펫 숍 옷')
  }
  update()
 }
}
