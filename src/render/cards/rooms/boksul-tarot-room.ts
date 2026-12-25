import {shuffleTarot,pickTarot,type TarotCard,type TarotCount} from '../../../world/cards/rules/boksul-tarot.ts'

const style=`
#boksulTarotRoom{border:0;background:#fff9e8;color:#464266;border-radius:24px;width:min(760px,calc(100% - 20px));max-height:calc(100% - 22px);overflow:auto;padding:clamp(12px,3vw,24px);box-sizing:border-box;box-shadow:0 14px 60px #332e6260;font-family:system-ui,sans-serif}
#boksulTarotRoom::backdrop{background:#282441a0}
#boksulTarotRoom header{position:static;background:none;box-shadow:none;padding:0;display:flex;align-items:center;justify-content:space-between;gap:12px}
#boksulTarotRoom h2{font-size:clamp(1.25rem,4vw,1.7rem);margin:0}
#boksulTarotRoom h2 small{display:block;color:#8069a0;font-size:.67em}
#boksulTarotRoom p{line-height:1.5;margin:.65em 0}
#boksulTarotRoom .bt-controls{display:flex;gap:8px;flex-wrap:wrap}
#boksulTarotRoom button{font:inherit;cursor:pointer;border:1px solid #a5a0c0;border-radius:13px;padding:8px 12px;color:#423a66;background:#fffdfa;min-height:44px;touch-action:manipulation}
#boksulTarotRoom button[aria-pressed=true],#boksulTarotRoom button.bt-reset{background:#62629e;color:white;border-color:#62629e;font-weight:bold}
#boksulTarotRoom button:focus-visible{outline:3px solid #8762b4;outline-offset:2px}
#boksulTarotRoom .bt-deck{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;margin:14px 0}
#boksulTarotRoom .bt-deck button{padding:4px;min-width:0;aspect-ratio:2/3;background:#7772a5;border:2px solid #dccf98;color:#fff9e8;display:flex;flex-flow:column nowrap;align-items:center;justify-content:center;gap:4px}
#boksulTarotRoom .bt-deck button svg{width:100%;max-width:80px}
#boksulTarotRoom .bt-deck button:disabled{opacity:.38;cursor:default}
#boksulTarotRoom .bt-results{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
#boksulTarotRoom .bt-results article:only-child{grid-column:1/-1;display:grid;grid-template-columns:minmax(90px,150px) 1fr;gap:12px;align-items:center}
#boksulTarotRoom article{background:white;border:1px solid #e8d5ae;border-radius:16px;padding:8px;min-width:0;text-align:center;overflow-wrap:anywhere}
#boksulTarotRoom article svg{width:100%;max-width:160px;display:block;margin:auto}
#boksulTarotRoom article h3{font-size:1rem;margin:.25em 0}
#boksulTarotRoom .bt-label{font-size:.78rem;color:#77749b;font-weight:bold}
#boksulTarotRoom .bt-note{font-size:.85rem;color:#625977}
#boksulTarotRoom .bt-results p{font-size:.9rem}
@media(max-width:570px){#boksulTarotRoom .bt-deck{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}#boksulTarotRoom .bt-results{grid-template-columns:1fr}#boksulTarotRoom .bt-results article{display:grid;grid-template-columns:minmax(80px,105px) 1fr;align-items:center;text-align:left}}
`
const fluffy='<path d="M36 72 Q20 46 40 40 Q38 24 56 24 Q68 10 82 24 Q100 19 109 32 Q123 32 126 48 Q139 59 123 78 Q131 92 112 100 Q96 114 78 105 Q58 118 42 103 Q23 102 29 85Z" fill="#fffdf7" stroke="#8e746a" stroke-width="2.5"/><path d="M39 63 Q17 55 21 82 Q25 98 42 92M121 63 Q143 55 139 82 Q135 98 118 92" fill="#fff8ed" stroke="#8e746a" stroke-width="2.2"/>'
const back='<svg viewBox="0 0 160 140" aria-hidden="true"><circle cx="80" cy="68" r="58" stroke="#ebcc8b" fill="#534e84" stroke-width="4"/>'+fluffy+'<circle cx="60" cy="70" r="5" fill="#413c54"/><circle cx="99" cy="70" r="5" fill="#413c54"/><path d="M74 80 Q80 74 86 80 L80 86Z" fill="#413c54"/><path d="M80 86 Q84 95 91 90 M80 86 Q76 95 69 90" stroke="#413c54" fill="none" stroke-width="2.5"/></svg>'
function portrait(card:TarotCard){
 const eyes=card.expression==='wink'?'<path d="M52 71 Q60 65 68 71" fill="none" stroke="#493f50" stroke-width="3" stroke-linecap="round"/><circle cx="99" cy="70" r="5" fill="#493f50"/>':card.expression==='calm'?'<path d="M52 70 Q60 77 68 70 M91 70 Q99 77 107 70" stroke="#493f50" fill="none" stroke-width="3" stroke-linecap="round"/>':'<circle cx="60" cy="70" r="5" fill="#493f50"/><circle cx="99" cy="70" r="5" fill="#493f50"/><circle cx="58" cy="68" r="1.4" fill="white"/><circle cx="97" cy="68" r="1.4" fill="white"/>'
 const mouth=card.expression==='wonder'?'<ellipse cx="80" cy="92" rx="4" ry="5" fill="#7f5354"/>':'<path d="M80 86 Q84 96 91 90 M80 86 Q76 96 69 90" stroke="#493f50" fill="none" stroke-width="2.5" stroke-linecap="round"/>'
 const spark=Array.from({length:7},(_,i)=>{const a=i*Math.PI*2/7+card.id*.12;return '<path d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1Z" fill="#fff3c8" transform="translate('+(80+Math.sin(a)*64).toFixed(1)+' '+(78+Math.cos(a)*65).toFixed(1)+')"/>'}).join('')
 // Each card has a distinct motif on Boksul's hat/pendant and original border. No human figures.
 return '<svg viewBox="0 0 160 215" role="img" aria-label="복슬이 '+card.name+'"><rect x="2" y="2" width="156" height="211" rx="13" fill="'+card.color+'" stroke="#78627e" stroke-width="3"/><rect x="8" y="8" width="144" height="199" rx="9" fill="none" stroke="#fff3c8" stroke-width="2"/><text x="80" y="22" font-size="12" text-anchor="middle" font-weight="bold" fill="#47394f">'+card.id+'</text><circle cx="80" cy="86" r="60" fill="#fff3c8" opacity=".54"/>'+spark+'<g transform="translate(8 36) scale(.9)">'+fluffy+'<circle cx="47" cy="84" r="6" fill="#f5b8bb" opacity=".8"/><circle cx="112" cy="84" r="6" fill="#f5b8bb" opacity=".8"/>'+eyes+'<path d="M74 80 Q80 74 86 80 L80 86Z" fill="#493f50"/>'+mouth+'<path d="M48 106 Q80 122 112 106 L105 130 Q80 138 55 130Z" fill="'+card.color+'" stroke="#8e746a" stroke-width="2"/><circle cx="80" cy="126" r="10" fill="#fff3c8"/><text x="80" y="131" font-size="14" text-anchor="middle">'+card.symbol+'</text><circle cx="80" cy="20" r="20" fill="#fff3c8" stroke="#8e746a" stroke-width="1.5"/><text x="80" y="28" font-size="23" text-anchor="middle">'+card.symbol+'</text></g><text x="80" y="191" font-size="'+(card.name.length>6?'10':'13')+'" font-weight="bold" text-anchor="middle" fill="#493f50">'+card.name+'</text></svg>'
}
export function boksulTarotRoom(){
 const dialog=document.createElement('dialog')
 dialog.id='boksulTarotRoom';dialog.setAttribute('aria-labelledby','bt-title')
 dialog.innerHTML='<style>'+style+'</style><header><h2 id="bt-title"><small>꾸버랜드 · 보드게임 살롱</small>복슬이의 타로 테이블</h2><button type="button" data-bt-close aria-label="닫기">×</button></header><p class="bt-note">복슬이 카드로 즐겁게 마음을 돌아보는 놀이입니다. 실제 미래 예측이 아니며, 무료로 기기 안에서만 즐겨요.</p><div class="bt-controls" role="group" aria-label="카드 수"><button type="button" data-bt-count="1">한 장</button><button type="button" data-bt-count="3">세 장</button><button type="button" class="bt-reset" data-bt-reset>다시 섞기</button></div><p data-bt-status role="status" aria-live="polite"></p><div class="bt-deck" aria-label="뒤집힌 카드"></div><div class="bt-results" aria-label="선택한 카드"></div>'
 document.body.append(dialog)
 const get=<E extends HTMLElement=HTMLElement>(s:string)=>dialog.querySelector<E>(s)!
 let count:TarotCount=1,deck=shuffleTarot(),selected:TarotCard[]=[]
 const results=get('.bt-results'),cards=get('.bt-deck')
 function reset(next=count){count=next;deck=shuffleTarot();selected=[];draw()}
 function draw(){
  for(const n of [1,3])get('[data-bt-count="'+n+'"]').setAttribute('aria-pressed',String(n===count))
  get('[data-bt-status]').textContent=selected.length===count?'복슬이 카드와 함께 마음을 돌아봐요. 다시 섞어도 좋아요!':'뒤집힌 카드 '+(count-selected.length)+'장을 선택해 주세요.'
  cards.replaceChildren()
  // Seven hidden options from the shuffled twenty-two-card deck.
  deck.slice(0,7).forEach((card,i)=>{
   const button=document.createElement('button');button.type='button';button.dataset.btPick=String(i)
   button.setAttribute('aria-label','복슬이 카드 '+(i+1));button.disabled=selected.length===count||selected.some(c=>c.id===card.id)
   button.innerHTML=back+'<span aria-hidden="true">'+(i+1)+'</span>'
   button.onclick=()=>{selected=pickTarot(deck,selected,i,count);draw();const next=cards.querySelector<HTMLButtonElement>('button:not(:disabled)');(next??get<HTMLButtonElement>('[data-bt-reset]')).focus()}
   cards.append(button)
  })
  const positions=['지금 내 마음','내가 가진 힘','오늘 작은 행동']
  results.innerHTML=selected.map((c,i)=>'<article data-bt-card="'+c.id+'">'+portrait(c)+'<div><span class="bt-label">'+(count===1?'오늘의 생각거리':positions[i])+'</span><h3>'+c.name+'</h3><p>'+c.reflection+'</p></div></article>').join('')
 }
 get<HTMLButtonElement>('[data-bt-close]').onclick=()=>close()
 get<HTMLButtonElement>('[data-bt-reset]').onclick=()=>reset()
 for(const n of [1,3] as const)get<HTMLButtonElement>('[data-bt-count="'+n+'"]').onclick=()=>reset(n)
 function open(){if(dialog.open)return;reset(1);dialog.showModal()}
 function close(){if(dialog.open)dialog.close()}
 return {open,close,opened:()=>dialog.open}
}
