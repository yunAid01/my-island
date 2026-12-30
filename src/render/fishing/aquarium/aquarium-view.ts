import {islandStorage,seatNames} from '../../online/island-storage.ts'
import type {WebGLRenderer} from 'three'
import type {CatchRow} from '../../../world/wardrobe/bag.ts'
import {choices,tankDesign,tankKey,cycleDesign,type Feature} from '../../../world/fishing/aquarium/aquarium-design.ts'
import {oceanGallery} from './aquarium-gallery.ts'
import {aquariumName} from '../../../world/fishing/aquarium/aquarium-project.ts'

const skin=`
body:has(#fishBook.oceanView[open]) :is(#game>:not(#view),.speech){visibility:hidden!important}
#fishBook.oceanView{margin:0;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;border-radius:0;background:transparent;box-shadow:none;animation:none;color:#fff9e2;text-shadow:0 2px 5px #04244277;touch-action:none;user-select:none}
#fishBook.oceanView::backdrop{background:linear-gradient(#08204477,transparent 24%,transparent 72%,#0324438c);backdrop-filter:none}
#fishBook.oceanView button{font:700 14px system-ui;color:#073d51;padding:0 16px;background:#fff8df;min-height:44px;box-shadow:0 3px 0 #082b4350;letter-spacing:-.04em;touch-action:manipulation}
#fishBook .oceanSummary{padding:max(14px,env(safe-area-inset-top)) 4vw 0;display:flex;align-items:center;justify-content:space-between;gap:10px}
#fishBook .oceanSummary h2{color:inherit;font-size:clamp(19px,2.3vw,29px);margin-bottom:5px}
#fishBook .oceanSummary span{font-size:14px}
#fishBook .oceanSpace{flex:1;cursor:grab;touch-action:none}
#fishBook .oceanSpace:active{cursor:grabbing}
#fishBook .oceanDock{align-self:center;width:min(96%,590px);padding-bottom:max(12px,env(safe-area-inset-bottom));text-align:center}
#fishBook .oceanOptions{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;border-radius:22px;padding:5px;background:#072b46da;box-shadow:0 0 0 1px #e2ffff45}
#fishBook .oceanOptions button{background:#0c4974;color:#fffcec;min-height:60px;padding:6px 2px;border-radius:13px;box-shadow:none;font-size:15px;line-height:1.15}
#fishBook .oceanOptions button:hover{background:#18648e}
#fishBook .oceanOptions button:active{background:#187b97}
#fishBook .oceanOptions small{display:block;color:#8debe6;font-size:12px;margin-bottom:5px}
#fishBook .oceanDock p{display:inline-block;padding:5px 12px;margin:6px 0;background:#063359b8;font-size:13px;border-radius:20px;line-height:1.2}
#fishBook .oceanFocus{align-self:center;position:absolute;top:13%;display:flex;align-items:center;gap:8px;background:#063359cb;padding:3px;border-radius:30px;font-size:13px}
#fishBook .oceanFocus[hidden]{display:none}
#fishBook .oceanFocus button{min-height:38px;width:38px;font-size:22px;padding:0}
@media(max-width:540px){
 #fishBook .oceanSummary span{font-size:12px}
 #fishBook .oceanSummary button{font-size:13px;padding:0 12px}
 #fishBook .oceanOptions button{font-size:clamp(11px,3.35vw,15px)}
 #fishBook .oceanDock p{font-size:12px}
 #fishBook .oceanFocus{top:max(15%,90px)}
}
@media(max-height:510px){
 #fishBook .oceanSummary{padding:5px 12px 0}
 #fishBook .oceanSummary h2{font-size:16px;margin:0}
 #fishBook .oceanSummary span{font-size:11px}
 #fishBook .oceanOptions button{min-height:40px;line-height:1;font-size:13px}
 #fishBook .oceanOptions small{font-size:10px;margin-bottom:2px}
 #fishBook .oceanDock{padding-bottom:4px}
 #fishBook .oceanDock p{font-size:11px;padding:3px 8px;margin:3px 0}
 #fishBook .oceanFocus{font-size:11px;top:6px;left:52%;transform:translateX(-50%)}
}
`
const labels:Record<Feature,string>={light:'조명',decor:'장식',garden:'수초',place:'장식 위치'}

