import {capacity} from '../world/carpool.ts'
import {collectiblePhoto} from './collectible-photo.ts'
import {visitShop} from './shop-crew.ts'
import {buyVehicle,isVehicle,ownsVehicle,vehicles,type Vehicle} from '../world/garage.ts'

type Host={
 state:()=>{miles:number,garage?:Vehicle[]},save:()=>void,active:()=>number,locked:()=>boolean,
 notice:(message:string)=>void,reset:()=>void,canMount?:(id:Vehicle)=>boolean,leave?:()=>void
}
const miles=(n:number)=>n.toLocaleString('ko-KR')+'마일'
const wheels='<g fill="#fffbe5" stroke-width="3"><circle cx="13" cy="29" r="9"/><circle cx="51" cy="29" r="9"/></g>'
const art={
 bike:wheels+'<path d="M13 29L24 13L32 29H13M32 29L45 14H24M21 9L24 13M51 29L44 9H50" stroke="#168572" stroke-width="3.2"/><path d="M17 9H26M32 29L34 34H38" stroke-width="3"/>',
 motorbike:wheels+'<path d="M13 29L33 26L40 13L51 29M41 14L37 7H32" stroke-width="4"/><path fill="#ffb745" d="M5 15L26 16Q34 5 43 15L34 30H25L20 21H10Z"/><path d="M43 7L49 4L54 15L45 16Z" fill="#ffdf8c"/><path d="M13 16H24M25 23H33M26 27H30" stroke-width="3"/>',
 car:'<path fill="#ea7569" d="M4 23Q3 14 12 16L33 18L39 8L44 18Q61 18 61 29L56 33H7Z"/><path d="M11 16L9 10L15 10L18 16M24 21H30M59 25H53"/><g fill="#fff5da" stroke-width="4"><circle cx="16" cy="31" r="6"/><circle cx="49" cy="31" r="6"/></g>',
 tank:'<rect x="5" y="21" width="48" height="16" rx="8" fill="#768783"/><path d="M4 24L11 16H45L54 24ZM16 16V8H36L40 16Z" fill="#a5c682"/><path d="M39 11L61 7" stroke-width="5"/><g fill="#e2e2b1"><circle cx="15" cy="30" r="4"/><circle cx="29" cy="30" r="4"/><circle cx="43" cy="30" r="4"/></g>',
 dragon:'<path d="M14 18Q9 11 15 7L22 14M31 11Q35 1 40 3L39 15" fill="#ffe079"/><path d="M24 12L13 13L21 21Q20 42 43 37Q62 34 56 21L50 17L56 10L43 13Q33 8 24 12Z" fill="#69d9b2"/><path d="M14 23L3 17Q7 37 24 34M21 23L9 24" fill="#58b2b6"/><path d="M34 31Q41 33 48 30" stroke-width="2"/><path d="M30 20V22M46 20V22" stroke-width="4"/>'
}
const svg=(id:Vehicle)=>'<svg viewBox="0 0 64 44" fill="none" stroke="#30494a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+art[id]+'</svg>'
const icon=(id:Vehicle)=>collectiblePhoto(id,svg(id))
const css=`<style>
 #fishBook #openGarage{background:#daeee8;color:#185950;border:1px solid #bbded4;padding:7px 14px;margin-top:10px;display:flex;align-items:center;gap:8px;width:100%;font-weight:800;border-radius:13px}
 #openGarage svg{width:33px}#openGarage span{margin-left:auto;font-size:12px}
 #garage{padding:16px;width:min(440px,95vw);max-width:95vw;max-height:93dvh;border:none;border-radius:25px;background:#fff8e5;color:#28443e;box-shadow:0 16px 60px #15322a40;overscroll-behavior:contain}
 #garage::backdrop{background:#1739358c}
 #garage h2{margin:0;font-size:21px;letter-spacing:-.04em}
 #garage .top,#garage section,#garage nav{display:flex;align-items:center;gap:10px}
 #garage .top span{margin-left:auto;background:#ffdf91;color:#573918;font-size:14px;border-radius:20px;padding:6px 11px}
 #garage section{padding:10px;margin-top:8px;border-radius:18px;background:#fffef8;border:1px solid #ebdfc8}
 #garage section.riding{background:#d7f3df;border-color:#8fcdb3}
 #garage section svg{width:17%;flex:none}
 #garage small{display:block;font-size:12px;letter-spacing:0;color:#4a6255;font-weight:600;margin-top:3px}
 #garage strong{font-size:16px}
 #garage button{box-shadow:none;padding:9px 13px;min-height:42px;min-width:42px;font-size:14px;background:#136754;color:#fff}
 #garage section button{margin-left:auto}
 #garage [data-close],#garage [data-cancel]{background:#f1e7ce;color:#553e22}
 #garage [data-close]{padding:0;font-size:24px}
 #garage button:disabled{background:#eae8df;color:#665f51;font-size:12px;cursor:default}
 #garage p{font-size:13px;line-height:1.6;margin:12px 0 0;text-align:center;word-break:keep-all}
 #garage kbd{font:inherit;border-radius:6px;background:#efe6cd;padding:2px 5px}
 @media(pointer:coarse){#garage .keyHint{display:none}}
 #garage .confirm{text-align:center;padding:10px 0}
 #garage .confirm svg{display:block;width:120px;margin:0 auto 6px}
 #garage nav{justify-content:center;margin:8px 0}
 @media(max-width:360px),(max-height:540px){#garage{padding:10px}#garage section{padding:6px;gap:5px}#garage strong{font-size:14px}#garage small{font-size:11px}#garage button{padding-inline:10px}}
</style>`

