export const marketStyle=`
#marketMenu,#marketInspect{border:3px solid #b7a17a;border-radius:21px;background:#fff9e9;color:#473e31;padding:0;width:min(92vw,670px);max-height:84vh;box-shadow:0 6px 0 #7c6244;overflow:auto}
#marketMenu::backdrop,#marketInspect::backdrop{background:#272b26a6}
#marketMenu header,#marketInspect header{position:sticky;top:0;background:#fff9e9;padding:12px 16px;border-bottom:2px solid #e2d3b5;z-index:1;display:grid;grid-template-columns:1fr auto auto;grid-template-areas:'title wallet close' 'hint hint hint' 'receipt receipt receipt';gap:6px 10px;align-items:center;text-align:left}
#marketMenu h2,#marketInspect h2{grid-area:title;color:var(--market);font-size:clamp(17px,4.5vw,23px);margin:0}
#marketMenu header strong{grid-area:wallet;white-space:nowrap}
#marketMenu header p{grid-area:hint;margin:0;font-size:14px;line-height:1.4}
#marketMenu header button,#marketInspect header button{grid-area:close;padding:6px 11px}
#marketMenu button,#marketInspect button{border:0;border-radius:10px;background:#17675d;color:white;padding:9px 10px;font:inherit;cursor:pointer;box-shadow:0 2px 0 #11483f}
#marketMenu button:disabled{opacity:.48;cursor:default;box-shadow:none}
#marketMenu button:focus-visible,#marketInspect button:focus-visible{outline:3px solid #cf8e39;outline-offset:2px}
#marketMenu .marketGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding:14px;align-items:stretch}
#marketMenu .marketCard{display:grid;grid-template-rows:auto auto auto 1fr auto;gap:6px;min-width:0;background:#fffdf1;border:2px solid #d9c9a2;border-radius:15px;padding:9px;box-shadow:0 3px 0 #baa87a55}
#marketMenu .marketProduct{position:relative;display:grid;place-items:center;aspect-ratio:1.18;overflow:hidden;border-radius:11px;background:radial-gradient(ellipse at 30% 8%,#fff9d0,transparent 65%),linear-gradient(150deg,var(--plate-light),var(--plate-dark))}
#marketMenu .marketProduct:before{content:'';position:absolute;inset:73% 18% 3%;background:radial-gradient(ellipse,#70563830,transparent 65%)}
#marketMenu .marketProduct img{position:relative;width:100%;height:100%;object-fit:contain;display:block}
#marketMenu .marketCard strong{font-size:15px;color:#51412f;overflow-wrap:anywhere}
#marketMenu small{font-size:12px;color:#76664f}
#marketMenu .marketTrade{display:grid;align-content:start;gap:6px}
#marketMenu button[data-offer]{background:var(--market);box-shadow:0 2px 0 var(--market-shadow);white-space:nowrap;font-size:13px}
#marketMenu button[data-offer*=sell]{background:#a66a41;box-shadow:0 2px 0 #76452c}
#marketMenu [role=status]{grid-area:receipt;min-height:0;color:var(--market);font-weight:700}
#marketMenu [role=status]:empty{display:none}
#marketInspect{width:min(90vw,420px)}
#marketInspect .marketInspectPlate{margin:12px;aspect-ratio:1;display:grid;place-items:center;background:radial-gradient(ellipse at 28% 10%,#fffbd3,#d4e8ca);border-radius:14px;overflow:hidden}
#marketInspect canvas{width:100%;height:auto;display:block;touch-action:pan-y}
#marketInspect .marketRotate{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0 12px 14px;font-size:14px}
#marketInspect .marketRotate button{min-width:48px;font-size:22px;padding:6px}
@media(max-width:550px){#marketMenu .marketGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;padding:10px}#marketMenu header{padding:10px;gap:5px}#marketMenu .marketCard{padding:7px}#marketMenu .marketProduct{aspect-ratio:1.13}#marketMenu button{font-size:13px;min-height:38px}#marketMenu header p{font-size:12px}}
`
