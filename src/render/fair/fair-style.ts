export const fairStyle=`
#fairTable{--ink:#4c2c42;--jam:#b53454;--plum:#633c87;--paper:#fff7df;--tea:#14786d;--pad:clamp(11px,3vw,24px);--side:min(500px,85vw,max(220px,calc(100dvh - 276px)));padding:0;width:min(562px,96vw);max-width:96vw;max-height:95dvh;margin:auto;color:var(--ink);border:3px solid #fffaed;border-radius:29px;box-shadow:0 6px #ce855b,0 9px #572c46,0 19px 52px #341b5280;background:radial-gradient(#fbe4b677 1px,transparent 1.6px) 0 0/13px 13px,var(--paper);font:650 15px/1.4 var(--island-font);text-align:center;letter-spacing:-.035em;word-break:keep-all;user-select:none;overscroll-behavior:contain;scrollbar-width:thin}
#fairTable::backdrop{background:#4a2f1f7a}
#fairTable[open]{animation:faArrive .26s ease-out}
#fairTable *{box-sizing:border-box}
#fairTable svg{display:block}#fairTable button{font:inherit;letter-spacing:inherit;font-weight:800;border:0;cursor:pointer;touch-action:manipulation;padding:9px 14px;background:#f6dfb4;color:inherit;box-shadow:0 3px #d1a074;min-height:41px;position:relative;line-height:1.27;border-radius:13px}
#fairTable button:disabled{cursor:default}
#fairTable button:focus-visible{outline:3px solid #00718b;outline-offset:2px;z-index:3}
#fairTable button:enabled:active{translate:0 2px}
#fairTable button.fa-primary{background:var(--tea);box-shadow:0 4px #12534c;color:white}
#fairTable button.fa-online{background:var(--plum);box-shadow:0 4px #462953;color:white}
#fairTable :is(.fa-primary,.fa-online):disabled{background:#877b80;box-shadow:0 3px #5b4d55}
#fairTable .fa-head{display:flex;align-items:center;gap:8px;padding:19px var(--pad) 9px;position:relative}
#fairTable .fa-head:before{content:"";position:absolute;inset:0 0 auto;height:11px;background:repeating-linear-gradient(90deg,#f06773 0 22px,#fff1c9 22px 44px);border-bottom:2px solid #f3c292}
#fairTable h2{font-size:clamp(19px,5vw,25px);line-height:1.24;margin:0;margin-right:auto;text-align:left;letter-spacing:-.055em;font-weight:900}
#fairTable h2 small{display:block;color:#a34054;font-size:11px;letter-spacing:.05em;margin-bottom:3px}
#fairTable .fa-head button{font-size:13px;padding:5px 11px;min-height:37px}
#fairTable [data-close]{font-size:22px;width:39px;padding:0}
#fairTable [data-viewpoint]{background:#fffbec;border:2px solid #e3c295;box-shadow:0 2px #e4c492;display:inline-flex;align-items:center;gap:4px}
#fairTable [data-viewpoint][aria-pressed=true]{background:var(--plum);color:#fff6e4;border-color:#553575;box-shadow:0 2px #372844}
#fairTable [data-viewpoint] svg{width:18px}
#fairTable .fa-lobby,#fairTable .fa-wait{padding:7px var(--pad) 23px}
#fairTable .fa-cards{display:flex;align-items:center;gap:16px;width:100%;padding:12px 18px!important;text-align:left;background:#fffdf3!important;border-radius:19px!important;box-shadow:0 4px #5fae4b,inset 0 0 0 3px #a9dd93!important}#fairTable .fa-cards svg{width:104px;flex:none}#fairTable .fa-strategy{margin-top:12px;box-shadow:0 4px #9a7fc4,inset 0 0 0 3px #cdb9ec!important}#fairTable .fa-cards strong{display:block;font-size:22px}#fairTable .fa-cards span{font-size:13.5px;line-height:1.5}
#fairTable .fa-games{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(5px,2vw,12px)}
#fairTable .fa-games button{min-width:0;border:2px solid #dab482;padding:7px 0 11px;border-radius:13px;background:#ffe4ba;box-shadow:0 4px #d9a973;font-size:clamp(12px,3.6vw,16px);transition:transform .15s}
#fairTable .fa-games button:nth-child(2){background:#d9f0df;border-color:#98c9af;box-shadow:0 4px #8ebaa4}
#fairTable .fa-games button:last-child{background:#e9deff;border-color:#baa7df;box-shadow:0 4px #b0a1d0}
#fairTable .fa-games button[aria-pressed=true]{border-color:var(--jam);box-shadow:0 4px var(--jam),inset 0 0 0 3px #fffdf3;transform:translateY(-3px)}
#fairTable .fa-games button[aria-pressed=true]:after{content:"✓";position:absolute;right:-5px;top:-5px;background:var(--jam);color:white;font-size:15px;width:23px;line-height:23px;border-radius:50%}
#fairTable .fa-games span{position:relative;display:block;width:90%;aspect-ratio:1.22;margin:auto}
#fairTable .fa-games svg{position:absolute;width:100%;height:100%;filter:drop-shadow(0 3px 0 #65344820)}
#fairTable .fa-games .fa-pair svg{width:58%;height:72%;top:9%;left:1%;transform:rotate(-14deg);border:2px solid var(--ink);border-radius:14%;background:#e6fff5}
#fairTable .fa-games .fa-pair svg+svg{left:41%;top:21%;background:#fff6cd;transform:rotate(12deg)}
#fairTable .fa-games .fa-rally svg:first-child{width:86%;left:-3%;top:8%;transform:rotate(-9deg);z-index:1}
#fairTable .fa-games .fa-rally svg+svg{width:48%;right:0;top:-20%;transform:rotate(16deg)}
#fairTable .fa-detail{display:grid;place-content:center;margin:9px 0;min-height:59px;padding:8px 6%;font-size:14px;color:#6e4850;line-height:1.6}
#fairTable .fa-cut{display:flex;align-items:center;gap:10px;margin:11px 0;color:#81565f;font-size:13px}
#fairTable .fa-cut:before,#fairTable .fa-cut:after{content:"";flex:1;height:1px;border-top:2px dashed #e3bd92}
#fairTable .fa-count{display:flex;gap:7px;margin-bottom:12px}
#fairTable .fa-count button{flex:1;white-space:nowrap;padding:5px 2px;font-size:14px}
#fairTable .fa-count button[aria-pressed=true]{background:#ffd164;color:#482a39;box-shadow:inset 0 0 0 2px #8a4d20,0 3px #8a4d20}
#fairTable .fa-count button:first-child{flex:1.4}
#fairTable :is(.fa-lobby,.fa-wait) :is(.fa-primary,.fa-online){width:100%;border-radius:13px;min-height:45px}
#fairTable .fa-offers button{background:#f5dfef;box-shadow:0 3px #b688b7;width:100%;margin-top:10px;font-size:14px}
#fairTable .fa-offers strong{color:#652870}
#fairTable .fa-wait>svg{margin:6px auto 0;width:104px;animation:faBop 1.7s ease-in-out infinite}
#fairTable .fa-wait p{font-size:14px;margin:18px auto;max-width:330px;line-height:1.65}
#fairTable .fa-notice{padding:6px var(--pad) 13px;color:var(--jam);font-size:13px}
#fairTable .fa-notice:empty{display:none}
#fairTable .fa-score{display:flex;justify-content:center;gap:7px;align-items:stretch;padding:0 var(--pad)}
#fairTable .fa-seat{flex:1;max-width:147px;display:flex;justify-content:center;align-items:center;gap:4px;padding:5px 3px;border-radius:16px;background:#fffbeee3;border:2px solid #eed7ba;font-size:13px;font-weight:800}
#fairTable .fa-seat svg{flex:none;width:33px;filter:drop-shadow(0 2px 0 #ad7e7528)}
#fairTable .fa-seat small{display:block;font-size:12px;color:#755661}
#fairTable .fa-seat.fa-active{background:var(--seat);border-color:var(--ink);box-shadow:0 3px var(--ink);transform:translateY(-2px)}
#fairTable .fa-seat.fa-active small{color:var(--ink)}
#fairTable .fa-play{display:grid;justify-items:center;gap:10px;padding:3px 0 14px}
#fairTable .fa-play>.fa-score{width:100%}
#fairTable .fa-viewport{position:relative;width:var(--side);aspect-ratio:1;perspective:calc(var(--side) * 1.55);isolation:isolate}
#fairTable .fa-board{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .42s cubic-bezier(.19,.82,.33,1);border:clamp(6px,1vw,9px) solid #cf8855;border-radius:7%;background:radial-gradient(#ffffff10 1px,transparent 1.25px) 0 0/6px 6px,radial-gradient(ellipse at 48% 38%,#287f72,#155e5a);box-shadow:inset 0 0 0 2px #164a47,inset 0 0 17px #132f3c78,0 0 0 2px #7b4739,0 5px #85402f,0 7px 9px #76332d46;outline:2px solid #f4bd75;outline-offset:-5px}
#fairTable .fa-grid{position:absolute;inset:3%;display:grid;transform-style:preserve-3d}
#fairTable .fa-grid button{min-height:0;min-width:0;padding:0;box-shadow:none;border-radius:14%;background:transparent}
#fairTable .fa-grid button:focus-visible{outline-color:#fff3a3}
#fairTable .fa-deck{grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr);gap:2.7%}
#fairTable .fa-flip{display:block;position:absolute;inset:0;transform-style:preserve-3d;transition:transform .34s cubic-bezier(.24,.64,.37,1.11);border-radius:inherit;box-shadow:0 3px #dfaf86,0 5px 0 #19413eb5;background:#fff7df}
#fairTable .fa-flip>span{position:absolute;inset:0;backface-visibility:hidden;display:grid;place-items:center;border-radius:inherit;transform:translateZ(1px)}
#fairTable .fa-flip svg{width:91%;height:91%}
#fairTable .fa-flip>span:first-child{border:3px solid #ffefbd;background:repeating-linear-gradient(45deg,#fffffa0a 0 4px,transparent 4px 9px),linear-gradient(135deg,#8758a3,#4b3074);box-shadow:inset 0 0 0 2px #462953}
#fairTable .fa-flip>span+span{transform:rotateY(180deg) translateZ(1px);background:#fff9e6;box-shadow:inset 0 0 0 2px #f9cd76}
#fairTable [data-open=true] .fa-flip{transform:rotateY(180deg)}
#fairTable [data-open=true] .fa-flip>span+span{animation:faPop .46s}
#fairTable [data-paired=true] .fa-flip>span+span{background:#ffe995;box-shadow:inset 0 0 0 3px #e6a543}
#fairTable [data-paired=true] .fa-flip>span+span:after{content:"✓";position:absolute;bottom:-4px;right:-3px;background:#157567;border:2px solid #fff6d1;color:white;width:20px;line-height:20px;font-weight:900;border-radius:50%}
#fairTable .fa-board.fa-race{background:radial-gradient(#f5ffff40 1px,transparent 1.4px) 0 0/9px 9px,linear-gradient(145deg,#63c7ac,#4ca89e)}
#fairTable .fa-track{position:absolute;inset:2%;transform-style:preserve-3d}
#fairTable .fa-road{position:absolute;inset:0;width:100%;height:100%}
#fairTable .fa-stop{width:16%;height:16%;border-radius:29%;position:absolute;translate:-50% -50%;background:#fff1c6;border:2px solid #995f45;box-shadow:0 3px #a15c42;display:grid;place-items:center;align-content:center;font-size:clamp(12px,calc(var(--side)*.043),20px);line-height:1.05;color:#78513d;font-weight:850}
#fairTable .fa-stop.fa-fast{background:#ffdc68}
#fairTable .fa-stop.fa-slow{background:#dbcbff}
#fairTable .fa-stop.fa-goal{background:#ff8799;color:#55263a}
#fairTable .fa-stop small{font-size:.74em}
#fairTable .fa-stop span{font-size:.87em}
#fairTable .fa-piece{position:absolute;width:12%;aspect-ratio:1;transform:translate(-50%,-50%) translateZ(9px);border-radius:50%;background:var(--seat);border:2px solid var(--ink);box-shadow:0 3px var(--ink),0 6px 3px #4c2f5844;z-index:2;pointer-events:none}
#fairTable .fa-piece svg{width:100%;height:100%;transform:translateY(-11%) scale(1.19)}
#fairTable .fa-four{grid-template-columns:repeat(7,1fr);gap:1.4%;align-items:stretch;inset:4% 2%}
#fairTable .fa-four button{display:grid;grid-template-rows:repeat(7,minmax(0,1fr));gap:1%;align-items:center;justify-items:center;transform-style:preserve-3d}
#fairTable .fa-four span{display:block;width:94%;aspect-ratio:1;box-shadow:inset 0 4px #20283377,0 2px #a3d6c15c;background:#114448;border-radius:50%}
#fairTable .fa-four span[style]{box-shadow:inset 0 -3px #51283c41,0 3px #27353b;background:var(--seat);border:2px solid #492d42;transform:translateZ(2px)}
#fairTable .fa-four span svg{width:100%;height:100%}
#fairTable .fa-four button>svg{width:69%;border-radius:50%;background:var(--seat);opacity:.28}
#fairTable .fa-four button:enabled>svg{opacity:1}
#fairTable .fa-four .fa-line{outline:3px solid white;animation:faBop .9s infinite}
#fairTable .fa-foot{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:2px var(--pad) 0}
#fairTable .fa-foot button{white-space:nowrap;flex-shrink:0}
#fairTable .fa-foot output{font-size:14px;line-height:1.45;display:block}
#fairTable .fa-foot output strong{display:block;font-size:16px}
#fairTable .fa-foot [data-roll]{display:flex;align-items:center;gap:7px;padding:6px 15px 6px 7px}
#fairTable .fa-foot [data-roll] svg{width:40px}
#fairTable .fa-draw{position:absolute;pointer-events:none;inset:32%;z-index:6;filter:drop-shadow(0 12px 8px #4f26478c)}
#fairTable .fa-hands{position:absolute;display:none;inset:auto -5% 1%;justify-content:space-between;pointer-events:none;z-index:5}
#fairTable .fa-hands svg{width:16%;filter:drop-shadow(0 4px 4px #55223f35)}
#fairTable .fa-hands svg+svg{transform:scaleX(-1)}
#fairTable .fa-first .fa-board{transform:rotateX(36deg) scale(.86)}
#fairTable .fa-first .fa-hands{display:flex;animation:faArrive .32s}
#fairTable .fa-peers{display:none;position:absolute;inset:1% 0 auto;justify-content:center;gap:6%;pointer-events:none}
#fairTable .fa-first .fa-peers{display:flex;animation:faArrive .34s ease-out}
#fairTable .fa-peers span{position:relative;width:19%}
#fairTable .fa-peers span:before{content:"";position:absolute;inset:76% 12% -15%;border:2px solid var(--ink);border-radius:55% 55% 0 0;background:var(--seat)}
#fairTable .fa-peers span svg{width:100%;position:relative;animation:faBop 2.3s ease-in-out infinite}
#fairTable .fa-peers span:nth-child(2) svg{animation-delay:-.8s}
#fairTable .fa-peers span:nth-child(3) svg{animation-delay:-1.6s}
#fairTable .fa-question{position:absolute;inset:0;background:#2a1737af;display:grid;place-items:center;padding:20px;border-radius:inherit;z-index:9}
#fairTable .fa-question div{padding:25px 17px;border-radius:22px;background:var(--paper);box-shadow:0 5px #c6825e;font-size:16px}
#fairTable .fa-question p{margin:0 auto 17px}
#fairTable .fa-question button+button{margin-left:9px;color:white;background:#a52646;box-shadow:0 3px #66203d}
#fairTable .fa-stars{pointer-events:none;position:absolute;inset:0;overflow:hidden;z-index:7}
#fairTable .fa-stars i{position:absolute;top:-4%;width:8px;height:16px;border-radius:2px;animation:faRain 1.84s ease-in both}
@keyframes faArrive{from{opacity:.5;transform:translateY(12px)}}
@keyframes faPop{58%{scale:1.1}}
@keyframes faBop{50%{translate:0 -4px;rotate:-4deg}}
@keyframes faRain{to{top:105%;rotate:510deg}}
@media (hover:hover){
 #fairTable button:enabled:hover{filter:brightness(1.06)}
 #fairTable [data-flip]:enabled:hover .fa-flip{transform:translateY(-4%) rotate(-3deg)}
 #fairTable [data-drop]:enabled:hover{background:#dbffe928}
 #fairTable [data-drop]:enabled:hover>svg{animation:faBop .7s infinite}
}
@media(max-width:465px){
 #fairTable .fa-score{gap:4px}
 #fairTable .fa-seat{font-size:12px;gap:2px;padding:4px 1px;border-radius:13px}
 #fairTable .fa-seat svg{width:24px}
 #fairTable .fa-seat small{font-size:11px}
 #fairTable .fa-detail{padding:7px 1%;font-size:13px}
 #fairTable .fa-foot output{font-size:12px}
 #fairTable .fa-foot output strong{font-size:14px}
 #fairTable .fa-head button{font-size:12px;padding:5px 8px}
 #fairTable .fa-head{gap:5px}
 #fairTable .fa-foot [data-roll]{font-size:13px}
}
@media(max-width:365px){
 #fairTable .fa-score{padding-inline:5px;gap:2px}
 #fairTable .fa-seat{font-size:11px}
 #fairTable .fa-seat svg{width:20px}
 #fairTable [data-viewpoint] svg{display:none}
 #fairTable .fa-count button{font-size:12px}
}
@media(max-height:535px) and (min-width:540px){
 #fairTable.fa-playing{width:min(780px,97vw);--side:min(51vw,calc(94dvh - 83px));--pad:11px}
 #fairTable.fa-playing .fa-head{padding:13px 14px 3px}
 #fairTable.fa-playing .fa-head h2 small{display:none}
 #fairTable .fa-play{grid-template-columns:var(--side) 1fr;grid-template-rows:1fr auto;align-items:center;gap:3px;padding:4px 15px 11px}
 #fairTable .fa-viewport{grid-row:1/3;grid-column:1}
 #fairTable .fa-score{flex-wrap:wrap;justify-content:center}
 #fairTable .fa-seat{flex:1 0 43%;font-size:12px}
 #fairTable .fa-seat svg{width:25px}
 #fairTable .fa-foot{flex-direction:column;font-size:13px}
 #fairTable .fa-foot output{font-size:12px}
}
@media(prefers-reduced-motion:reduce){
 #fairTable,#fairTable *{animation:none!important;transition:none!important}
}
`
