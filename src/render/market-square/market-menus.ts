import {marketOffers,marketTrade,type MarketKind} from '../../world/market-trade.ts'
import type {Settlement} from '../../world/settlement.ts'

const names={produce:'농산물 시장',fruit:'과수원 시장',flowers:'송이송이 꽃집'}
const hints={produce:'밭에서 기른 작물과 씨앗을 거래해요.',fruit:'싱그러운 과일을 골라 보세요.',flowers:'송이: 구입한 꽃은 소지품에 보관돼요. 지금 바로 놓지 않아도 괜찮아요.'}
const colors={produce:'#718c46',fruit:'#bb7551',flowers:'#658c75'}
type Host={stock:()=>Settlement,locked:()=>boolean,save:()=>boolean,reset:()=>void}
export function marketMenus(ctx:Host){
 const dialog=document.createElement('dialog');dialog.id='marketMenu';dialog.setAttribute('aria-labelledby','marketTitle')
 document.body.append(dialog)
 const style=document.createElement('style')
 style.textContent=`#marketMenu{border:3px solid var(--market);border-radius:19px;background:#fff9e9;color:#473e31;padding:0;width:min(92vw,550px);max-height:82vh;box-shadow:0 6px 0 #5b4a39;overflow:auto}#marketMenu::backdrop{background:#272b26a6}#marketMenu header{position:sticky;top:0;background:#fff9e9;padding:12px 16px;border-bottom:2px solid #e2d3b5;z-index:1;display:grid;grid-template-columns:1fr auto auto;grid-template-areas:'title wallet close' 'hint hint hint' 'receipt receipt receipt';gap:6px 10px;align-items:center;text-align:left}#marketMenu h2{grid-area:title;color:var(--market);font-size:clamp(17px,4.5vw,23px);margin:0}#marketMenu header strong{grid-area:wallet;white-space:nowrap}#marketMenu header p{grid-area:hint;margin:0;font-size:14px;line-height:1.4}#marketMenu .market-row{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:center;margin:8px 14px;padding:10px;border-radius:10px;background:#f4ead4}#marketMenu button{border:0;border-radius:9px;background:var(--market);color:white;padding:9px 13px;font:inherit;cursor:pointer}#marketMenu button:disabled{opacity:.5;cursor:default}#marketMenu header button{grid-area:close;padding:6px 11px}#marketMenu small{color:#6d6454}#marketMenu [role=status]{grid-area:receipt;min-height:0;color:var(--market);font-weight:700}#marketMenu [role=status]:empty{display:none}`
 document.head.append(style)
 let kind:MarketKind='produce'
 function draw(note=''){
  const stock=ctx.stock()
  dialog.style.setProperty('--market',colors[kind])
  dialog.replaceChildren()
  const head=document.createElement('header')
  head.innerHTML='<button aria-label="시장 닫기">×</button><h2 id="marketTitle">'+names[kind]+'</h2><p>'+hints[kind]+'</p><strong>'+stock.miles.toLocaleString('ko')+'마일</strong><p role="status"></p>'
  head.querySelector('button')!.onclick=()=>dialog.close()
  head.querySelector('[role=status]')!.textContent=note
  dialog.append(head)
  for(const offer of marketOffers(kind,stock)){
   const row=document.createElement('div');row.className='market-row'
   const label=document.createElement('strong');label.textContent=offer.label
   const count=document.createElement('small');count.textContent='보유 '+offer.count
   const button=document.createElement('button');button.dataset.offer=offer.id
   button.textContent=(offer.sell?'팔기 ':'사기 ')+offer.price+'마일'
   button.disabled=ctx.locked()||(offer.sell?offer.count<1:stock.miles<offer.price)
   button.onclick=()=>{
    if(ctx.locked()||!marketTrade(kind,offer.id,ctx.stock())){draw('거래할 수 없어요.');return}
    const saved=ctx.save()
    draw(saved?offer.label+(offer.sell?' 판매 완료!':' 구입 완료!'):'이번 접속 동안만 보관돼요.')
    dialog.querySelector<HTMLButtonElement>('[data-offer="'+offer.id+'"]')?.focus()
   }
   row.append(label,count,button);dialog.append(row)
  }
 }
 dialog.onkeydown=e=>e.stopPropagation();dialog.onclose=ctx.reset
 return {show(next:MarketKind){ctx.reset();kind=next;draw();if(!dialog.open)dialog.showModal()},open:()=>dialog.open}
}
