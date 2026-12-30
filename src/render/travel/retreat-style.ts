const css=`
body:has(#retreat[open]) #game>:not(canvas){visibility:hidden}
#retreat::backdrop{background:none}
#retreat{position:fixed;inset:0;margin:0;border:none;background:transparent;color:#fff9e8;max-width:none;max-height:none;width:100%;height:100%;overflow:hidden;user-select:none;touch-action:manipulation;--x:max(10px,3vw,env(safe-area-inset-left),env(safe-area-inset-right));--ink:#1f3840;--paper:#fff9e7}
#retreat[open]{display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:max(2.8vh,env(safe-area-inset-top)) var(--x) max(3.8vh,env(safe-area-inset-bottom))}
#retreat .top,#retreat .commands,#retreat .meters{display:flex;gap:10px;align-items:center}
#retreat .top{width:100%;justify-content:space-between}
#retreat .meters,#retreat .hint{background:#19313feb;box-shadow:0 4px 15px #18272926}
#retreat button{color:var(--ink);font-size:16px;font-weight:800;box-shadow:0 4px #82674766,0 6px 16px #19171627;min-height:44px;background:var(--paper);white-space:nowrap;flex:none}
#retreat button:active{translate:0 2px;box-shadow:0 2px #59392544}
#retreat button:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
#retreat .bottom{display:grid;justify-items:center;gap:12px;max-width:100%}
#retreat .hint{border-radius:18px;padding:7px 18px;font-size:14px;text-align:center;word-break:keep-all}
#retreat .hint:empty{display:none}
#retreat .commands{max-width:100%}
#retreat .commands button{padding:11px 18px;border-radius:13px;display:flex;align-items:center;justify-content:center;gap:9px;text-align:left;min-width:145px}
#retreat .commands span{display:block;font-size:12px;font-weight:650;margin-top:2px}
#retreat .commands svg{width:27px;height:27px;flex:none}
#retreat .commands .dodge{background:#106a59;color:white}
#retreat .commands .attack{background:#934231;color:#fff7de}
#retreat .attack span{color:#ffe2ad}
#retreat .commands button:disabled{color:#47584f;background:#e4e5d6;cursor:default;box-shadow:0 2px #614e3554}
#retreat .meters{padding:11px 16px;flex:1;max-width:660px;border-radius:19px}
#retreat .meter{flex:1;min-width:0}
#retreat .meter span{display:block;font-size:13px;white-space:nowrap}
#retreat .meter:last-child{text-align:right}
#retreat progress{width:100%;height:9px;display:block;appearance:none;background:#101f27;border:none;border-radius:9px;overflow:hidden;margin-top:5px;accent-color:#66dfad}
#retreat progress::-webkit-progress-bar{background:#101f27}
#retreat progress::-webkit-progress-value{background:#66dfad}
#retreat .meter:last-child progress::-webkit-progress-value{background:#ff856a}
#retreat .wave{color:var(--accent);font-size:15px;white-space:nowrap}
@media(max-width:800px),(max-height:480px){
 #retreat .commands,#retreat .top,#retreat .meters{gap:7px}
 #retreat .commands button{min-width:0;padding:9px 12px;gap:6px;border-radius:13px}
 #retreat button{font-size:14px;padding:9px 13px}
 #retreat .commands span{font-size:11px}
 #retreat .commands svg{width:22px;height:22px}
 #retreat .hint,#retreat .meter span{font-size:12px}
 #retreat .hint{padding:6px 12px}
 #retreat .bottom{gap:7px}
 #retreat .meters{padding:9px 12px}
}
@media(max-width:610px) and (orientation:portrait){
 #retreat .bottom{width:min(100%,380px)}
 #retreat .commands{display:grid;grid-template-columns:1fr 1fr;width:100%}
 #retreat .commands button{min-height:56px}
 #retreat .wave{font-size:12px}
 #retreat .meter span{font-size:11px}
 #retreat .meters{padding:10px 8px;gap:5px}
}
@media(max-height:480px){
 #retreat[open]{padding-top:max(7px,env(safe-area-inset-top));padding-bottom:max(10px,env(safe-area-inset-bottom))}
 #retreat .commands button{min-width:102px;padding:6px 10px}
 #retreat .hint{padding:4px 12px}
}
@media(max-width:680px) and (orientation:landscape),(max-width:355px){
 #retreat .commands svg{display:none}
 #retreat .commands button{text-align:center;padding:6px 9px;min-height:46px}
 #retreat .meter span{font-size:10px}
 #retreat .meters{gap:4px}
 #retreat button{padding:8px}
}
#retreat .stick,#retreat .radar{position:absolute;display:grid;place-items:center;border-radius:50%;aspect-ratio:1;background:#16333f99;border:2px solid #fff9e7b0;box-shadow:0 3px 9px #18344138}
#retreat .radar{width:clamp(58px,10vmin,93px);top:calc(max(2.8vh,env(safe-area-inset-top)) + 70px);right:var(--x);background:radial-gradient(circle,#23435580 41%,#fff9e780 42%,#183441bb 46%);pointer-events:none}
#retreat .radar i{position:absolute;width:10px;height:10px;border-radius:50%;background:#ff6038;border:1.5px solid white;translate:-50% -50%}
#retreat .radar i:last-child{background:#46f5b5}
#retreat .stick{width:clamp(86px,23vmin,120px);bottom:max(3.8vh,env(safe-area-inset-bottom));left:var(--x);touch-action:none;cursor:grab}
#retreat .stick b{display:grid;place-items:center;width:50%;aspect-ratio:1;border-radius:50%;background:var(--paper);box-shadow:0 3px #172d3960;color:#204453;font-size:11px}
#retreat .stick[hidden],#retreat .radar[hidden]{display:none}
#retreat .bottom{width:100%;pointer-events:none}
#retreat .commands{justify-self:end;pointer-events:auto}
#retreat .commands button{touch-action:none}
@media(max-width:610px){
 #retreat .commands{width:calc(100% - clamp(96px,26vmin,135px));max-width:277px}
 #retreat .commands button{flex:1;gap:3px;padding:6px 5px}
 #retreat .commands span{font-size:10px}
 #retreat .commands svg{display:none}
 #retreat .hint{margin-bottom:clamp(26px,9vmin,48px)}
}
@media(max-height:480px){
 #retreat .hint{margin:0}
 #retreat .radar{top:66px}
 #retreat .stick{bottom:max(10px,env(safe-area-inset-bottom))}
}
`

export {css}
