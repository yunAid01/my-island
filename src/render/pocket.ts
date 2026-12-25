import type {Settlement} from '../world/settlement.ts'
import {menuPhoto} from './menu-photo.ts'

// The first page of the bag: one pocket of roomy slots. Tools, supplies and
// foraged things sit side by side, and free slots stay visible as faint dots.
export const pocketSpaces=40

// Depth of a slot below the middle of its row.
export function arc(i:number,columns:number){
 const u=(i%columns)/(columns-1)*2-1
 return Math.round((columns>6?26:15)*u*u)
}

let lastOpen=-Infinity
type Actions={fish:number,openFish:()=>void}
export function pocket(body:HTMLElement,s:Settlement,actions:Actions){
 const find=<E extends HTMLElement>(q:string)=>body.querySelector<E>(q)
 // On a trip the bag has no tool shelf or foraging basket, only what is carried.
 const tools=find('.toolSlots')??Object.assign(document.createElement('div'),{className:'toolSlots'}),items=find('.itemSlots')!
 const gear=find('.equip'),store=find('.warehouse')!,basket=find('.wildBasket')
 const sheet=document.createElement('section')
 sheet.className='pocket'
 const grid=document.createElement('div')
 grid.className='pocketGrid'
 function slot(id:string,icon:string,name:string,count:number,run:()=>void){
  const b=document.createElement('button')
  b.type='button';b.dataset.pocket=id
  b.innerHTML=icon+'<strong>'+name+'</strong><b>'+count.toLocaleString('ko')+'</b>'
  b.setAttribute('aria-label',name+' '+count+'개')
  b.onclick=run
  return b
 }
 const extra=document.createElement('div')
 extra.className='itemSlots'
 for(const kind of ['flower','mushroom'] as const){
  const n=s.forage?.[kind]??0
  if(n)extra.append(slot(kind,menuPhoto(kind),kind==='flower'?'들꽃':'버섯',n,()=>basket?.scrollIntoView({block:'nearest'})))
 }
 if(actions.fish)extra.append(slot('fish',menuPhoto('fish'),'물고기',actions.fish,actions.openFish))
 const free=document.createElement('div')
 free.className='freeSlots'
 free.setAttribute('aria-hidden','true')
 free.innerHTML='<i></i>'.repeat(pocketSpaces)
 grid.append(tools,items,extra,free)
 // Rows hang in a gentle arc. The shelf redraws itself when it is sorted, so
 // the places are handed out again each time.
 const hang=()=>[tools,items,extra,free].flatMap(part=>Array.from(part.children) as HTMLElement[]).forEach((node,i)=>{
  node.style.setProperty('--n',String(i))
  node.style.setProperty('--wide',arc(i,8)+'px')
  node.style.setProperty('--slim',arc(i,5)+'px')
  // Four full rows on either layout; the rest waits until it is needed.
  node.style.setProperty('--wideShown',i<32?'1':'0')
  node.style.setProperty('--slimShown',i<20?'1':'0')
 })
 hang()
 new MutationObserver(hang).observe(items,{childList:true})
 // Sorting controls and both hints keep their own handlers, only their place changes.
 const bar=document.createElement('div')
 bar.className='pocketBar'
 bar.append(...store.querySelectorAll(':scope>.shelfTitle'))
 const hints=document.createElement('div')
 hints.className='pocketHint'
 const toolHint=gear?.querySelector('.toolHint')
 if(toolHint)hints.append(toolHint)
 hints.append(store.querySelector('.stockHint')!)
 const bare=gear?.querySelector<HTMLElement>('[data-tool=""]')
 if(bare){bare.classList.add('emptyHand');hints.prepend(bare)}
 sheet.append(grid,hints)
 const relics=gear?.querySelector('.relicShelf')
 if(relics)sheet.append(relics)
 // Doors to other rooms of the game: small cards instead of full-width rows.
 const links=document.createElement('div')
 links.className='pocketLinks'
 for(const id of ['suppliesBtn','openAvatars','openGarage','openYard','openDecor','openTales','bugGuide']){
  const b=find('#'+id)
  if(b)links.append(b)
 }
 for(const [id,name] of [['bugGuide','bug0'],['openTales','help']] as const)links.querySelector('#'+id)?.insertAdjacentHTML('afterbegin',menuPhoto(name))
 if(gear)gear.replaceWith(sheet)
 else body.prepend(sheet)
 if(performance.now()-lastOpen>900)sheet.classList.add('opening')
 lastOpen=performance.now()
 setTimeout(()=>sheet.classList.remove('opening'),900)
 sheet.after(bar,links)
 return sheet
}

