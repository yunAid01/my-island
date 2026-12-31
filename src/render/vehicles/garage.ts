import {transportEnabled,isLocalLand,variantOffer,selectVariant,selectedLand,personalLand,landName,landVariants,transportBaseName} from '../../world/vehicles/local-transport.ts'
import {setGarageArt} from '../garage/art-choice.ts'
import {menuPhoto} from '../icons/menu-photo.ts'
import {capacity} from '../../world/vehicles/carpool.ts'
import {visitShop} from '../people/shop-crew.ts'
import {buyVehicle,isVehicle,ownsVehicle,vehicles,type Vehicle} from '../../world/vehicles/garage.ts'

type Host={
 state:()=>{miles:number,garage?:Vehicle[]},save:()=>boolean|void,saveVariant?:()=>boolean,active:()=>number,locked:()=>boolean,
 notice:(message:string)=>void,reset:()=>void,canMount?:(id:Vehicle)=>boolean,leave?:()=>void,
 /** A flying mount comes down first: true while `off` has to wait for that. */
 land?:(i:number,off:()=>void)=>boolean,drop?:(i:number)=>void
}
const miles=(n:number)=>n.toLocaleString('ko-KR')+'마일'
const icon=(id:Vehicle)=>menuPhoto(id)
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
 panel.innerHTML=css;document.body.append(panel)
 const seats=new Map<number,Vehicle>(),last=new Map<number,Vehicle>()
 const off=document.createElement('button');off.id='dismountRide';off.hidden=true
 off.textContent='내리기';off.setAttribute('aria-keyshortcuts','V')
 document.querySelector('.fieldActions')!.append(off)
 off.onclick=()=>{if(!current())return;ctx.reset();getOff()}
 let pending:Vehicle|undefined,welcome='',ownedOnly=false
 const refreshOff=()=>{const hidden=!seats.has(ctx.active());if(off.hidden!==hidden)off.hidden=hidden},current=(i=ctx.active())=>{refreshOff();return seats.get(i)}
 const dismount=(i=ctx.active())=>{const removed=seats.delete(i);if(removed)ctx.drop?.(i);refreshOff();return removed}
 const getOff=(i=ctx.active())=>{const off=()=>{dismount(i);ctx.notice('다시 걸어가자!')};if(!ctx.land?.(i,off))off()}
 function mount(id:Vehicle,bought=false){
  ctx.leave?.()
  const i=ctx.active(),look=selectedLand(ctx.state(),i,id),name=look?landName(look):vehicles[id].name
  if(!ownsVehicle(ctx.state(),id))return
  if(current()===id){getOff();return}
  if(ctx.canMount&&!ctx.canMount(id)){
   ctx.notice((bought?name+' 구매 완료! ':'')+'조금 더 넓은 곳에서 타 줘.')
   return
  }
  if(current())dismount()
  seats.set(i,id);last.set(i,id);refreshOff()
  ctx.notice(name+(bought?' 구매 완료! 바로 출발해 보자.':' 탑승!')+(id==='dragon'&&look!=='king-bear'?' 움직이면 하늘로 날아올라.':''))
 }
 function toggle(){
  const id=last.get(ctx.active())??'bike'
  mount(current()??(ownsVehicle(ctx.state(),id)?id:'bike'))
 }
 function row(id:Vehicle){
  const spec=vehicles[id],s=ctx.state(),variant=selectedLand(s,ctx.active(),id),name=variant?landName(variant):spec.name,price=spec.price,speed=Math.round(spec.speed*(variant==='king-bear'?.68:1)*100)/100
  const riding=current()===id,owned=ownsVehicle(s,id),short=price-s.miles
  const label=owned?riding?'내리기':current()?'갈아타기':'타기':short>0?miles(short)+' 부족':'구매'
  return '<section class="'+(riding?'riding':'')+'">'+icon(id)+'<div><strong>'+name+'</strong><small>'+
   (owned?riding?'탑승 중':price?'보유':'무료':miles(price))+' · '+speed+'배 · '+capacity(id)+'인승</small></div>'+
   '<button data-vehicle="'+id+'" aria-label="'+name+' '+label+'" '+(!owned&&short>0?'disabled':'')+'>'+label+'</button></section>'
 }
 function chooseLocal(id:unknown){
  const state=ctx.state(),role=ctx.active()
  if(!isLocalLand(id)||ctx.locked()||!selectVariant(state,role,id,()=>ctx.saveVariant?.()===true)){ctx.notice('구매 조건 또는 저장 상태를 확인해 줘.');return}
  setGarageArt(id);panel.close()
  const base=landVariants[id]
  if(current()!==base)mount(base);else ctx.notice(landName(id)+' 선택 완료!')
 }
 function draw(id?:Vehicle){
  pending=id
  panel.innerHTML=css+'<div class="top"><h2 id="garageTitle">'+(ownedOnly?'내 차고':'탈것 판매장')+'</h2><span>'+miles(ctx.state().miles)+'</span><button data-close aria-label="탈것 창 닫기">×</button></div>'+
   '<p style="color:#267767;font-weight:700">'+welcome+'</p>'+ (id?'<div class="confirm">'+icon(id)+'<strong>'+vehicles[id].name+' · '+miles(vehicles[id].price)+'</strong><p>구매 후 '+miles(ctx.state().miles-vehicles[id].price)+'이 남아.</p></div>'+
    '<nav><button data-cancel>취소</button><button data-confirm="'+id+'">구매하고 타기</button></nav>':
    '<nav><button data-mode=shop>판매장</button><button data-mode=owned>내 차고</button><button data-art>3D 디자인 15종</button></nav>'+Object.keys(vehicles).filter(isVehicle).filter(v=>!ownedOnly||ownsVehicle(ctx.state(),v)).map(row).join('')+(ownedOnly&&transportEnabled(ctx.state())?personalLand(ctx.state(),ctx.active()).map(v=>'<section><div><strong>'+landName(v)+'</strong><small>개인 구매 변형</small></div><button data-local-variant="'+v+'">타기</button></section>').join(''):'')+'<p>걷기 기준 속도 · 구매 후 계속 이용 가능<span class="keyHint"><br><kbd>V</kbd> 마지막 탈것 타기 · 내리기</span></p>')
  panel.scrollTop=0
  if(id)panel.querySelector<HTMLButtonElement>('[data-cancel]')?.focus()
 }
 function show(id?:Vehicle,mine=false){
  ctx.reset();ownedOnly=mine;welcome=mine?'오늘은 뭘 타고 나갈까?':visitShop('garage')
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
  if(b.dataset.mode){ownedOnly=b.dataset.mode==='owned';draw();return}
  if(b.dataset.localVariant){chooseLocal(b.dataset.localVariant);return}
  if('art' in b.dataset){
   void import('./vehicle-art-showcase.ts').then(m=>{
    if(!panel.open)return
    const s=ctx.state(),i=ctx.active(),offer=(id:string)=>isLocalLand(id)?variantOffer(s,i,id):undefined
    m.vehicleArtShowcase(()=>{panel.close();ctx.notice('선택한 모델을 판매장 전시대에 두었어요.')},transportEnabled(s)?{
     allowed:id=>!!offer(id)?.allowed&&!ctx.locked(),choose:chooseLocal,
     label:id=>{const v=offer(id);return !v?'전시 전용':!v.eligible?'기본 탈것 먼저 구매':v.owned?'내 차고에서 선택':v.price.toLocaleString('ko-KR')+'마일 구매·선택'},
     detail:id=>{const v=offer(id);return v?(v.id==='king-bear'?'개인 소유 · 실제 어깨 안장, 천천히 걸어요.':v.id==='king-dragon'?'보유 왕용용이의 무료 비행. 바다와 지붕 위까지 섬 전체를 날아다녀요.':v.id==='sport-car'?'개인 소유 · 오픈 웨지형 스포츠카, 기존 조향과 좌석 유지.':'개인 소유 · '+transportBaseName(v.id)+'의 안전 거리/속도 유지'):'아직 탑승 자세와 공간 검수가 남은 전시 모델입니다.'}
    }:undefined)
   })
   return
  }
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
  entry.innerHTML=icon(id??'bike')+'탈것 판매장<span>'+(id?vehicles[id].name+' 탑승 중':'타기 · 구매')+' ›</span>'
  entry.onclick=()=>{host.closest('dialog')?.close();show()}
  host.append(entry)
 }
 return {button,show,latest:(i:number)=>last.get(i),variant:(i=ctx.active())=>{const k=current(i);return k?selectedLand(ctx.state(),i,k):undefined},preview:()=>panel.open?pending:undefined,open:()=>panel.open,current,dismount,toggle}
}
