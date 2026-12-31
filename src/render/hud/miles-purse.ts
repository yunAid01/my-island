import {coin} from '../icons/menu-photo.ts'

// How many miles you have, always in one place: the top right corner, above the
// small map. Shops keep their own balance at the top of their window, so the
// second half of the style gives all of those the same coin and the same size.
export const milesText=(n:number)=>Math.floor(n).toLocaleString('ko-KR')
export const milesChange=(before:number|undefined,now:number)=>before===undefined||before===now?'':(now>before?'+':'−')+milesText(Math.abs(now-before))

const badge='dialog:is(#tailorMenu,#petMenu,#exchangeMenu,#mineMenu) .purse:not([data-gem]),#studio#studio .purse .coin,#fishBook#fishBook .miles,#marketMenu#marketMenu header strong,#garage#garage .top span,#watercraftShop#watercraftShop output,#villageEditor#villageEditor .vBudget,#baitShop#baitShop .title small,#highStreet#highStreet .balance,#fareTalk#fareTalk .fare-purse'
const plain='#marketMenu header strong,#garage .top span,#watercraftShop output,#villageEditor .vBudget,#baitShop .title small,#highStreet .balance,#fareTalk .fare-purse'
export const purseStyle=`
#game{--purse:52px}
#milesPurse#milesPurse{position:absolute;z-index:11;right:var(--edge);top:var(--top);display:flex;align-items:center;gap:6px;height:44px;box-sizing:border-box;padding:0 15px 0 6px;border-radius:22px;background:#fff0b8;border:3px solid #fffbea;box-shadow:var(--shade);color:#5b3a1c;font-size:23px;font-weight:800;line-height:1;white-space:nowrap;font-variant-numeric:tabular-nums;pointer-events:none}
#milesPurse:before{content:"";width:32px;height:32px;background:${coin} center/contain no-repeat}
#milesPurse small{font-size:14px;color:#85602f;margin-left:-2px}
#milesPurse i{position:absolute;right:12px;top:calc(100% + 5px);padding:5px 11px;border-radius:14px;background:#1f7d69;color:#fffbe8;font-style:normal;font-size:17px;opacity:0}
#milesPurse i.less{background:#a94f3a}
#milesPurse i.on{animation:milesMoved 1.9s ease-out}
@keyframes milesMoved{0%{opacity:0;transform:translateY(-8px)}12%,78%{opacity:1;transform:none}to{opacity:0}}
/* In the park the balance hangs under the ticket pill. */
#funfair #milesPurse#milesPurse{left:12px;right:auto;top:calc(var(--top) + 62px);--shade:0 4px #5c31453d}
#game:is(.tour,.firPortrait) #milesPurse{display:none}
#game.shop-open #milesPurse{top:max(12px,env(safe-area-inset-top))}
/* Rooms and the mine hang their own things in this corner: one step down. */
#game :is(#openRoomDecor,#roomSnack,#roomControls,#mineBag){margin-top:var(--purse)}
${badge}{display:inline-flex;align-items:center;gap:4px;box-sizing:border-box;width:auto;height:38px;margin-top:0;padding:0 13px 0 6px;border-radius:19px;background:#fff0b8;color:#5b3a1c;font-size:19px;font-weight:800;line-height:1;white-space:nowrap;font-variant-numeric:tabular-nums}
dialog:is(#tailorMenu,#petMenu,#exchangeMenu,#mineMenu) .purse:not([data-gem])::before,#studio#studio .purse .coin::before,:is(${plain})::before{content:"";flex:none;width:27px;height:27px;background:${coin} center/contain no-repeat}
#highStreet#highStreet header{gap:8px}#highStreet#highStreet .balance{margin-left:auto}#baitShop#baitShop .title small{margin-left:9px}
@media(max-width:675px),(max-height:530px){
 #game{--purse:46px}
 #milesPurse#milesPurse{height:40px;font-size:20px;padding:0 12px 0 5px;gap:5px}
 #milesPurse:before{width:28px;height:28px}
 #milesPurse.long small{display:none}
}
@media(max-width:720px){#game #roomAdvice,#game[data-shop=mine] #shopHint{margin-top:var(--purse)}}
@media(min-width:551px) and (max-width:720px){#game[data-shop=mine] #shopHint{margin-top:0}}`

export function milesPurse(state:()=>{miles:number}){
 const game=document.getElementById('game')!,style=document.createElement('style')
 style.textContent=purseStyle;document.head.append(style)
 const box=document.createElement('div'),moved=document.createElement('i'),amount=document.createElement('span'),unit=document.createElement('small')
 box.id='milesPurse';box.setAttribute('role','group');box.setAttribute('aria-label','내 마일리지')
 unit.textContent='마일';moved.setAttribute('aria-hidden','true');moved.onanimationend=()=>{moved.className=''}
 box.append(amount,unit,moved);game.append(box)
 let shown:number|undefined
 const tick=()=>{
  const now=state().miles,park=document.body?.classList.contains('park-playing')?document.getElementById('funfair'):null,host=park??game
  if(box.parentNode!==host)host.append(box)
  if(now===shown||!Number.isFinite(now))return
  const change=milesChange(shown,now)
  amount.textContent=milesText(now);box.classList.toggle('long',now>99999)
  if(change){
   moved.className='';moved.textContent=change;void moved.offsetWidth
   moved.className=now<shown!?'on less':'on'
  }
  shown=now
 }
 tick();setInterval(tick,300)
}
