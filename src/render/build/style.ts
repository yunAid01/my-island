export const css=`
body:has(#isleBuild[open]) #game>:not(canvas){visibility:hidden}
#isleBuild{position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:transparent;color:#1b5146;overflow:hidden;user-select:none;-webkit-user-select:none;letter-spacing:-.03em;--paper:#fff9e8;--teal:#116d60}
#isleBuild::backdrop{background:transparent}
#isleBuild .bStage{position:absolute;inset:0;touch-action:none;cursor:grab}
#isleBuild .bStage.brush{cursor:crosshair}
#isleBuild button{border-radius:13px;font-size:14px;letter-spacing:inherit;line-height:1.15;color:inherit;min-width:0;min-height:44px;white-space:nowrap;background:#e4efdb;padding:0 11px;box-shadow:0 2px 0 #59381833}
#isleBuild button:disabled{opacity:.45;cursor:default}
#isleBuild button:focus-visible{outline:3px solid #e88423;outline-offset:-3px}
#isleBuild button:is([aria-pressed=true],.main){background:var(--teal);color:#fffde9}
#isleBuild :is(.bTop,.bDock,.bHand){position:absolute;left:50%;transform:translateX(-50%);width:min(96%,940px)}
#isleBuild .bTop{top:max(10px,env(safe-area-inset-top));display:flex;gap:8px;align-items:center;pointer-events:none}
#isleBuild .bTop>*{pointer-events:auto}
#isleBuild .bTitle{background:var(--paper);border-radius:16px;padding:9px 16px;box-shadow:0 4px #66462530;white-space:nowrap;font-size:16px}
#isleBuild .bTitle small{margin-left:9px;color:#865421;font-size:13px}
#isleBuild .bTools{display:flex;gap:6px;margin-left:auto}
#isleBuild .bTools button{padding:0 12px;background:var(--paper);box-shadow:0 3px #66462530}
#isleBuild .bTools button.main{background:var(--teal)}
#isleBuild .bTools button[aria-pressed=true]{background:#ffdf95;color:#75452d}
#isleBuild output{position:absolute;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top)) + 54px);max-width:92%;background:var(--paper);border-radius:14px;padding:7px 15px;font-size:14px;text-align:center;word-break:keep-all;box-shadow:0 3px #66462530;pointer-events:none}
#isleBuild output.warn{color:#9d3525;background:#ffead7}
#isleBuild .bDock{bottom:max(12px,env(safe-area-inset-bottom));background:var(--paper);border:3px solid #fffdf4;border-radius:20px;padding:9px;box-shadow:0 4px #66462530,0 9px 23px #24473130}
#isleBuild nav{display:flex;gap:6px;margin-bottom:7px;overflow-x:auto;scrollbar-width:none}
#isleBuild nav button{flex:none}
#isleBuild .bStrip{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;touch-action:pan-x;overscroll-behavior-x:contain;padding-bottom:3px}
#isleBuild .bStrip::-webkit-scrollbar,#isleBuild nav::-webkit-scrollbar{display:none}
#isleBuild .bStrip button{display:grid;justify-items:center;align-content:center;gap:1px;flex:0 0 88px;min-height:78px;padding:4px 2px;background:#f3ead4;font-size:12.5px}
#isleBuild .bStrip svg{width:48px;height:48px}
#isleBuild .bStrip small{color:#815022;font-size:11px}
#isleBuild .bStrip button[aria-pressed=true]{background:#ffdfa0;color:inherit;box-shadow:inset 0 0 0 2px #c77927}
#isleBuild .bStrip p{margin:0;padding:26px 14px;font-size:14px;color:#7a5a37}
#isleBuild .bHand{display:flex;gap:7px;align-items:center;justify-content:center;flex-wrap:wrap;width:max-content;max-width:96%;background:var(--paper);border-radius:18px;padding:7px 10px;box-shadow:0 4px #66462530}
#isleBuild [data-act=reset]{background:var(--paper);box-shadow:0 3px #66462530;color:#a5432f}
#isleBuild .bAsk{position:absolute;z-index:1;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88%,340px);box-sizing:border-box;display:flex;flex-wrap:wrap;gap:8px;background:var(--paper);border:3px solid #fffdf4;border-radius:20px;padding:16px;box-shadow:0 4px #66462530,0 9px 23px #24473130}
#isleBuild .bAsk[hidden]{display:none}
#isleBuild .bAsk p{flex:1 0 100%;margin:0 0 6px;font-size:16px;line-height:1.45;text-align:center;word-break:keep-all;white-space:pre-line}
#isleBuild .bAsk button{flex:1}
#isleBuild .bAsk .main{background:#b9503a}
#isleBuild .bHand[hidden]{display:none}
#isleBuild .bHand strong{font-size:14px;padding:0 4px;white-space:nowrap}
#isleBuild .bHand input{width:120px;height:44px;accent-color:#c77927;margin:0}
#isleBuild .bInk{display:flex;gap:3px}
#isleBuild .bInk button{width:30px;min-height:44px;padding:0;background:none;box-shadow:none;display:grid;place-items:center}
#isleBuild .bInk i{width:23px;height:23px;border-radius:50%;border:2px solid #b99c77}
#isleBuild .bInk button[aria-pressed=true]{background:none}
#isleBuild .bInk button[aria-pressed=true] i{border:3px solid #116d60}
@media(max-width:735px){
 #isleBuild .bTop{flex-wrap:wrap;gap:6px}
 #isleBuild .bTools{margin-left:0;gap:5px;width:100%}
 #isleBuild .bTools button{flex:1;padding:0 4px;font-size:13px}
 #isleBuild output{top:calc(max(10px,env(safe-area-inset-top)) + 100px);font-size:13px}
 #isleBuild .bTitle{font-size:14px;padding:7px 13px}
 #isleBuild .bStrip button{flex-basis:78px;min-height:70px}
 #isleBuild .bStrip svg{width:40px;height:40px}
 #isleBuild .bHand{gap:4px;padding:6px 7px}
 #isleBuild .bHand button{font-size:13px;padding:0 9px}
 #isleBuild .bHand strong{display:none}
 #isleBuild .bInk{order:2}
 #isleBuild .bHand input{width:92px}
 #isleBuild .bInk button{width:27px}
 #isleBuild nav button{padding:0 12px;font-size:13px}
}
@media(max-height:500px){
 #isleBuild .bStrip button{min-height:52px;flex-basis:72px;font-size:11px}
 #isleBuild .bStrip svg{width:28px;height:28px}
 #isleBuild nav{margin-bottom:4px}
 #isleBuild .bDock{padding:6px}
 #isleBuild button{min-height:36px}
}
`
