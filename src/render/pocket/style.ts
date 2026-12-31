// Bag pocket stylesheet.
export const pocketStyle=`
#fishBook{background:#fffaea;border:0;border-radius:64px;box-shadow:0 5px 0 #d8c096,0 24px 60px #12302e66;width:min(760px,96vw)}
#fishBook .bagTop{background:none;border:0;padding:14px 38px 4px;box-shadow:none}
#fishBook .bagTop::before,#fishBook .bagTop::after{display:none}
#fishBook .bagTop h2{color:#5f4636;font-size:21px}
#fishBook .miles{background:#ffeebb;box-shadow:none;border-radius:12px}
#fishBook#fishBook #closeBag{width:44px;height:44px;background:#efe3c6;color:#5f4636;box-shadow:none;border:0;border-radius:50%}
#fishBook nav{display:flex;background:none;border:0;padding:2px 26px 6px;gap:0}
#fishBook nav button:nth-child(n){flex:1 1 auto;background:none;color:#785f45;box-shadow:none;border:0;border-radius:0;font-size:clamp(13px,3.6vw,15px);padding:4px 0 7px;min-height:44px;transform:none;margin:0}
#fishBook nav button[aria-pressed=true]:nth-child(n){background:var(--brush);color:#135e50}
#fishBook nav button[aria-pressed=true]::before{display:none}
#fishBook nav button:hover{color:#126458}
#fishBook nav button:focus-visible{outline-offset:-2px}
#fishBook .bagBody{padding:6px 20px 16px}
/* A long wardrobe slides under the mouse while the pet stays in view. */
#fishBook .bagBody.dragging,#fishBook .bagBody.dragging *{cursor:grabbing;user-select:none;-webkit-user-select:none}
@media(min-width:561px){#fishBook .petPreview{position:sticky;top:0;align-self:start}}
#fishBook .bagFoot{background:none;border:0;font-size:13px;color:#796449;padding:4px 8px 12px}
/* A soft pebble rather than a card: round shoulders, a rounder belly. */
#fishBook .pocket{background:#f9f1db;border-radius:46% 46% 42% 42%/30% 30% 24% 24%;padding:16px 46px 14px;box-shadow:none}
#fishBook .pocketBar{margin:0 12px 8px;border:0!important;padding:0!important}
/* The island stays in view behind the bag. */
#fishBook::backdrop{background:#2a1d1638;backdrop-filter:none;-webkit-backdrop-filter:none}
/* Things turn up one after another when the bag opens, not on every redraw. */
#fishBook .pocket.opening .pocketGrid :is(button,.freeSlots i){animation:slotPop .24s cubic-bezier(.2,1.5,.45,1) backwards;animation-delay:calc(var(--n)*13ms)}
@keyframes slotPop{from{scale:.3;opacity:0}}
#fishBook .pocketGrid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(var(--wideRows),68px);grid-auto-rows:0;overflow:hidden;padding:30px 0 26px;margin:-26px 0 -6px;pointer-events:none}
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
#fishBook .freeSlots i{width:18px;height:18px;border-radius:50%;background:#ebdfbf;justify-self:center;margin-top:20px;opacity:var(--wideShown);transform:translateY(var(--wide))}
#fishBook .pocketHint{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 10px;min-height:44px;padding:6px 8px;color:#6d5c49}
#fishBook .pocketHint :is(.toolHint,.stockHint){padding:0;font-size:13px;color:inherit;text-align:left;flex:0 1 auto;max-width:100%}
/* One hint at a time: the stock hint wins once something is picked. */
#fishBook .pocket:not(:has(.itemSlots [data-item][aria-pressed=true])) .stockHint,
#fishBook .pocket:has(.itemSlots [data-item][aria-pressed=true]) .toolHint{display:none}
/* The book, the museum and the wardrobe lie on the same pebbles as the bag. */
#fishBook .bookDoor{width:100%;min-height:48px;padding:6px;margin-bottom:10px;font-weight:800;background:none;color:#215f51;border:0;border-bottom:2px dotted #e7d6af;border-radius:0;box-shadow:none}
#fishBook .guideIndex{display:flex;align-items:stretch;gap:4px;margin:0 0 6px}
#fishBook .guideIndex button.bookDoor{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0 9px;width:auto;flex:1;margin:0;font-size:14px;letter-spacing:-.02em}
#fishBook #monsterGuide{white-space:pre-line}
#fishBook .guideIndex small{color:#84694f;font-weight:650;font-size:12px}
#fishBook .bookDoor:is(:hover,:focus-visible){background:var(--brush)}
#fishBook#fishBook .catchFilters{background:#fffaea}
#fishBook#fishBook :is(select,#fishSearch){min-height:44px;min-width:0;border:0;background:#f7eed6;color:#5f4636;box-shadow:none;border-radius:12px;padding-inline:12px}
#fishBook#fishBook .fishGrid article{background:none;border:0;border-radius:0;padding:10px 6px;box-shadow:none;border-bottom:2px dotted #e7d6af}
#fishBook#fishBook .fishGrid article.bugCard{display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center;position:relative}
#fishBook#fishBook .bugPhoto{display:grid;place-items:center;width:110px;height:clamp(74px,22vw,104px);margin:0}
#fishBook#fishBook .bugPhoto svg{width:84px;height:84px;margin:0}
#fishBook .fieldGuide small,#fishBook .bugCard small{font-size:13px}
#fishBook#fishBook .bugPhoto.unmet svg{filter:brightness(0);opacity:.43}
#fishBook#fishBook .fishGrid article.inCart{background:#eaf6dc;box-shadow:inset 0 0 0 3px #1f7d69}
#fishBook#fishBook .fishGrid article>button{min-height:44px;width:92%;border-radius:13px;background:#f3ead0;color:#6d5138;box-shadow:0 2px 0 #dcc69a}
#fishBook#fishBook .fishGrid article>button:first-of-type,#fishBook#fishBook #visitTank{background:#1f7d69;color:#fffbe8;box-shadow:0 2px 0 #125445}
#fishBook .pocketHint .emptyHand{display:flex;align-items:center;gap:5px;min-height:44px;background:#f3ead0;border-radius:13px;padding:5px 12px;font-size:13px;border:1px solid #dcc69a;box-shadow:0 2px 0 #dcc69a}
#fishBook .pocketHint .emptyHand svg{width:20px}
#fishBook .pocketHint .emptyHand kbd{display:none}
#fishBook .pocketHint .emptyHand[aria-pressed=true]{background:#ffd66b;border-color:#d9a43f;box-shadow:0 2px 0 #d9a43f}
#fishBook .pocketBar{display:flex;align-items:center;justify-content:space-between;gap:6px}
#fishBook .pocketBar .shelfTitle{margin:0;white-space:nowrap}
#fishBook .pocketBar h3{color:#73543b;font-size:15px}
#fishBook .pocketBar h3::before{display:none}
#fishBook#fishBook .pocketBar .supplyGroups{flex:none;width:112px;min-height:44px;font:inherit;font-size:14px;color:#205f50;background:var(--brush);border:0;box-shadow:none;border-radius:0;text-align:center;padding:0 5px}
/* Tap anywhere on the illustration to open the page. The button stays in
   the tab order and carries the same name as the visible entry. */
#fishBook .fieldGuide .fishCard{position:relative}
#fishBook#fishBook .fieldGuide .fishCard>button[data-study]{position:absolute;inset:0;height:100%;width:100%;background:none;border:0;box-shadow:none;color:transparent;scale:1;z-index:1}
#fishBook .fieldGuide .fishPlate{background:none}
#fishBook .fieldGuide .fishPlate:after{display:none}
#fishBook .fieldGuide .fishPlate.missing canvas{opacity:.56}
#fishBook .fieldGuide .fishCard:is(:hover,:focus-within) strong,#fishBook .bugCard:is(:hover,:focus-within) strong{background:var(--brush);padding-inline:8px}
#fishBook#fishBook .fishGrid .bugCard>button[data-track-bug]{position:absolute;inset:0;width:100%;height:100%;margin:0;border:0;box-shadow:none;color:transparent;background:none;scale:1}
#fishBook#fishBook .fishGrid .bugCard>button[data-donate-bug]{position:relative;background:#ffe195;color:#614523;box-shadow:none}

#fishBook .fishGrid:has(.bugCard),#fishBook .fieldGuide{gap:4px 9px}
#fishBook .fishGrid:has(.bugCard) article,#fishBook .fieldGuide article{padding-block:9px}
#fishBook .pocketLinks{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:9px 7px;margin:10px 0 6px;align-items:stretch}
#fishBook .pocketLinks button{display:flex!important;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;width:auto!important;height:100%;margin:0!important;padding:4px 2px!important;min-height:76px;border:0!important;border-radius:13px!important;background:#fffdf4!important;color:#5f4636!important;box-shadow:0 2px 0 #ebddbd!important;font-size:13px;font-weight:800;line-height:1.25;text-align:center;word-break:keep-all;white-space:normal}
#fishBook .pocketLinks button svg{margin:0!important;box-sizing:border-box;width:40px!important;height:40px!important;padding:0!important;flex:none}
#fishBook .pocketLinks button svg~svg{display:none}
#fishBook .pocketLinks button :is(span,small){margin:0;font-size:12px;font-weight:600;color:#795e4d}
#fishBook .pocketLinks button:is(:hover,:focus-visible){background:var(--brush)!important}
#fishBook .wildBasket{background:#f6f3dd;border:0;border-radius:24px}
#fishBook .warehouse{border:0;margin:0;padding:0}
#fishBook .warehouse>.animalKit{border:0;background:#f7eed6;border-radius:20px;padding:9px 16px}
#fishBook .harborBook{margin-top:9px}
#fishBook .harborBook{padding:12px 14px 14px;border-radius:24px;background:#fffdf4;box-shadow:inset 0 0 0 3px #f3e6c5}
#fishBook .harborBook h3{margin:0;font-size:14px;color:#8a6f55}
#fishBook .harborBook h3 b{float:right}
 #fishBook summary{min-height:44px;align-content:center}
@media(max-width:720px){
 #fishBook{border-radius:42px}
 #fishBook .bagTop{padding:14px 20px 6px}
 #fishBook nav{padding:0 14px 8px}
 #fishBook .bagBody{padding:4px 11px 12px}
 #fishBook .pocket{padding:12px 12px 10px;border-radius:44% 44% 40% 40%/17% 17% 13% 13%}
 #fishBook .pocketGrid :is(button,.freeSlots i){transform:translateY(var(--slim))}
 #fishBook .freeSlots i{opacity:var(--slimShown)}
 #fishBook .pocketGrid{grid-template-columns:repeat(5,minmax(0,1fr));grid-template-rows:repeat(var(--slimRows),70px)}
 #fishBook .pocketGrid button{width:66px;height:69px;border-radius:13px;align-content:start;padding-top:3px}
 #fishBook .pocketGrid button>:is(svg,.bagSprite,.toolSprite){width:40px;height:40px}
 #fishBook .pocketGrid button>b{top:33px;bottom:auto;right:3px}
 /* No hover on a phone, so each slot keeps a small caption. */
 #fishBook .pocketGrid strong{opacity:1;background:none;color:#7a5f49;font-size:12.5px;padding:0;bottom:6px;translate:-50% 0;letter-spacing:-.02em}
 #fishBook .pocketGrid button:is(:hover,:focus-visible) strong{color:#5f4636}
 #fishBook .pocketGrid button:disabled>span{bottom:-6px;font-size:11px}
 #fishBook .pocketLinks{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
}
@media(prefers-reduced-motion:reduce){#fishBook .pocket.opening .pocketGrid :is(button,.freeSlots i){animation:none!important}#fishBook .pocketGrid button>*{transition:none!important}}
#fishBook .relicShelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:8px;margin-top:10px}
#fishBook#fishBook .relicShelf button{min-height:44px;padding:9px 13px;border-radius:13px;background:#fffdf4;color:#5d4233;box-shadow:inset 0 0 0 2px #f0e1bd,0 2px 0 #dfcba0;font-size:13.5px;font-weight:800;text-align:left;text-decoration:none}
#fishBook#fishBook .relicShelf button[aria-pressed=true]{background:#e0f1d8;color:#205e4c;box-shadow:inset 0 0 0 2px #1f7d69,0 2px 0 #125445}
#fishBook .relicShelf h4{grid-column:1/-1;margin:0;font-size:14px}
`
