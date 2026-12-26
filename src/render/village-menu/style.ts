export const css=`
body:has(#villageEditor[open]) #game>:not(canvas){visibility:hidden}
#villageEditor{position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:transparent;color:#1b5146;overflow:hidden;user-select:none;letter-spacing:-.035em;--paper:#fff9e8;--teal:#116d60;--key:42px}
#villageEditor::backdrop{background:linear-gradient(#1739373b,transparent 25% 68%,#1935304a)}
#villageEditor button{border-radius:13px;font-size:14px;letter-spacing:inherit;line-height:1.2;font-weight:800;color:inherit;min-width:0;white-space:nowrap;background:#e4efdb;padding:0 8px;box-shadow:0 2px 0 #59381833}
#villageEditor button:disabled{opacity:.58;cursor:default}
#villageEditor button:focus-visible{outline:3px solid #e88423;outline-offset:-3px}
#villageEditor button:is([data-action=close],[data-action=place],[data-tab][aria-pressed=true]){background:var(--teal);color:#fffde9}
#villageEditor .vTop,#villageEditor .vDock{position:absolute;width:min(96%,940px);left:50%;transform:translateX(-50%)}
#villageEditor .vTop{top:max(12px,env(safe-area-inset-top));display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:9px}
#villageEditor .vTop>*,#villageEditor .vDock{background:var(--paper);border-radius:16px;box-shadow:0 4px #66462530,0 9px 23px #24473130}
#villageEditor .vTitle{display:flex;gap:14px;align-items:center;padding:11px 19px;white-space:nowrap}
#villageEditor .vTitle strong{font-size:18px}
#villageEditor .vBudget{color:#865421;font-size:14px;font-weight:800}
#villageEditor output{justify-self:center;word-break:keep-all;text-align:center;padding:8px 15px;font-size:14px}
#villageEditor output.warn{color:#9d3525;background:#ffead7}
#villageEditor button[data-action=close]{width:44px;height:44px;border-radius:50%;font-size:24px}
#villageEditor .vDock{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(180px,25%);gap:16px;align-items:center;bottom:max(15px,env(safe-area-inset-bottom));border:3px solid #fffdf4;padding:12px}
#villageEditor .vShelf{min-width:0}
#villageEditor nav{display:flex;gap:6px;margin-bottom:6px}
#villageEditor nav button{height:36px;padding:0 14px}
#villageEditor nav button[data-page]{width:36px;font-size:23px;padding:0}
#villageEditor nav button[data-page=prev]{margin-left:auto}
#villageEditor .vStrip{display:flex;gap:6px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;touch-action:pan-x;overscroll-behavior-x:contain;padding-bottom:2px}
#villageEditor .vStrip::-webkit-scrollbar{display:none}
#villageEditor .vStrip button{display:grid;justify-items:center;gap:2px;flex:0 0 90px;scroll-snap-align:start;padding:5px 2px;background:#f3ead4;font-size:13px;line-height:1.15}
#villageEditor .vStrip svg{width:50px;height:50px;filter:drop-shadow(0 2px 0 #975a2921)}
#villageEditor .vStrip small{color:#815022;font-size:11px;letter-spacing:0}
#villageEditor .vStrip button[aria-pressed=true]{background:#ffdfa0;box-shadow:inset 0 0 0 2px #c77927}
#villageEditor .vPad{display:grid;grid-template-columns:repeat(3,var(--key));grid-template-rows:repeat(3,var(--key));grid-template-areas:". up ." "left rotate right" ". down .";gap:3px}
#villageEditor .vPad button{touch-action:none;padding:0;font-size:21px;border-radius:14px}
#villageEditor .vPad button[data-action=rotate]{background:#ffdc8d;color:#75452d;font-size:25px}
#villageEditor .vTools{display:grid;gap:6px;grid-template-columns:1fr 1fr;text-align:center;align-items:center}
#villageEditor .vTools strong,#villageEditor .vTools button[data-action=place]{grid-column:span 2}
#villageEditor .vTools strong{font-size:17px}
#villageEditor .vTools span{display:block;font-size:12px;color:#7a5a37;margin-top:1px}
#villageEditor .vTools button{height:var(--key);padding:0 3px}
@media(hover:hover){#villageEditor button:not(:disabled):hover{filter:brightness(.93)}}
@media(max-width:735px){
 #villageEditor{--key:39px}
 #villageEditor .vTop{grid-template-columns:1fr auto;gap:6px;top:max(7px,env(safe-area-inset-top))}
 #villageEditor .vTitle{justify-self:start;gap:10px;padding:10px 15px}
 #villageEditor .vTitle strong{font-size:16px}
 #villageEditor output{grid-row:2;grid-column:1/-1;font-size:13px;padding:7px 12px}
 #villageEditor .vDock{grid-template-columns:auto 1fr;gap:8px;padding:9px}
 #villageEditor .vShelf{grid-column:1/-1}
 #villageEditor nav button{padding:0 10px;font-size:13px}
 #villageEditor .vTools button{font-size:13px}
 #villageEditor .vStrip button{flex-basis:81px;font-size:12px}
 #villageEditor .vStrip svg{width:35px;height:35px}
}
@media(max-height:540px){
 #villageEditor{--key:33px}
 #villageEditor .vTop{top:max(5px,env(safe-area-inset-top));grid-template-columns:auto 1fr auto}
 #villageEditor .vTitle{padding:7px 12px;gap:6px}
 #villageEditor .vTitle strong{font-size:14px}
 #villageEditor .vBudget,#villageEditor output{font-size:12px}
 #villageEditor output{grid-column:2;grid-row:1;padding:6px 9px}
 #villageEditor button[data-action=close]{width:34px;height:34px}
 #villageEditor .vDock{gap:7px;padding:5px 8px;border-radius:21px;bottom:max(7px,env(safe-area-inset-bottom))}
 #villageEditor nav{gap:4px;margin-bottom:4px}
 #villageEditor nav button{height:32px;padding:0 8px;font-size:12px}
 #villageEditor nav button[data-page]{width:32px}
 #villageEditor .vStrip button{flex-basis:76px;font-size:11px;border-radius:13px}
 #villageEditor .vStrip svg{width:27px;height:27px}
 #villageEditor .vTools{gap:4px}
 #villageEditor .vTools button{font-size:12px}
 #villageEditor .vTools strong{font-size:14px}
 #villageEditor .vTools span{font-size:11px}
}
@media(max-height:540px) and (min-width:540px){
 #villageEditor .vDock{grid-template-columns:minmax(0,1fr) auto minmax(155px,25%)}
 #villageEditor .vShelf{grid-column:auto}
}
`
