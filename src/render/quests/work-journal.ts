import {inventoryPaper} from '../hud/inventory-paper.ts'
import {toolMenuStyle} from '../hud/tool-menu.ts'
import {fetchSheet} from '../icons/sheets.ts'
export function workJournal():void{
 if(document.getElementById('work-journal'))return
 const style=document.createElement('style')
 style.id='work-journal'
 style.textContent=`
#studio,#fishBook{
 --ink:#593f32;--jade:#26796a;--shell:#fff5d8;--cloth:repeating-linear-gradient(45deg,#ffffff10 0 4px,transparent 4px 10px),#26796a;
 color:var(--ink);background:radial-gradient(#b5844b29 .9px,transparent 1px) 0 0/15px 15px,#fff9e8;
 border:4px solid #fffdf0;border-radius:30px 23px 34px 21px;box-shadow:0 3px #eac993,0 7px #bb815e,0 10px #604632,0 22px 50px #35241657;
 scrollbar-color:#bfa483 transparent;scrollbar-width:thin;
}
#studio::backdrop,#fishBook::backdrop{background:#4a2f1f7a}
#studio button,#fishBook button{font-family:inherit;cursor:pointer}
#studio button:disabled,#fishBook button:disabled{cursor:default}
#studio button:focus-visible,#fishBook button:focus-visible{outline:3px solid #e96844;outline-offset:2px}
#fishBook .bagTop{
 background:var(--cloth);color:white;border-bottom:2px dashed #fcf4ca99;box-shadow:0 4px var(--jade);
}
#fishBook #closeBag{
 flex:none;background:#ed7258;color:white;box-shadow:0 3px #9d452f,inset 0 0 0 2px #ffcc94;border-radius:42% 54% 48% 46%;font-weight:800
}
#studio{padding:6px}
#studio article,#studio>small{display:block;padding:0 12px 10px}
#fishBook nav{gap:4px;padding:0 10px;border-bottom:2px solid #d4b779}
#fishBook nav{padding-top:12px;background:#fce6b9}
#fishBook nav button{
 color:var(--ink);background:#f6d298;box-shadow:inset 0 -3px #8152241a;border-radius:13px 15px 0 0;
 font-weight:800;padding-block:10px;position:relative;
}
#fishBook nav button:nth-child(2n){background:#ffc7a9}
#fishBook nav button:nth-child(3n){background:#cde2a5}
#fishBook nav button[aria-pressed=true]{background:var(--jade);color:white;box-shadow:0 2px #155445}
#fishBook nav button[aria-pressed=true]::before{
 content:"";position:absolute;width:26px;height:7px;left:calc(50% - 13px);top:-3px;transform:rotate(-6deg);
 background:repeating-linear-gradient(45deg,#fff4 0 3px,transparent 3px 6px),#ffc559;
}
#studio article div{border-color:#cfb991}
#studio article button,#fishBook .shelfTitle button,#fishBook :is(#openYard,#openDecor){
 border-radius:10px 15px 11px 13px;background:var(--jade);color:white;box-shadow:0 2px #185849;font-weight:700
}
#studio article button:disabled{background:#e7e0d1;color:#705c47;opacity:1;box-shadow:0 2px #c4b69e}
#studio article :is(.buildTools,.seeds) button,#studio article nav button:enabled,
#fishBook .shelfTitle button[aria-pressed=false]{background:#ffdf95;color:var(--ink);box-shadow:0 2px #cd9158}
#studio article nav button:disabled{background:var(--jade);color:white}
#studio .buildCard b,#fishBook h3{color:var(--jade)}
#studio .buildCard b::before,#fishBook h3::before{content:"";display:inline-block;width:7px;height:13px;border-radius:65% 25%;margin-right:6px;transform:rotate(27deg);background:#ed7258}
#fishBook .bagTop>svg{filter:drop-shadow(0 2px 0 white)}
#fishBook .miles{border-radius:11px 15px 12px 10px;box-shadow:0 3px #c18348}
#fishBook .toolSlots button,#fishBook .itemSlots button{
 background:#f5e6c6;border-radius:48% 47% 16px 12px;
 box-shadow:inset 0 3px 0 #8764371c;border-bottom:2px solid #debd84
}
#fishBook .toolSlots button{background:#e2efd7;border-color:#b2cba0}
#fishBook .toolSlots kbd{left:0;top:0}
#fishBook .itemSlots b{display:inline-block;padding:0 7px;background:#fffae8;border-radius:6px}
#fishBook .bagFoot{background:#f6e4bb;border-top:2px dashed #d0ad71;color:var(--ink)}
#fishBook #openTales{border:2px dashed #c1a078;background:#ffedc1;border-radius:8px 14px 9px 12px}
#fishBook .petPicker button,#fishBook .fishGrid article,#fishBook .coatOptions button{border-radius:13px 11px 19px 14px}
@media(max-width:490px){
 #fishBook .shelfTitle:has(#openYard,#openDecor){flex-wrap:wrap;gap:5px}
 #fishBook .shelfTitle:has(#openYard,#openDecor) h3{flex-basis:100%}
 #fishBook .shelfTitle:has(#openYard,#openDecor) button{flex:auto;justify-content:center;gap:3px;padding-inline:3px;white-space:nowrap;font-size:12px}
 #fishBook .shelfTitle:has(#openYard,#openDecor) svg{width:17px}
}
@media(max-width:420px){
 #studio article,#studio>nav{padding-inline:5px}
  #studio article div button[data-job=meadow]{white-space:nowrap}
 #fishBook nav{padding-inline:5px;gap:2px}
 #fishBook .shelfTitle button{padding-inline:7px}
 }
@media(max-height:460px){
  #fishBook nav{padding-top:7px}
 #fishBook nav button{padding-block:6px}
}
`
 style.textContent+=inventoryPaper+toolMenuStyle;fetchSheet('bag');fetchSheet('tools')
 document.head.append(style)
}
