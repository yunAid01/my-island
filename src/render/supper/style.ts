export const supperCss=`
#islandTale [data-island=supper],#islandTale .supper-link{grid-column:span 3;background:#f8dfbd;color:#833c2c}
#islandTale .supper-link{width:100%;margin:7px 0 1px}
#islandTale.supper-open>:not(.heading,.supper),#islandTale.supper-open .totals,#islandTale .tabs[hidden]{display:none}
#islandTale .supper{--ink:#1c645a;--rust:#91432c}
#islandTale .supper h3{margin:8px 0 5px;font-size:20px;line-height:1.35;color:var(--ink)}
#islandTale .supper p{line-height:1.6;font-size:15px;margin:5px 0 10px}
#islandTale .supper small{font-size:13px;font-weight:700;line-height:1.5;color:var(--rust);display:block}
#islandTale .supper button{border:0;border-radius:13px;line-height:1.4;cursor:pointer}
#islandTale .supper .trail{display:flex;align-items:center;gap:6px;margin:10px 0 14px}
#islandTale .trail button{padding:5px 11px;font-size:13px;min-height:36px}
#islandTale .trail b{margin-left:auto;color:var(--rust);font-size:13px}
#islandTale .dishes{display:flex;gap:5px;justify-content:space-between;padding:14px 5px 8px;border-bottom:1px dashed #dfc29a}
#islandTale .dishes i{position:relative;width:9%;height:16px;background:#e7d8b8;border-radius:3px 3px 16px 16px;box-shadow:inset 0 3px #ceb997}
#islandTale .dishes i:after{content:"";position:absolute;bottom:-3px;left:32%;width:36%;height:4px;border-radius:2px;background:inherit}
#islandTale .dishes .filled{background:#c55b3b;box-shadow:inset 0 3px #eba252}
#islandTale .dishes .filled:nth-child(even){background:#31877a;box-shadow:inset 0 3px #7cc2a2}
#islandTale .supper .route{display:grid;grid-template-columns:1fr 18px 1fr;align-items:center;text-align:center;gap:2px;margin:7px 0;color:#95704d;font-size:13px}
#islandTale .supper [data-supper]{width:100%;height:100%;background:#f6ebd2;text-align:left;padding:9px 12px;display:grid;gap:2px;color:#60452c}
#islandTale .supper [data-supper].done{background:#dfedda;color:#235947}
#islandTale .supper [data-supper].ready{background:#f8d6b4;color:#84391d}
#islandTale .supper [data-supper] span{font-size:12px;font-weight:600}
#islandTale .supper .bond,#islandTale .supper .letter{background:#f6ecd6;border-radius:17px;padding:12px 15px;margin:9px 0}
#islandTale .supper .letter{background:#e2efe3}
#islandTale .supper .bond b,#islandTale .supper .letter b{color:var(--ink);font-size:15px}
#islandTale .supper section p:last-child{margin-bottom:0}
#islandTale .supper .supper-answer,#islandTale .supper .primary{display:block;width:100%;margin:7px 0;padding:11px 12px}
#islandTale .supper .supper-answer{background:#1b7360;color:#fffdf2}
#islandTale .supper .saved{margin-top:13px;font-size:12px;color:#765738}
#islandTale .supper .warning{color:#a23523}
#islandTale .supper details{border-top:1px dashed #caac7c;padding:12px 0;font-size:14px}
#islandTale .supper summary{cursor:pointer;color:var(--ink);font-weight:700}
`
