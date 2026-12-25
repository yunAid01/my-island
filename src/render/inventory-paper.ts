/* Original field-notebook treatment; no new art or input handlers. */
export const inventoryPaper=`
#fishBook .itemSlots button[data-count]{
  border:1px solid #cfb384;border-radius:14px;background:linear-gradient(145deg,#fff9e5,#f6e6c6);min-height:92px;padding:7px 3px;box-shadow:0 2px #e1c9a4;overflow:hidden
}
#fishBook .itemSlots button[data-count="0"]{
  background:#f2ebda;border:1.5px dashed #c9b99d;box-shadow:none;color:#786954
}
#fishBook .itemSlots button[data-count="0"] .bagSprite{opacity:.43;filter:grayscale(.6)}
#fishBook .itemSlots button[data-count="0"] b{background:#ede4d3;color:#786954}
#fishBook .itemSlots button:not([data-count="0"]) b{background:#e8f2d6;color:#285e48;border:1px solid #a8c69c}
#fishBook .itemSlots button[aria-pressed=true]{background:#e8f4dc;border:2px solid #2a795f;box-shadow:0 2px #a0c49a}
#fishBook .stockHint{border:1px solid #cab08a;border-left:4px solid #29755f;border-radius:12px;background:#fffdf1;padding:10px 13px;line-height:1.5;overflow-wrap:anywhere}
#fishBook .stockHint .selectedStock{display:block;color:#246350;font-size:15px;margin-bottom:3px}
#fishBook .supplyGroups{display:flex;flex-wrap:wrap;gap:7px;margin-block:8px}
#fishBook .supplyGroups button{min-width:0;min-height:36px}
#fishBook .supplyGroups button[aria-pressed=true]{box-shadow:inset 0 0 0 2px #dcefd3,0 2px #185849}
:is(#fishBook,#toolBelt) .toolSlots button{border:1px solid #b5cba4;border-radius:13px;background:linear-gradient(155deg,#f7f7e5,#e5efd9);box-shadow:0 2px #c5d1aa;overflow-wrap:anywhere}
:is(#fishBook,#toolBelt) .toolSlots button:disabled{background:#f0eadd;border:1px dashed #c0b39b;box-shadow:none}
:is(#fishBook,#toolBelt) .toolSlots button[aria-pressed=true]{background:#e0f3d3;border:2px solid #25785e;box-shadow:0 2px #80aa85}
:is(#fishBook,#toolBelt) .toolSlots button:focus-visible,#fishBook .itemSlots button:focus-visible{outline:3px solid #df743e;outline-offset:2px}
#toolBelt .toolHint{display:block;color:#315e47;background:#fffdf1;border-left:4px solid #29755f;border-radius:10px;padding:9px 10px;font-size:13px;line-height:1.5;margin-top:10px}
#studio .wheel button:focus-visible{outline:3px solid #df743e;outline-offset:3px}
@media(max-width:490px){
 #fishBook .itemSlots button[data-count]{min-height:82px;padding:5px 2px}
 #fishBook .stockHint{padding:8px 9px}
 #fishBook .stockHint .selectedStock{font-size:14px}
 #toolBelt .toolHint{font-size:12px}
}
`
