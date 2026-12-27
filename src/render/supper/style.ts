export const supperCss=`
#islandTale .supper-link{background:#f9edc8;color:#784425}
#islandTale .supper .sea-chart{padding:18px 19px 15px;border-radius:18px;background:radial-gradient(ellipse at 95% 0%,#3a7580,transparent 65%),#233e61;color:#ffe0a0;position:relative;isolation:isolate;overflow:hidden;font-size:13px}
#islandTale .supper .sea-chart.king{background:linear-gradient(125deg,#3c2c52,#873c45)}
#islandTale .sea-chart:after,#islandTale .sea-chart:before{content:"";position:absolute;z-index:-1;right:-11px;top:-15px;width:134px;height:134px;border:1px solid #ffe5ac77;border-radius:50%;background:repeating-radial-gradient(circle,transparent 0 19px,#fff1ce44 20px,transparent 21px)}
#islandTale .sea-chart:after{transform:rotate(18deg);background:#ffdf938c;clip-path:polygon(50% 2%,55% 45%,90% 50%,55% 55%,50% 98%,45% 55%,10% 50%,45% 45%)}
#islandTale .supper .sea-chart h3{margin:5px 0 12px;color:#fffce9;max-width:85%;letter-spacing:-.04em}
#islandTale .ticks{display:flex;gap:6px}
#islandTale .ticks i{background:#101c323d;border:1px solid #fff6;width:14px;height:4px;border-radius:2px}
#islandTale .ticks .lit{background:#ffda89}
#islandTale .supper .last-sea{font-size:14px;padding-left:12px;color:#664925;border-left:3px solid #c99952;margin:14px 0}
#islandTale .supper .honour{color:#843a25;display:block;margin:10px 0}
#islandTale .supper .chart-action{display:block;text-align:left;background:#253f60;color:#fff3d7;width:100%;margin:7px 0;padding:12px 14px}
#islandTale .chart-action:before{content:'✦';color:#ffda91;margin-right:10px}
#islandTale .supper .chart-action:hover{background:#285971}
@media(max-width:375px){#islandTale .supper .trail b{font-size:11px}#islandTale .supper .trail button{font-size:12px;padding:3px 6px}}
#islandTale .supper-link{width:100%;margin:7px 0 1px}
#islandTale.supper-open>:not(.heading,.supper),#islandTale.supper-open .totals,#islandTale .tabs[hidden]{display:none}
#islandTale .supper{--ink:#1c645a;--rust:#91432c}
#islandTale .supper h3{margin:8px 0 5px;font-size:20px;line-height:1.35;color:var(--ink)}
#islandTale .supper p{line-height:1.6;font-size:15px;margin:5px 0 10px}
#islandTale .supper small{font-size:13px;font-weight:700;line-height:1.5;color:var(--rust);display:block}
#islandTale .supper button{border:0;border-radius:13px;line-height:1.4;cursor:pointer}
#islandTale .supper .trail{display:flex;align-items:center;gap:6px;margin:10px 0 14px}
#islandTale .supper .trail button{padding:5px 10px;font-size:14px;min-height:44px;color:#175f50;background:var(--brush,radial-gradient(ellipse 54% 15% at 50% 78%,#ffda66 80%,transparent 85%));box-shadow:none}
#islandTale .trail b{margin-left:auto;color:var(--rust);font-size:13px}
#islandTale .dishes{display:flex;gap:5px;justify-content:space-between;padding:14px 5px 8px;border-bottom:1px dashed #dfc29a}
#islandTale .dishes i{position:relative;width:9%;height:16px;background:#e7d8b8;border-radius:3px 3px 16px 16px;box-shadow:inset 0 3px #ceb997}
#islandTale .dishes i:after{content:"";position:absolute;bottom:-3px;left:32%;width:36%;height:4px;border-radius:2px;background:inherit}
#islandTale .dishes .filled{background:#c55b3b;box-shadow:inset 0 3px #eba252}
#islandTale .dishes .filled:nth-child(even){background:#31877a;box-shadow:inset 0 3px #7cc2a2}
#islandTale .supper .route{display:grid;grid-template-columns:1fr 18px 1fr;align-items:center;text-align:center;gap:2px;padding:4px 0;color:#95704d;font-size:14px;border-bottom:2px dotted #e5d8b8}
#islandTale .supper [data-supper]{width:100%;height:100%;background:none;box-shadow:none;padding:8px 3px;display:grid;gap:2px;color:#60452c}
#islandTale .supper [data-supper].done{color:#1c6255}
#islandTale .supper [data-supper].ready,#islandTale .supper [data-supper]:hover{background:#fff0bb;color:#764020}
#islandTale .supper [data-supper] span{font-size:13px;font-weight:600}
#islandTale .supper .bond,#islandTale .supper .letter{border-top:2px dotted #e5d8b8;padding:12px 4px;margin:5px 0}
#islandTale .supper .letter{background:#eaf1dc;border:0;border-radius:20px;padding:14px 17px}
#islandTale .supper .bond b,#islandTale .supper .letter b{color:var(--ink);font-size:15px}
#islandTale .supper section p:last-child{margin-bottom:0}
#islandTale .supper .supper-answer,#islandTale .supper .primary{display:block;width:100%;margin:7px 0;padding:11px 12px}
#islandTale .supper .supper-answer{background:#1b7360;color:#fffdf2}
#islandTale .supper .saved{margin-top:13px;font-size:12px;color:#765738}
#islandTale .supper .warning{color:#a23523}
#islandTale .supper details{border-top:1px dashed #caac7c;padding:12px 0;font-size:14px}
#islandTale .supper summary{cursor:pointer;color:var(--ink);font-weight:700}
`