export function aquariumView(modal:HTMLDialogElement,back:()=>void,level=()=>0){
 let room:ReturnType<typeof oceanGallery>|undefined
 let fish:CatchRow['f'][]=[],focus=0,pan=0,started=NaN
 let state=tankDesign(null)
 const opened=()=>modal.open&&modal.classList.contains('oceanView')
 function display(role:number,stock:CatchRow[],initial=0){
  room??=oceanGallery()
  fish=stock.map(row=>row.f);focus=initial;pan=0;started=NaN
  const key=tankKey(role)
  let raw=null
  try{raw=islandStorage.getItem(key)}catch{ /* Private browsing may block storage. */ }
  state=tankDesign(raw)
  modal.classList.remove('fishStudy')
  modal.classList.add('oceanView')
  modal.innerHTML='<style>'+skin+'</style>'+
   '<div class="oceanSummary"><div><h2 id="bagOwner">'+aquariumName(level())+'</h2><span>바다 터널 · 고래상어와 가오리</span></div><button id="oceanExit">목록으로</button></div>'+
   '<div class="oceanFocus" hidden><button aria-label="이전 기증 물고기">‹</button><span aria-live="polite"></span><button aria-label="다음 기증 물고기">›</button></div>'+
   '<div class="oceanSpace" aria-label="좌우로 드래그해서 둘러보기"></div>'+
   '<div class="oceanDock"><p role="status"></p><div class="oceanOptions" role="group" aria-label="수족관 꾸미기"></div></div>'
  const exit=modal.querySelector<HTMLButtonElement>('#oceanExit')!
  exit.onclick=back;exit.focus()
  const status=modal.querySelector<HTMLElement>('[role=status]')!
  const options=modal.querySelector('.oceanOptions')!
  status.textContent='좌우로 둘러보고 아래 버튼으로 꾸며 봐요.'
  for(const field of Object.keys(labels) as Feature[]){
   const button=document.createElement('button')
   button.dataset.ocean=field
   function label(){
    button.innerHTML='<small>'+labels[field]+'</small>'+choices[field][state[field]]
   }
   button.onclick=()=>{
    state=cycleDesign(state,field)
    label()
    try{
     islandStorage.setItem(key,JSON.stringify(state))
     status.textContent=labels[field]+' 변경 · '+seatNames()[role]!+'의 설정을 이 기기에 저장했어요.'
    }catch{status.textContent='저장 공간이 없어 이번 관람 동안만 유지돼요.'}
   }
   label();options.append(button)
  }
  const card=modal.querySelector<HTMLElement>('.oceanFocus')!
  function choose(step:number){
   focus=(focus+step+stock.length)%stock.length
   const row=stock[focus]!
   card.querySelector('span')!.textContent=(seatNames()[row.donor]!)+' 기증 · '+row.f.name+' '+(focus+1)+'/'+stock.length
  }
  if(stock.length){
   card.hidden=false;choose(0)
   card.querySelectorAll('button').forEach((b,i)=>{
    b.hidden=stock.length===1
    b.onclick=()=>choose(i?1:-1)
   })
   if(stock.length===1)card.style.padding='8px 14px'
  }
  const zone=modal.querySelector<HTMLElement>('.oceanSpace')!
  let previous=0
  zone.onpointerdown=e=>{zone.setPointerCapture(e.pointerId);previous=e.clientX}
  zone.onpointermove=e=>{
   if(!zone.hasPointerCapture(e.pointerId))return
   pan=Math.max(-1,Math.min(1,pan+(previous-e.clientX)*3/zone.clientWidth))
   previous=e.clientX
  }
 }
 function draw(renderer:WebGLRenderer,t:number){
  if(!opened()||!room)return false
  const canvas=renderer.domElement
  if(!Number.isFinite(started))started=t
  room.animate(t-started,canvas.width/Math.max(1,canvas.height),state,fish,focus,pan,level())
  renderer.render(room.scene,room.camera)
  return true
 }
 return {display,draw,opened}
}
