import { desc,miles,type Wallet,type Host } from './watercraft-sign.ts'
import { transportEnabled,isLocalWater,variantOffer,selectVariant,selectedWater,transportBaseName } from '../../world/vehicles/local-transport.ts'
import { watercraft,craftOrder,ownsWatercraft,canBuyWatercraft,buyWatercraft,equipWatercraft,equippedWatercraft } from '../../world/boats/watercraft.js'
import { personalBoats } from '../../world/boats/personal-fleet.ts'
import { boatAppearanceSelections } from '../../world/boats/boat-appearance.ts'
import { boatPhoto,developBoatPhotos } from './watercraft-photo.ts'
export {watercraftSign} from './watercraft-sign.ts'

export function watercraftRide(host:Host){
 const panel=document.createElement('dialog')
 panel.id='watercraftShop';panel.setAttribute('aria-label','파도 보트 클럽')
 panel.innerHTML=`<style>
 #watercraftShop{width:min(720px,94vw);max-height:92dvh;overflow:auto;padding:22px 26px 24px}
 #watercraftShop .top{display:flex;align-items:center;gap:12px;margin-bottom:4px}
 #watercraftShop h2{font-size:23px;margin:0;flex:1}
 #watercraftShop output{font-size:15px;font-weight:800;background:#ffd66b;padding:8px 15px;border-radius:14px}
 #watercraftShop .watercraft-list{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:14px 0}
 #watercraftShop section{position:relative;display:flex;flex-direction:column;background:#fffdf4;border-radius:20px;padding:10px;box-shadow:0 3px 0 #e8d9b4}
 #watercraftShop section.selected{box-shadow:0 0 0 4px #ffd66b,0 7px 0 #e0b23f}
 #watercraftShop figure{margin:0;aspect-ratio:5/4;border-radius:14px;overflow:hidden;background:linear-gradient(#cdeff0 54%,#5fbfc4 54%,#3fa7b1)}
 #watercraftShop img{display:block;width:100%;height:100%;object-fit:contain}
 #watercraftShop section.later img{filter:saturate(.75);opacity:.88}
 #watercraftShop strong{margin:9px 4px 2px;font-size:16px}
 #watercraftShop small{flex:1;margin:0 4px 9px;line-height:1.45;font-size:12.5px;color:#7d6751;word-break:keep-all}
 #watercraftShop .pace{display:flex;gap:3px;margin:0 4px 8px}#watercraftShop .pace i{flex:1;height:7px;border-radius:4px;background:#eee2c4}#watercraftShop .pace i.on{background:#35a08f}
 #watercraftShop button{min-height:44px;font-size:14px;font-weight:800;padding:9px 12px;background:#1f7d69;color:#fffbe8;border-radius:14px;box-shadow:0 3px 0 #2a1d162e;transition:transform .16s cubic-bezier(.34,1.56,.64,1)}
 #watercraftShop button:active{transform:translateY(2px) scale(.98)}
 #watercraftShop button:disabled{background:#eee4cb;color:#8a7763;box-shadow:none}
 #watercraftShop [data-close]{background:#f3ead0;color:#5f4636}
 #watercraftShop [data-launch]{display:block;width:min(340px,100%);margin:4px auto 0;font-size:17px;min-height:50px}
 #watercraftShop p{font-size:14px;line-height:1.55;margin:0;color:#7d6751}
 @media(max-width:620px){#watercraftShop{padding:16px 14px 18px}#watercraftShop h2{font-size:19px}#watercraftShop output{font-size:13px;padding:7px 11px}#watercraftShop .watercraft-list{grid-template-columns:1fr 1fr;gap:9px}#watercraftShop section{padding:7px}#watercraftShop small{font-size:12px}#watercraftShop strong{font-size:15px}}
 </style><div class="top"><h2>꾸익 선박 구매점</h2><output></output><button data-close>닫기</button></div><p>뗏목부터 차례로 키워 가요. 고른 배는 내 섬 선착장에 매여 있고, 거기서 바로 바다로 나가요.</p><button data-art>3D 선박 디자인 10종</button><div class="watercraft-list"></div><button data-launch>내 선착장으로 가기</button>`
 document.body.append(panel)
 const list=panel.querySelector<HTMLElement>('.watercraft-list')!,wallet=panel.querySelector('output')!,launch=panel.querySelector<HTMLButtonElement>('[data-launch]')!
 const appearances=boatAppearanceSelections()
 function transact(action:()=>boolean){
  const home=host.state(),before=home.watercraft?structuredClone(home.watercraft):undefined,amount=home.miles
  if(host.locked()||!action())return
  if(!host.save()){
   home.miles=amount
   if(before)home.watercraft=before
   else delete home.watercraft
   host.notice('저장 상태를 확인한 뒤 다시 시도해 줘.');return
  }
  refresh()
 }
 function appearanceFor(state:Wallet){return transportEnabled(state)?selectedWater(state,host.role()):appearances.get(state,host.role())}
 function refresh(){
  const state=host.state(),equipped=equippedWatercraft(state)
  wallet.textContent=miles(state.miles)
  list.replaceChildren()
  for(const kind of craftOrder){
   const spec=watercraft[kind],owned=ownsWatercraft(state,kind),allowed=canBuyWatercraft(state,kind)
   const row=document.createElement('section');row.classList.toggle('selected',kind===equipped);row.classList.toggle('later',!owned&&!allowed)
   row.innerHTML='<figure><img alt="" data-photo="'+kind+'"></figure><strong>'+spec.name+'</strong><small>'+desc[kind]+'</small><div class="pace" role="img" aria-label="최고 속도 초속 '+spec.speed+'미터">'+[2,5,8,11,12.5].map(n=>'<i'+(spec.speed>n?' class="on"':'')+'></i>').join('')+'</div>'
   const print=boatPhoto(kind);if(print)row.querySelector('img')!.src=print
   const b=document.createElement('button')
   b.dataset.craft=kind
   b.textContent=kind===equipped?'선택 중':owned?'선택':allowed?miles(spec.price)+' 구매':miles(spec.price)
   b.disabled=host.locked()||kind===equipped||(!owned&&!allowed)
   if(!owned&&!allowed)b.title='앞 단계 보트를 먼저 구입하거나 마일리지를 모아 주세요.'
   b.onclick=()=>transact(()=>owned?equipWatercraft(state,kind):buyWatercraft(state,kind))
   row.append(b);list.append(row)
  }
  const modelId=appearanceFor(state)
  launch.textContent=personalBoats[modelId].name+' 타러 내 선착장으로'
  launch.disabled=!host.canLaunch()
 }
 function show(){
  if(panel.open||!host.canLaunch())return
  host.reset();refresh();panel.showModal()
  developBoatPhotos((kind,url)=>panel.querySelector<HTMLImageElement>('[data-photo='+kind+']')?.setAttribute('src',url))
 }
 function close(){if(panel.open)panel.close();host.reset()}
 panel.querySelector<HTMLButtonElement>('[data-close]')!.onclick=close
 panel.querySelector<HTMLButtonElement>('[data-art]')!.onclick=()=>{void import('./boat-art-showcase.ts').then(m=>{
  if(!panel.open)return
  const state=host.state(),role=host.role(),local=transportEnabled(state),offer=(id:string)=>isLocalWater(id)?variantOffer(state,role,id):undefined
  m.boatArtShowcase(id=>local?!!offer(id)?.allowed&&!host.locked():appearances.allowed(state,role,id),id=>{
   if(local){if(isLocalWater(id)&&!host.locked()&&selectVariant(state,role,id,()=>host.saveVariant?.()===true)){host.notice('내 선박에 저장했어요.');refresh()}else host.notice('구매 조건 또는 저장 상태를 확인해 줘.')}
   else if(appearances.choose(state,role,id)){host.notice('보유 선박의 외형을 바꿨어요. 이번 접속에만 적용됩니다.');refresh()}
  },local?id=>{const v=offer(id);return !v?'전시 전용':!v.eligible?'기본 선박 먼저 구매':v.owned?'내 배로 선택':v.price.toLocaleString('ko-KR')+'마일 구매·선택'}:undefined,
  local?id=>{const v=offer(id);return v?'개인 소유 · '+transportBaseName(v.id)+' 등급의 기존 속도와 안전 거리 유지':'전시용 또는 기존 기본 선박. 구매점 기본 목록에서 선택하세요.'}:undefined)
 })}
 panel.addEventListener('cancel',host.reset)
 panel.addEventListener('keydown',e=>e.stopPropagation())
 panel.addEventListener('close',host.reset)
 launch.onclick=()=>{if(!host.canLaunch())return;close();host.leave?.();host.goHome()}
 return {show,open:()=>panel.open,look:()=>appearanceFor(host.state())}
}
