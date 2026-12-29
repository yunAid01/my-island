export const sheet=`
#openRoomDecor{position:absolute;top:max(4vh,env(safe-area-inset-top));right:4vw;color:#195e51;display:flex;align-items:center;gap:8px}
#openRoomDecor svg{width:22px}
#game.decorating :is(#openRoomDecor,#pad,footer,#leftHUD,.fieldActions){visibility:hidden}
#roomDecor{position:fixed;inset:auto 0 max(8px,env(safe-area-inset-bottom));width:min(600px,97vw);max-width:none;max-height:52dvh;overflow:hidden;margin:0 auto;padding:0;border:0;background:#fffaea;color:#5f4636;border-radius:30px;box-shadow:0 5px 0 #d8c096,0 16px 40px #2b1b1b4d;letter-spacing:-.03em}
#roomDecor[open]{display:flex;flex-direction:column}
#roomDecor::backdrop{background:transparent;backdrop-filter:none}
#roomDecor section{display:flex;align-items:center;gap:7px}
#roomDecor .headline{padding:13px 16px 8px}
#roomDecor .headline>div{flex:1;min-width:0}
#roomDecor h2{font-size:18px;margin:0;color:#5f4636}
#roomDecor p{margin:3px 0 0;font-size:12px;color:#8a7359;line-height:1.45}
#roomDecor button{border:0;box-shadow:none;border-radius:13px;padding:8px 10px;font-size:14px;font-weight:800;min-height:40px;background:#f3ead0;color:#5f4636;transition:transform .16s cubic-bezier(.34,1.56,.64,1)}
#roomDecor button:active{transform:translateY(2px) scale(.97)}
#roomDecor button:focus-visible{outline:3px solid #f0a23a;outline-offset:1px}
/* Category bar: a strip of cut felt with a scalloped hem. */
#roomDecor nav{position:relative;flex:none;display:flex;gap:2px;padding:7px 12px 4px;margin:0 0 11px;background:#3d9f94}
#roomDecor nav:after{content:"";position:absolute;left:0;right:0;top:100%;height:11px;background:radial-gradient(circle at 11px 0,#3d9f94 10.5px,transparent 11px) 0 0/22px 11px repeat-x}
#roomDecor nav button{flex:1;min-width:0;display:grid;justify-items:center;gap:1px;padding:5px 1px 4px;background:none;color:#eafaf3;font-size:12px;white-space:nowrap}
#roomDecor nav svg{width:27px;height:27px}
#roomDecor nav button[aria-pressed=true]{background:#fffaea;color:#2f7f76;transform:translateY(-3px);box-shadow:0 3px 0 #2a6f67}
#roomDecor .page{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:6px 16px 8px}
#roomDecor .samples{display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:8px;padding:6px 0}
#roomDecor .samples button{padding:7px 4px 8px;font-size:13px;background:#fffdf4;border-radius:14px;box-shadow:0 2px 0 #eadbb6}
#roomDecor .samples button[aria-pressed=true]{background:#ffd66b;box-shadow:0 3px 0 #dda93a}
#roomDecor i{display:block;margin:0 auto 6px;width:88%;height:38px;border-radius:11px;box-shadow:inset 0 -5px 0 #583a2b1c}
#roomDecor #saveRoomDecor{flex:2;background:#1f7d69;color:#fffbe8;box-shadow:0 3px 0 #155a4b}
#roomDecor #cancelRoomDecor{flex:1}
#roomDecor #resetRoomDecor{font-size:13px;white-space:nowrap}
#roomDecor :is(.arrange,.samples,select,button)[hidden]{display:none}
#roomDecor select{font:inherit;font-size:13px;font-weight:700;background:#f3ead0;color:#5f4636;border:0;border-radius:12px;padding:9px 8px;min-height:40px}
#roomDecor .arrange{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 10px}
/* Room tabs down the side, one stitched label each. */
#roomDecor .themes{display:grid;gap:5px;align-content:start}
#roomDecor .themes button{padding:7px 9px;min-height:34px;font-size:12px;border-radius:12px 5px 5px 12px;background:#f3ead0;color:#8a7359}
#roomDecor .themes button[aria-pressed=true]{background:#f0a23a;color:#fffbe8}
#roomDecor .pieceShelf{min-height:112px}
#roomDecor .pieceShelf h3{font-size:12px;margin:4px 2px;color:#2f7f76}
#roomDecor .pieceGroup{display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:7px}
#roomDecor .pieceGroup p{grid-column:1/-1;margin:2px 2px 6px}
#roomDecor .pieceShelf button{position:relative;aspect-ratio:1;min-height:0;padding:5px;font-size:0;background:#fffdf4;border-radius:14px;box-shadow:0 2px 0 #eadbb6}
#roomDecor .pieceShelf svg{display:block;width:100%;height:100%}
#roomDecor .pieceShelf em{position:absolute;right:3px;bottom:3px;min-width:20px;padding:2px 5px;border-radius:9px;background:#5f4636;color:#fffaea;font-size:11px;font-weight:800;line-height:1.3;font-style:normal;text-align:center}
#roomDecor .pieceShelf button[aria-pressed=true]{background:#ffd66b;box-shadow:0 3px 0 #dda93a}
#pieceName{position:fixed;z-index:5;margin:0;pointer-events:none;transform:translate(-50%,-100%);padding:7px 14px 8px;border-radius:15px;background:#3d9f94;color:#fffdf4;font-size:14px;font-weight:800;white-space:nowrap;box-shadow:0 3px 0 #2a6f67;animation:pieceName .2s cubic-bezier(.34,1.56,.64,1)}
#pieceName:after{content:"";position:absolute;left:calc(50% - 8px);top:99%;border:8px solid transparent;border-top-color:#2a6f67;border-bottom:0}
#pieceName[hidden]{display:none}
@keyframes pieceName{from{scale:.7;opacity:0}}
#roomDecor .moves{grid-column:1/-1;position:sticky;bottom:-8px;z-index:1;display:flex;flex-wrap:wrap;gap:5px;margin:9px 0 0;padding:6px 0 8px;background:#fffaea}
#roomDecor .moves :is(output,.heading){flex:1 0 100%}
#roomDecor .heading{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:800}
#roomDecor .heading[hidden]{display:none}
#roomDecor .heading input{flex:1;min-width:0;height:32px;margin:0;accent-color:#f0a23a}
#roomDecor .moves button{flex:1;font-size:15px}
#roomDecor .moves button:disabled{opacity:.45}
#roomDecor .moves button:last-child{color:#b04a3c}
#roomDecor .arrange>select{grid-column:1/-1;margin-top:7px}
#roomDecor output{display:block;font-size:13px;font-weight:700;margin:0 2px;color:#2f7f76}
#roomDecor .confirm{flex:none;padding:8px 16px 13px;background:#fffaea}
@media(min-aspect-ratio:6/5) and (min-width:560px){
 #roomDecor{inset:0 max(12px,env(safe-area-inset-right)) 0 auto;margin:auto 0;width:min(410px,44vw);max-height:93dvh}
}
@media(max-height:700px),(max-width:410px){
 #roomDecor .headline{padding:9px 11px 6px}
 #roomDecor h2{font-size:16px}
 #roomDecor .headline p{display:none}
 #roomDecor .page{padding:4px 11px 6px}#roomDecor .themes{gap:3px}#roomDecor .themes button{min-height:31px;padding:5px 7px}
 #roomDecor .moves button{padding-inline:4px;font-size:14px}
 #roomDecor .confirm{padding:6px 11px 9px}
 #roomDecor nav{padding-inline:6px}#roomDecor nav svg{width:23px;height:23px}#roomDecor nav button{font-size:11px;min-height:0}
 #roomDecor .samples{grid-template-columns:repeat(auto-fit,minmax(62px,1fr));gap:6px}#roomDecor i{height:28px}
}
@media(prefers-reduced-motion:reduce){#pieceName{animation:none}#roomDecor button{transition:none}}`
