export const taleBookCss=`
#islandTale{width:min(510px,94vw);max-width:none;max-height:88dvh;inset:auto 0 max(4vh,env(safe-area-inset-bottom));margin:auto;padding:20px;border:0;border-radius:29px;background:#fffae9;color:#493928;box-shadow:0 7px #c9ad78,0 19px 55px #1839344a;letter-spacing:-.03em;word-break:keep-all;overscroll-behavior:contain}
#islandTale::backdrop{background:linear-gradient(#113a3610,#113a3655)}
#islandTale .heading,#islandTale .choices{display:flex;align-items:center;gap:9px}
#islandTale .heading div{flex:1}
#islandTale h2{font-size:20px;margin:0;color:#226553;line-height:1.3}
#islandTale .totals{font-size:13px;color:#806746;margin-top:2px}
#islandTale button{min-height:42px;background:#e4efdb;color:#285b4a;padding:9px 14px;box-shadow:none;font-size:14px;font-weight:750}
#islandTale button.primary,#islandTale button[aria-pressed=true]{background:#1b7360;color:#fffcea}
#islandTale .choices{justify-content:flex-end;flex-wrap:wrap;margin-top:14px}
#islandTale .choices:empty{display:none}
#islandTale .tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;margin-top:7px;border-block:2px dotted #e6d9b7;padding:5px 0}
#islandTale#islandTale .heading button{width:44px;padding:0;min-height:44px;color:#624831;background:#f1e6c9;border-radius:50%;font-size:23px;box-shadow:none}
dialog#islandTale#islandTale .tabs button{color:#725540;background:none;box-shadow:none;font-size:14px;line-height:1.35;padding:3px 0;min-height:44px}
dialog#islandTale#islandTale .tabs button:is([aria-pressed=true],:hover,:focus-visible){color:#165b50;background:var(--brush,radial-gradient(ellipse 54% 15% at 50% 78%,#ffda66 80%,transparent 85%))}
dialog#islandTale#islandTale article{border-radius:0;box-shadow:none;background:none;border-bottom:2px dotted #eadcbb;padding:10px 5px 14px}
#islandTale#islandTale article b{color:#176355}
#islandTale#islandTale .tabs :is([data-island=chart],[data-island=supper]){grid-column:span 2;order:-1;color:#165b50;background-color:#f8edcd;border-radius:18px;font-size:14px}
#islandTale#islandTale .tabs [data-island=chart]{background-color:#e0eed8}
#islandTale nav{display:contents}
#islandTale .tabs button{border-radius:14px;font-size:13px;padding:6px 2px}
#islandTale .links[aria-pressed=false]{color:#814822;background:#f5e2b7}
#islandTale nav span{display:block;font-size:11px;margin-top:1px}
#islandTale .intro{font-size:14px;color:#635235;margin:13px 3px}
#islandTale .pair{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;text-align:center;gap:3px 9px;padding:9px 12px;border-radius:18px;margin:7px 0;background:var(--paper);color:var(--ink);font-size:13px}
#islandTale .pair:first-child{margin-top:14px}
#islandTale .pair b{grid-column:1/-1}
#islandTale .pair button{min-height:40px;color:inherit;background:#ffffffa6;padding:5px;font-size:14px;border-radius:13px}
#islandTale .pair button:only-of-type{grid-column:1/-1}
#islandTale article{border-radius:19px;margin:13px 0 10px;padding:14px 17px;background:#f5ead1}
#islandTale p{margin:5px 0 0;font-size:16px;line-height:1.55}
#islandTale article+article{margin-top:6px}
#islandTale .unheard{padding:10px 16px;color:#776747;font-size:14px}
#islandTale .hint,#islandTale .device{font-size:13px;color:#6e5b40;line-height:1.5}
#islandTale .device{margin-top:4px;color:#8b4529}
@media(max-width:440px),(max-height:480px){
 #islandTale{padding:15px}
 #islandTale h2{font-size:18px}
 #islandTale button{padding:9px 11px;font-size:13px}
 #islandTale p{font-size:15px}
 #islandTale .choices{gap:6px}
}`

