export const gemStyle=`
#fairTable:has(.gem-board){width:min(790px,96vw)}
#fairTable .gem-board{padding:3px clamp(8px,2vw,19px) 8px;color:#4a4434;text-align:left;font-size:13px;line-height:1.35}
#fairTable .gem-board h3,#fairTable .gem-board p{margin:0}
#fairTable .gem-board button{letter-spacing:0;min-width:0;transition:transform .15s,box-shadow .15s}
#fairTable .gem-banner{position:static;display:flex;gap:9px;align-items:center;padding:5px 10px;margin-bottom:6px;background:#fff6d8;border:1px solid #d4b784;border-radius:12px;box-shadow:0 2px #d8bb8c}
#fairTable .gem-banner h3{font-size:19px}
#fairTable .gem-banner p{font-size:11px;color:#735a43}
#fairTable .gem-banner>b{margin-left:auto;background:#996844;color:#fff9dd;padding:5px 8px;border-radius:7px;white-space:nowrap}
#fairTable .gem-emblem{width:38px;padding:3px;background:#fffef0;border:2px solid #c49a58;border-radius:50%;box-shadow:0 2px #d0ad79}
#fairTable .gem-seats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#fairTable .gem-seat{padding:7px 8px;border:1px solid #c9b28d;border-radius:9px;background:#fff9ea;box-shadow:0 2px #dcc5a1}
#fairTable .gem-seat[data-current=true]{border:2px solid #28785f;background:#eff9df;box-shadow:0 2px #28785f;padding:6px 7px}
#fairTable .gem-seat-head{display:flex;justify-content:space-between;gap:6px;align-items:center}
#fairTable .gem-seat-head span{font-weight:900;color:#317a60;white-space:nowrap}
#fairTable .gem-progress{height:5px;background:#e3ddc5;border-radius:4px;margin:5px 0 4px;overflow:hidden}
#fairTable .gem-progress span{display:block;height:100%;background:#459c78;border-radius:4px;transition:width .2s}
#fairTable .gem-inventory{display:flex;align-items:center;gap:5px;justify-content:space-between;min-width:0}
#fairTable .gem-inventory small{white-space:nowrap;color:#6e624f;font-size:10px}
#fairTable .gem-inventory>div{display:flex;gap:2px}
#fairTable .gem-chip{display:inline-flex;align-items:center;gap:1px;color:#4a4434;border-radius:5px;padding:1px 3px;background:#fffdf3;border:1px solid #dbc9a6;white-space:nowrap;font-size:11px}
#fairTable .gem-chip b{color:#4a4434;font-size:11px}
#fairTable .gem-chip svg{width:15px;height:15px}
#fairTable .gem-turn{display:flex;align-items:center;gap:8px;padding:9px 2px 7px;color:#225f4d}
#fairTable .gem-turn strong{font-size:14px;white-space:nowrap}
#fairTable .gem-turn small{font-size:11px;color:#675b48}
#fairTable .gem-felt{border:5px solid #b97d4c;border-radius:15px;padding:8px;background:radial-gradient(#fff1bb19 1px,transparent 1.5px) 0 0/6px 6px,radial-gradient(ellipse at 50% 10%,#488f72,#225e4d 86%);box-shadow:inset 0 0 0 2px #143f30,inset 0 5px 15px #143b2e8c,0 3px #80543b;outline:1px solid #e0ad6c;outline-offset:-3px}
#fairTable .gem-section-title,#fairTable .gem-return-title{display:flex;justify-content:space-between;gap:6px;align-items:baseline;margin-bottom:6px}
#fairTable .gem-section-title{color:#fff7db}
#fairTable .gem-section-title h3,#fairTable .gem-return-title h3{font-size:14px}
#fairTable .gem-section-title small,#fairTable .gem-return-title small{font-size:10px}
#fairTable .gem-bank,#fairTable .gem-return-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
#fairTable .gem-bank{margin-bottom:12px}
#fairTable .gem-board .gem-take{background:#fff3c9;border:1px solid #dec085;border-radius:13px;padding:5px 3px 7px;box-shadow:0 3px #a98453,inset 0 0 0 2px #fff7dc;display:grid;grid-template-columns:40% 1fr;grid-template-rows:auto 1fr auto;align-items:center;justify-items:center;text-align:center;font-size:12px}
#fairTable .gem-take svg{grid-row:1/3;width:min(38px,100%);filter:drop-shadow(0 2px 1px #44442744)}
#fairTable .gem-take b{color:var(--jewel-dark);font-size:16px}
#fairTable .gem-take small{grid-column:1/-1;font-size:10px;background:#eee1bb;border-radius:8px;padding:1px 4px;color:#5d553e}
#fairTable .gem-market{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
#fairTable .gem-board .gem-stall{display:flex;flex-direction:column;align-items:center;justify-content:space-between;min-width:0;padding:6px 3px 5px;background:#fff5dc;border:1px solid #d6bb87;border-radius:8px;box-shadow:0 3px #b98f54,inset 0 0 0 2px #fffdf4;min-height:136px;position:relative;text-align:center;color:#514335;gap:2px}
#fairTable .gem-stall-points{align-self:flex-start;font-size:11px;font-weight:900;color:#fff9e1;border-radius:5px;background:#98663c;padding:2px 5px;line-height:1.15}
#fairTable .gem-stall-art{position:relative;overflow:hidden;width:100%;max-width:85px;aspect-ratio:auto;height:34px;background:var(--jewel);border-radius:5px;border:1px solid var(--jewel-dark);display:grid;place-items:center;box-shadow:inset 0 0 0 2px #fff6d488}
#fairTable .gem-stall-art .gem-vignette{position:absolute;left:0;bottom:0;width:78%;height:100%;filter:none}
#fairTable .gem-stall-art svg:last-child{position:absolute;bottom:0;right:0;height:28px;width:28px;filter:drop-shadow(0 2px 1px #42362566)}
#fairTable .gem-stall strong{font-size:12px;white-space:nowrap}
#fairTable .gem-stall-benefit{color:#3d6c50;font-size:10px;white-space:nowrap}
#fairTable .gem-stall-cost{display:flex;justify-content:center;gap:1px;flex-wrap:wrap;min-height:23px;align-items:center;width:100%}
#fairTable .gem-stall-cost .gem-chip{padding:1px 2px;font-size:11px}
#fairTable .gem-stall-cost .gem-chip[data-missing=true]{border-color:#b36b5c;background:#fff0e7;color:#9b483d}
#fairTable .gem-stall-action{display:block;width:100%;border-radius:4px;background:#e9d8b8;color:#795d42;font-size:10px;padding:4px 1px}
#fairTable .gem-stall[data-affordable=true] .gem-stall-action{background:#307f5f;color:#fff8d9}
#fairTable .gem-stall:enabled{outline:2px solid #cce9a4;outline-offset:1px}
#fairTable .gem-stall:disabled,#fairTable .gem-take:disabled{opacity:1;filter:none;cursor:default}
#fairTable .gem-take:disabled small{opacity:.64}
#fairTable .gem-return-title{margin-top:11px;color:#776247}
#fairTable .gem-board .gem-return{display:flex;align-items:center;justify-content:center;gap:4px;background:#f9edce;border:1px solid #d7bc8b;box-shadow:0 2px #ccab79;border-radius:10px;padding:5px 2px;min-height:44px;font-size:11px}
#fairTable .gem-return svg{width:22px;flex:none}
#fairTable .gem-return small{font-size:10px;color:#966043}
#fairTable .gem-return:disabled{opacity:.5}
#fairTable .gem-again{width:100%;margin-top:12px}
#fairTable .gem-board button:enabled:hover{transform:translateY(-2px)}
#fairTable .gem-board button:focus-visible{outline-color:#ffca60}
@media(max-width:520px){
 #fairTable .gem-board{padding-inline:8px;font-size:12px}
 #fairTable .gem-banner p{display:none}
 #fairTable .gem-felt .gem-section-title{margin-bottom:4px}
 #fairTable .gem-felt .gem-bank{margin-bottom:8px}
 #fairTable .gem-emblem{width:32px}
 #fairTable .gem-inventory{display:block}
 #fairTable .gem-inventory>div{justify-content:space-between}
 #fairTable .gem-chip svg{width:14px;height:14px}
 #fairTable .gem-seat{padding:5px 6px}
 #fairTable .gem-seat[data-current=true]{padding:4px 5px}
 #fairTable .gem-felt{padding:7px;border-width:4px}
 #fairTable .gem-bank,#fairTable .gem-return-row{gap:4px}
 #fairTable .gem-market{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
 #fairTable .gem-board .gem-stall{min-height:118px;padding:4px 3px}
 #fairTable .gem-stall-art{max-width:64px;height:29px}
 #fairTable .gem-stall-art svg:last-child{height:24px;width:24px}
 #fairTable .gem-turn{gap:4px;align-items:flex-start}
 #fairTable .gem-turn strong{font-size:12px}
 #fairTable .gem-turn small{font-size:10px}
}
@media(max-width:350px){
 #fairTable .gem-banner p{display:none}
 #fairTable .gem-board .gem-return{gap:2px}
 #fairTable .gem-return svg{width:15px}
 #fairTable .gem-section-title small{font-size:9px}
}
`