export const pocketStyle=`
#fishBook{background:#fffaea;border:0;border-radius:64px;box-shadow:0 5px 0 #d8c096,0 24px 60px #12302e66;width:min(760px,96vw)}
#fishBook .bagTop{background:none;border:0;padding:14px 38px 4px;box-shadow:none}
#fishBook .bagTop::before,#fishBook .bagTop::after{display:none}
#fishBook .bagTop h2{color:#5f4636;font-size:21px}
#fishBook .miles{background:#ffeebb;box-shadow:none;border-radius:12px}
#fishBook#fishBook #closeBag{width:44px;height:44px;background:#efe3c6;color:#5f4636;box-shadow:none;border:0;border-radius:50%}
#fishBook nav{background:none;border:0;padding:4px 32px 10px;gap:5px}
#fishBook nav button,#fishBook nav button:nth-child(n){background:#f3ead0;color:#7a5f49;box-shadow:none;border:0;border-bottom:3px solid #dfcda3;border-radius:12px 12px 5px 5px;padding:10px 0 8px;min-height:44px;transform:none;margin:0}
#fishBook nav button[aria-pressed=true]{background:#1f7d69;border-color:#125445;color:#fffbe8}
#fishBook nav button[aria-pressed=true]::before{display:none}
#fishBook .bagBody{padding:4px 20px 18px}
#fishBook .bagFoot{background:none;border:0;color:#8a7359;padding:4px 8px 12px}
/* A soft pebble rather than a card: round shoulders, a rounder belly. */
#fishBook .pocket{background:#fffdf4;border-radius:46% 46% 42% 42%/30% 30% 24% 24%;padding:16px 46px 14px;box-shadow:inset 0 0 0 3px #f3e6c5,inset 0 7px 18px #b793531c}
#fishBook .pocketBar{margin:10px 12px 0;border:0!important;padding:0!important}
/* The island stays in view behind the bag. */
#fishBook::backdrop{background:#2a1d1638;backdrop-filter:none;-webkit-backdrop-filter:none}
/* Things turn up one after another when the bag opens, not on every redraw. */
#fishBook .pocket.opening .pocketGrid :is(button,.freeSlots i){animation:slotPop .24s cubic-bezier(.2,1.5,.45,1) backwards;animation-delay:calc(var(--n)*13ms)}
@keyframes slotPop{from{scale:.3;opacity:0}}
#fishBook .pocketGrid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(4,71px);grid-auto-rows:0;overflow:hidden;padding:30px 0 26px;margin:-26px 0 -6px;pointer-events:none}
#fishBook .pocketGrid :is(.toolSlots,.itemSlots,.freeSlots){display:contents}
#fishBook .pocketGrid button{pointer-events:auto;min-height:0;height:70px;width:70px;max-width:100%;justify-self:center;align-self:start;padding:0;margin:0;transform:translateY(var(--wide));border:0;border-radius:50%;background:none;box-shadow:none;display:grid;place-items:center;position:relative;overflow:visible}
#fishBook .pocketGrid button>:is(svg,.bagSprite,.toolSprite){grid-area:1/1;width:54px;height:54px;margin:0;filter:drop-shadow(0 2px 0 #7a553028);transition:transform .14s}
#fishBook .pocketGrid button>.bagSprite{width:56px;height:56px}
#fishBook .pocketGrid button:not(:disabled):is(:hover,:focus-visible){background:#fff0c4;filter:none;z-index:3}
#fishBook .pocketGrid button:not(:disabled):is(:hover,:focus-visible)>:is(svg,.bagSprite,.toolSprite){transform:translateY(-3px)}
#fishBook .pocketGrid button[aria-pressed=true]{background:#ffd66b;box-shadow:none}
#fishBook .pocketGrid button[aria-pressed=true]::after{display:none}
#fishBook .pocketGrid kbd{display:none}
#fishBook .pocketGrid button>b,#fishBook .pocketGrid button>span{position:absolute;right:4px;bottom:4px;padding:0;border-radius:0;background:none;font-size:15px;font-weight:900;color:#6d5138;text-shadow:0 0 3px #fffdf4,0 0 3px #fffdf4,0 1px 3px #fffdf4;letter-spacing:-.03em}
#fishBook .pocketGrid button:disabled{background:none}
#fishBook .pocketGrid button:disabled .toolSprite{opacity:.3;filter:grayscale(1)}
#fishBook .pocketGrid [data-count="0"]>.bagSprite{opacity:.34;filter:grayscale(.7)}
#fishBook .pocketGrid [data-count="0"]>b{display:none}
#fishBook .pocketGrid button:disabled>span{font-size:11px;right:0;left:0;text-align:center;color:#94795c}
/* The name floats over the slot you point at. */
#fishBook .pocketGrid strong{position:absolute;bottom:calc(100% - 5px);left:50%;translate:-50% 0;white-space:nowrap;padding:5px 13px;border-radius:17px;background:#2f9c86;color:#fffdf0;font-size:13px;line-height:1.3;opacity:0;pointer-events:none;z-index:4}
#fishBook .pocketGrid button:is(:hover,:focus-visible) strong{opacity:1}
#fishBook .freeSlots i{width:26px;height:26px;border-radius:50%;background:#f3e9d2;justify-self:center;margin-top:20px;opacity:var(--wideShown);transform:translateY(var(--wide))}
#fishBook .pocketHint{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 10px;min-height:44px;padding:6px 8px;color:#6d5c49}
#fishBook .pocketHint :is(.toolHint,.stockHint){padding:0;font-size:13px;color:inherit;text-align:left;flex:0 1 auto;max-width:100%}
/* One hint at a time: the stock hint wins once something is picked. */
#fishBook .pocket:not(:has(.itemSlots [data-item][aria-pressed=true])) .stockHint,
#fishBook .pocket:has(.itemSlots [data-item][aria-pressed=true]) .toolHint{display:none}
/* The book, the museum and the wardrobe lie on the same pebbles as the bag. */
#fishBook .bookDoor{display:inline-block;width:100%;min-height:58px;padding:10px 8px;margin:4px 0 10px;background:linear-gradient(155deg,#fffaea,#f6e8c8);color:#5f4636;border:1px solid #dcc69a;border-radius:14px;box-shadow:0 2px 0 #dcc69a;font-weight:800;vertical-align:top}
#fishBook .bookDoor:has(+.bookDoor),#fishBook .bookDoor+.bookDoor{width:calc(50% - 4px)}
#fishBook .bookDoor+.bookDoor{margin-left:8px}
#fishBook .bookDoor:is(:hover,:focus-visible){background:#ffeab0}
#fishBook#fishBook .catchFilters{background:#fffaea}
#fishBook#fishBook :is(select,#fishSearch){min-height:44px;border:0;background:#fffdf4;color:#5f4636;box-shadow:inset 0 0 0 2px #ecdcb6;border-radius:14px}
#fishBook#fishBook .fishGrid article{background:#fffdf4;border:0;border-radius:28px;padding:14px 10px;box-shadow:inset 0 0 0 3px #f3e6c5,inset 0 7px 18px #b793531c}
#fishBook#fishBook .fishGrid article:has(.bugPhoto){display:flex;flex-direction:column;align-items:center;gap:4px}
#fishBook#fishBook .bugPhoto{display:grid;place-items:center;width:112px;height:112px;margin:2px auto 4px;border-radius:50%;background:#e6f1d3}
#fishBook#fishBook .bugPhoto svg{width:96px;height:96px;margin:0}
#fishBook#fishBook .bugPhoto.unmet{background:#f3ead0}
#fishBook#fishBook .bugPhoto.unmet svg{filter:brightness(0);opacity:.16}
#fishBook#fishBook .fishGrid article.inCart{background:#eaf6dc;box-shadow:inset 0 0 0 3px #1f7d69}
#fishBook#fishBook .fishGrid article>button{min-height:44px;width:92%;border-radius:13px;background:#f3ead0;color:#6d5138;box-shadow:0 2px 0 #dcc69a}
#fishBook#fishBook .fishGrid article>button:first-of-type,#fishBook#fishBook #visitTank{background:#1f7d69;color:#fffbe8;box-shadow:0 2px 0 #125445}
#fishBook .pocketHint .emptyHand{display:flex;align-items:center;gap:5px;min-height:44px;background:#f3ead0;border-radius:13px;padding:5px 12px;font-size:13px;border:1px solid #dcc69a;box-shadow:0 2px 0 #dcc69a}
#fishBook .pocketHint .emptyHand svg{width:20px}
#fishBook .pocketHint .emptyHand kbd{display:none}
#fishBook .pocketHint .emptyHand[aria-pressed=true]{background:#ffd66b;border-color:#d9a43f;box-shadow:0 2px 0 #d9a43f}
#fishBook .pocketBar{display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:space-between;border-top:2px dotted #eadcb9;padding-top:10px}
#fishBook .pocketBar .shelfTitle{margin:0;gap:5px;flex:0 1 auto}
#fishBook .pocketBar h3{color:#8a6f55;font-size:14px;margin-right:4px}
#fishBook .pocketBar h3::before{display:none}
#fishBook .pocketBar button[aria-pressed]{background:#f3ead0;color:#7a5f49;border:0;border-radius:12px;box-shadow:0 2px 0 #dcc69a!important;min-height:44px!important;padding:4px 12px;flex:none!important}
#fishBook .pocketBar button[aria-pressed=true]{background:#1f7d69;color:#fffbe8;box-shadow:0 2px 0 #125445!important}
#fishBook .pocketLinks{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:9px 7px;margin:10px 0 6px;align-items:stretch}
#fishBook .pocketLinks button{display:flex!important;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;width:auto!important;height:100%;margin:0!important;padding:6px 3px 7px!important;min-height:84px;border:1px solid #dcc69a!important;border-radius:13px!important;background:linear-gradient(155deg,#fffaea,#f6e8c8)!important;color:#5f4636!important;box-shadow:0 2px 0 #dcc69a!important;font-size:12px;font-weight:800;line-height:1.25;text-align:center;word-break:keep-all;white-space:normal}
#fishBook .pocketLinks button svg{margin:0!important;box-sizing:border-box;width:44px!important;height:44px!important;padding:0!important;flex:none}
#fishBook .pocketLinks button svg~svg{display:none}
#fishBook .pocketLinks button span{margin:0;font-size:11px;font-weight:600;color:#8a6f55}
#fishBook .pocketLinks button:is(:hover,:focus-visible){background:#ffeab0!important}
#fishBook .wildBasket{background:#f6f3dd;border:0;border-radius:24px}
#fishBook .warehouse{border:0;margin:0;padding:0}
#fishBook .warehouse>.animalKit{border:0;background:#f7eed6;border-radius:20px;padding:9px 16px}
#fishBook .harborBook{margin-top:9px}
#fishBook .harborBook{padding:12px 14px 14px;border-radius:24px;background:#fffdf4;box-shadow:inset 0 0 0 3px #f3e6c5}
#fishBook .harborBook h3{margin:0;font-size:14px;color:#8a6f55}
#fishBook .harborBook h3 b{float:right}
#fishBook .relicShelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:8px;margin-top:10px}
#fishBook#fishBook .relicShelf button{min-height:44px;padding:9px 13px;border-radius:13px;background:#fffdf4;color:#5d4233;box-shadow:inset 0 0 0 2px #f0e1bd,0 2px 0 #dfcba0;font-size:13.5px;font-weight:800;text-align:left;text-decoration:none}
#fishBook#fishBook .relicShelf button[aria-pressed=true]{background:#e0f1d8;color:#205e4c;box-shadow:inset 0 0 0 2px #1f7d69,0 2px 0 #125445}
#fishBook .relicShelf h4{grid-column:1/-1;margin:0;font-size:14px}
@media(max-width:720px){
 #fishBook{border-radius:42px}
 #fishBook .bagTop{padding:14px 20px 6px}
 #fishBook nav{padding:4px 14px 8px}
 #fishBook .bagBody{padding:4px 11px 12px}
 #fishBook .pocket{padding:16px 12px 14px;border-radius:44% 44% 40% 40%/17% 17% 13% 13%}
 #fishBook .pocketGrid :is(button,.freeSlots i){transform:translateY(var(--slim))}
 #fishBook .freeSlots i{opacity:var(--slimShown)}
 #fishBook .pocketGrid{grid-template-columns:repeat(5,minmax(0,1fr));grid-template-rows:repeat(4,79px)}
 #fishBook .pocketGrid button{width:66px;height:76px;border-radius:13px;align-content:start;padding-top:3px}
 #fishBook .pocketGrid button>:is(svg,.bagSprite,.toolSprite){width:44px;height:44px}
 #fishBook .pocketGrid button>b{top:33px;bottom:auto;right:3px}
 /* No hover on a phone, so each slot keeps a small caption. */
 #fishBook .pocketGrid strong{opacity:1;background:none;color:#7a5f49;font-size:11px;padding:0;bottom:7px;translate:-50% 0;letter-spacing:-.06em}
 #fishBook .pocketGrid button:is(:hover,:focus-visible) strong{color:#5f4636}
 #fishBook .pocketGrid button:disabled>span{bottom:-4px;font-size:10px}
 #fishBook .pocketLinks{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
}
@media(prefers-reduced-motion:reduce){#fishBook .pocket.opening .pocketGrid :is(button,.freeSlots i){animation:none!important}#fishBook .pocketGrid button>*{transition:none!important}}
`
