export const envelope=`<svg aria-hidden="true" viewBox="0 0 64 50" fill="#fff9dc" stroke="#934d39" stroke-width="2.6" stroke-linejoin="round">
<rect x="3" y="6" width="58" height="39" rx="6"/><path d="m6 42 21-18h10l21 18M5 8l27 22L59 8" fill="#ffe8be"/>
<path d="M32 34C11 22 28 14 32 23C36 14 53 22 32 34Z" fill="#f27c75"/></svg>`
export const seal=`<svg viewBox="0 0 90 92" aria-hidden="true">
<g stroke="#fffdf3" stroke-width="4" stroke-dasharray="3 3"><rect x="5" y="5" width="80" height="82" fill="#75b8ab"/></g>
<g stroke="#834c3c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
<path fill="#ffa7a4" d="M21 36Q7 5 34 25M56 25Q84 6 69 36"/>
<path fill="#ffc1ab" d="M18 48C18 11 71 10 72 48Q77 69 45 69Q14 69 18 48"/>
<path d="M29 42q4-7 8 0m16 0q4-7 8 0" fill="none"/>
<ellipse cx="45" cy="53" rx="12" ry="8" fill="#f08c90"/><path d="M41 52v2m8-2v2"/></g>
<path d="M15 78h23m14 0h23M45 82Q34 73 45 76Q56 73 45 82" fill="#fffced" stroke="#fffced" stroke-width="2"/></svg>`
export const stationery=`
:is(#postOffice,#mailDirections)::backdrop{background:#183b4277}
:is(#postOffice,#mailDirections){color:#594130;background:#fff7df;border:4px solid #fffdf1;border-radius:27px;padding:0;box-shadow:0 5px #d8a773,0 23px 60px #2e1e135c;width:min(545px,94vw);max-width:none;max-height:91dvh;overflow:auto;overscroll-behavior:contain}
:is(#postOffice,#mailDirections)::before{display:block;content:'';height:9px;background:repeating-linear-gradient(120deg,#e37e6d 0 16px,#fff 16px 29px,#54a69a 29px 45px,#fff 45px 58px)}
#mailDirections{width:min(356px,94vw);padding-bottom:14px;text-align:center}
:is(#postOffice,#mailDirections) h2{font-size:21px;color:#205c55;letter-spacing:-.055em;margin:0}
#mailDirections h2{margin-top:20px}
#mailDirections p{font-size:14px;margin:7px 0 15px}
:is(#postOffice,#mailDirections) button{font-size:14px;border-radius:13px;box-shadow:none;min-height:40px;padding:8px 14px;color:#67472e;background:#f1dfb9}
#mailDirections button{margin:7px auto}
#mailDirections [data-to],#postOffice .envelope{display:flex;justify-content:center;align-items:center;gap:10px;width:89%;background:#ffdcab;min-height:59px}
#mailDirections [data-to=mine]{background:#bae5ce}
:is(#postOffice,#mailDirections) button svg{width:42px;transform:rotate(-9deg);flex:none}
#postOffice .inner{padding:18px 20px}
#postOffice .row{display:flex;gap:7px;align-items:center;justify-content:space-between}
#postOffice .line,#postOffice output{display:block;font-size:13px;line-height:1.6;color:#795c47;word-break:keep-all;margin:9px 0}
#postOffice output{color:#a3472e}
#postOffice output:empty{display:none}
#postOffice .paper{background:#fffef5;border-radius:8px;box-shadow:0 2px 4px #a75a3530;padding:17px 20px;margin:12px 0;border:1px solid #edd9b2}
#postOffice .seal{width:63px;transform:rotate(8deg);filter:drop-shadow(0 1px 1px #6334)}
#postOffice .paper strong{font-size:17px;color:#8d493a}
#postOffice .signature{display:block;text-align:right;font-size:15px;color:#327a69;margin-top:14px}
#postOffice .words{display:block;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;font:500 17px/32px system-ui;width:100%;height:192px;overflow:auto;border:0;border-radius:0;resize:none;text-align:left;padding:0;margin:9px 0;color:#4d3930;background:repeating-linear-gradient(transparent 0 31px,#d6e3d9 31px 32px)}
#postOffice p.words{min-height:128px;height:auto}
#postOffice .words:focus{outline:2px dashed #74b7a1;outline-offset:4px}
#postOffice .save,#postOffice [aria-pressed=true]{color:#fffef3;background:#217967}
#postOffice button:disabled{opacity:.65;cursor:default}
#postOffice .envelope{background:#fffcf0;justify-content:flex-start;width:100%;margin:8px 0;text-align:left;white-space:normal;overflow-wrap:anywhere}
#postOffice .tag{font-size:13px;color:#86543d}
#postOffice .receipt{text-align:center;background:#e3efd6;border-radius:15px;margin-top:14px;padding:28px 9px;color:#2f6654;overflow:hidden}
#postOffice .receipt svg{display:block;margin:0 auto 17px;width:84px;animation:postFlight 1.4s ease both}
@keyframes postFlight{0%{transform:translateY(-65px) rotate(-18deg)}55%{transform:rotate(6deg)}100%{transform:translate(75px,8px) rotate(-11deg) scale(.6)}}
@media(prefers-reduced-motion:reduce){#postOffice .receipt svg{animation:none}}
@media(max-width:470px),(max-height:490px){
 #postOffice .inner{padding:11px}#postOffice .paper{padding:10px 13px}
 #postOffice .words{height:128px}#postOffice h2{font-size:18px}
 #postOffice button{font-size:13px;padding:7px 10px}#postOffice .seal{width:48px}
}
:is(#mailDirections,#postOffice) button:focus-visible{outline:3px solid #216f66;outline-offset:2px}
#mailDirections .addresses{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:0 15px}
#mailDirections .addresses button{margin:0;padding:10px 4px 9px;background:#ffe3b2;border-radius:13px;line-height:1.4}
#mailDirections .addresses button.mine{background:#bee6d3;color:#20554d}
#mailDirections .addresses svg{width:34px}
#mailDirections .addresses button>*{display:block;margin:auto}
#mailDirections .addresses strong{font-size:15px}
#mailDirections .addresses small{font-size:12px}
#mailDirections .privatePost{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:15px 14px 5px;padding:10px 9px 11px;border-radius:18px;background:#fce3de;border:2px dashed #db9185}
#mailDirections .privatePost h3{display:flex;justify-content:center;gap:6px;margin:0;align-items:center;grid-column:1/-1;font-size:16px;letter-spacing:-.04em;color:#823d4c}
#mailDirections .privatePost h3 svg{width:28px;transform:rotate(-9deg)}
#mailDirections .privatePost button{font-size:13px;background:#91485c;color:#fffaf0;margin:0;padding:7px 2px;border-radius:14px}
#postOffice.privatePaper{background:#fff1e8;box-shadow:0 5px #c78076,0 23px 60px #2e1e135c}
#postOffice.privatePaper::before{background:repeating-linear-gradient(120deg,#c16a79 0 16px,#fffbdf 16px 29px,#f2b08e 29px 45px,#fffbdf 45px 58px)}
#postOffice.privatePaper h2,#postOffice.privatePaper .signature{color:#823d4c}
#postOffice.privatePaper .save,#postOffice.privatePaper [aria-pressed=true]{background:#91485c}
#postOffice.privatePaper .receipt{background:#fbe1d9;color:#813e49}
#postOffice.privatePaper .words{background:repeating-linear-gradient(transparent 0 31px,#eed2ca 31px 32px)}
#postOffice.privatePaper .pairMemory{padding:11px 12px;margin:8px 0;background:#fff9e8;border:1px dashed #cb8f96;border-radius:14px;color:#70434a;line-height:1.45}
#postOffice.privatePaper .pairMemory h3{margin:0 0 7px;color:#823d4c;font-size:16px}
#postOffice.privatePaper .pairMemoryCounts{display:flex;flex-wrap:wrap;gap:6px}
#postOffice.privatePaper .pairMemoryCounts span{padding:4px 9px;background:#f5e0da;border-radius:10px;font-size:13px;font-weight:800}
#postOffice.privatePaper .pairMemoryLatest{margin:7px 0 2px;font-size:13px}
#postOffice.privatePaper .pairMemory small{font-size:11px;color:#795b5b}
@media(max-width:350px){#postOffice .row{gap:4px}#postOffice button{padding-inline:7px;font-size:12px}}
@media(max-height:535px) and (min-width:545px){
 #mailDirections:has(.addresses){width:min(570px,94vw);padding-bottom:4px}
 #mailDirections h2{font-size:18px;margin-top:7px}
 #mailDirections p{margin:4px 0 9px}
 #mailDirections .addresses{grid-template-columns:repeat(4,minmax(0,1fr))}
 #mailDirections .addresses button{padding:6px 3px}
 #mailDirections .privatePost{grid-template-columns:1.3fr 1fr 1fr;gap:5px;align-items:center;margin:10px 14px 2px;padding:6px}
 #mailDirections .privatePost h3{grid-column:auto;font-size:14px}
 #mailDirections .privatePost h3 svg{width:22px}
 #postOffice .paper{margin:6px 0}
 #postOffice .seal{width:32px}
 #postOffice .line{margin:5px 0}
 #postOffice textarea.words{height:96px}
 #postOffice .signature{margin-top:5px}
}
`

export const privateSeal=`<svg viewBox="0 0 72 76" aria-hidden="true" stroke="#763f52" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.2">
<rect x="4" y="4" width="64" height="68" rx="6" fill="#ce7e8a" stroke="#fff9de" stroke-dasharray="4 3" stroke-width="5"/>
<path fill="#ffe7b1" d="M19 35V24C19 2 53 2 53 24V35H45V24C45 12 27 12 27 24V35Z"/>
<rect x="14" y="29" width="44" height="32" rx="8" fill="#ffe8b5"/>
<path fill="#d85a68" d="M36 54C17 43 30 32 36 41C42 32 55 43 36 54Z"/>
<path stroke="#fff9de" d="M11 21h5M13.5 18.5v5M56 16h5M58.5 13.5v5"/></svg>`