export function garage(ctx:Host){
 const panel=document.createElement('dialog')
 panel.id='garage'
 panel.setAttribute('aria-labelledby','garageTitle')
 panel.innerHTML=css
 document.body.append(panel)
 const seats=new Map<number,Vehicle>(),last=new Map<number,Vehicle>()
 const off=document.createElement('button');off.id='dismountRide';off.hidden=true
 off.textContent='내리기';off.setAttribute('aria-keyshortcuts','V')
 document.querySelector('.fieldActions')!.append(off)
 off.onclick=()=>{if(!current())return;ctx.reset();dismount();ctx.notice('다시 걸어가자!')}
 let pending:Vehicle|undefined,welcome=''
 const refreshOff=()=>{const hidden=!seats.has(ctx.active());if(off.hidden!==hidden)off.hidden=hidden}
 const current=(i=ctx.active())=>{refreshOff();return seats.get(i)}
 const dismount=(i=ctx.active())=>{const removed=seats.delete(i);refreshOff();return removed}
 function mount(id:Vehicle,bought=false){
  ctx.leave?.()
  const i=ctx.active(),name=vehicles[id].name
  if(!ownsVehicle(ctx.state(),id))return
  if(current()===id){dismount();ctx.notice('다시 걸어가자!');return}
  if(ctx.canMount&&!ctx.canMount(id)){
   ctx.notice((bought?name+' 구매 완료! ':'')+'조금 더 넓은 곳에서 타 줘.')
   return
  }
  seats.set(i,id);last.set(i,id);refreshOff()
  ctx.notice(name+(bought?' 구매 완료! 바로 출발해 보자.':' 탑승!'))
 }
 function toggle(){
  const id=last.get(ctx.active())??'bike'
  mount(current()??(ownsVehicle(ctx.state(),id)?id:'bike'))
 }
 function row(id:Vehicle){
  const {name,price,speed}=vehicles[id],s=ctx.state()
  const riding=current()===id,owned=ownsVehicle(s,id),short=price-s.miles
  const label=owned?riding?'내리기':current()?'갈아타기':'타기':short>0?miles(short)+' 부족':'구매'
  return '<section class="'+(riding?'riding':'')+'">'+icon(id)+'<div><strong>'+name+'</strong><small>'+
   (owned?riding?'탑승 중':price?'보유':'무료':miles(price))+' · '+speed+'배 · '+capacity(id)+'인승</small></div>'+
   '<button data-vehicle="'+id+'" aria-label="'+name+' '+label+'" '+(!owned&&short>0?'disabled':'')+'>'+label+'</button></section>'
 }
 function draw(id?:Vehicle){
  pending=id
  panel.innerHTML=css+'<div class="top"><h2 id="garageTitle">탈것 차고</h2><span>'+miles(ctx.state().miles)+'</span><button data-close aria-label="차고 닫기">×</button></div>'+
   '<p style="color:#267767;font-weight:700">'+welcome+'</p>'+ (id?'<div class="confirm">'+icon(id)+'<strong>'+vehicles[id].name+' · '+miles(vehicles[id].price)+'</strong><p>구매 후 '+miles(ctx.state().miles-vehicles[id].price)+'이 남아.</p></div>'+
    '<nav><button data-cancel>취소</button><button data-confirm="'+id+'">구매하고 타기</button></nav>':
    Object.keys(vehicles).filter(isVehicle).map(row).join('')+'<p>걷기 기준 속도 · 구매 후 계속 이용 가능<span class="keyHint"><br><kbd>V</kbd> 마지막 탈것 타기 · 내리기</span></p>')
  panel.scrollTop=0
  if(id)panel.querySelector<HTMLButtonElement>('[data-cancel]')?.focus()
 }
 function show(id?:Vehicle){
  ctx.reset();welcome=visitShop('garage')
  draw(id&&!ownsVehicle(ctx.state(),id)&&ctx.state().miles>=vehicles[id].price?id:undefined)
  if(!panel.open)panel.showModal()
 }
 function cancel(){
  const id=pending
  draw()
  if(id)panel.querySelector<HTMLButtonElement>('[data-vehicle="'+id+'"]')?.focus()
 }
 panel.oncancel=e=>{if(pending){e.preventDefault();cancel()}}
 panel.onclick=e=>{
  const b=(e.target as HTMLElement).closest('button')
  if(!b||!panel.open)return
  const {vehicle,confirm}=b.dataset
  if('close' in b.dataset){panel.close();return}
  if('cancel' in b.dataset){cancel();return}
  if(pending){
   if(confirm!==pending)return
   const id=pending
   pending=undefined
   panel.close()
   if(ctx.locked()){ctx.notice('저장 상태를 확인한 뒤 다시 시도해 줘.');return}
   if(!buyVehicle(ctx.state(),id)){ctx.notice('보유한 탈것과 마일을 다시 확인해 줘.');return}
   ctx.save();mount(id,true)
  }else if(isVehicle(vehicle)){
   if(ownsVehicle(ctx.state(),vehicle)){panel.close();mount(vehicle)}
   else if(ctx.state().miles>=vehicles[vehicle].price)draw(vehicle)
  }
 }
 function button(host:HTMLElement){
  const entry=document.createElement('button'),id=current()
  entry.id='openGarage'
  entry.innerHTML=svg(id??'bike')+'탈것 차고<span>'+(id?vehicles[id].name+' 탑승 중':'타기 · 구매')+' ›</span>'
  entry.onclick=()=>{host.closest('dialog')?.close();show()}
  host.append(entry)
 }
 return {button,show,preview:()=>panel.open?pending:undefined,open:()=>panel.open,current,dismount,toggle}
}
