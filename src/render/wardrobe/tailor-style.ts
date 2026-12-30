import {coin,logs} from '../hud/tool-menu.ts'
export const style=`
#tailorMenu#tailorMenu{width:min(94vw,860px);max-width:94vw;height:min(92dvh,640px);max-height:92dvh;box-sizing:border-box;padding:16px 18px 16px;border:0;border-radius:22px;background:#fffaea;color:#5d4233;overflow:hidden;word-break:keep-all}
#tailorMenu[open]{display:flex;flex-direction:column;gap:11px}
#tailorMenu::backdrop{background:#51323466}
#tailorMenu button{font:inherit;font-weight:800;color:inherit;border:0;cursor:pointer}
#tailorMenu button:focus-visible{outline:3px solid #23786b;outline-offset:1px}
#tailorMenu .front{display:flex;align-items:center;gap:8px;flex:none}
#tailorMenu h2{flex:1;min-width:0;margin:0;padding-left:4px;color:#1c6a58;font-size:19px;letter-spacing:-.05em}
#tailorMenu .purse{display:flex;align-items:center;gap:3px;height:32px;padding:0 10px 0 5px;border-radius:11px;background:#fff0c4;color:#6d5138;font-weight:800;font-size:14px;white-space:nowrap}
#tailorMenu .purse::before,#tailorMenu .price [data-kind]::before{content:"";width:22px;height:22px;background:center/contain no-repeat}
#tailorMenu .purse::before,#tailorMenu .price [data-kind=miles]::before{background-image:${coin}}
#tailorMenu .price [data-kind=wood]::before{background-image:${logs}}
#tailorMenu .front button,#tailorMenu .turn,#tailorMenu .order button{min-height:40px;padding:6px 13px;border-radius:13px;background:#f1e5c8;box-shadow:0 2px 0 #d9c49c;color:#6d5138;font-size:14px}
#tailorMenu .boutique{flex:1;min-height:0;display:grid;grid-template-columns:minmax(210px,38%) 1fr;gap:16px}
#tailorMenu .fitting{display:flex;flex-direction:column;min-height:0;gap:8px}
#tailorMenu .mirror{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;border-radius:18px;background:radial-gradient(ellipse 60% 16% at 50% 90%,#e6c793 0,#e6c79300 100%),linear-gradient(#fdf0cd,#f7dcae);box-shadow:inset 0 0 0 2px #efd9a8;overflow:hidden}
#tailorMenu .glass{height:100%;max-width:100%;aspect-ratio:1;display:flex;align-items:center;justify-content:center}
#tailorMenu .glass canvas{display:block;width:100%;height:100%;object-fit:contain;touch-action:none;cursor:grab}
#tailorMenu .turn{position:absolute;right:9px;bottom:9px;min-height:36px;font-size:13px}
#tailorMenu .runningGear{position:absolute;left:8px;bottom:9px;min-height:36px;padding:4px 8px;background:#dce8fa;border-radius:9px;font-size:11px}
#tailorMenu .runningGear[aria-pressed=true]{background:#23568e;color:#fff}
#tailorMenu .grade{position:absolute;left:10px;top:10px;padding:4px 10px;border-radius:10px;background:#fffdf4e8;color:#a06a1d;font-size:12px;font-weight:800}
#tailorMenu .about{margin:0;min-height:38px;font-size:14px;line-height:1.38;text-align:center}
#tailorMenu .about b{display:block;font-size:16px;letter-spacing:-.04em}
#tailorMenu .price{display:flex;gap:5px;justify-content:center;flex-wrap:wrap}
#tailorMenu .price span{display:flex;align-items:center;gap:3px;height:28px;font-size:12.5px;font-weight:700;background:#fbeecb;padding:0 9px;border-radius:10px}
#tailorMenu .price span[data-kind]{padding-left:4px}
#tailorMenu .price .short{background:#ffe1d6;color:#a2301f}
#tailorMenu .order{display:flex;gap:7px}
#tailorMenu .order button{min-height:46px}
#tailorMenu #tailorWear{flex:1;background:#1f7d69;color:#fffbe8;box-shadow:0 3px 0 #125445;font-size:15px}
#tailorMenu #tailorWear:disabled{background:#cdbd9b;color:#5f4c37;box-shadow:0 2px 0 #b6a27b;cursor:default}
#tailorMenu .stock{display:flex;flex-direction:column;min-height:0;min-width:0;gap:8px}
#tailorMenu nav{display:flex;gap:6px;flex:none;overflow-x:auto;padding-bottom:3px;scrollbar-width:thin;scrollbar-color:#dcc48f transparent}
#tailorMenu#tailorMenu nav button{flex:1 0 auto;min-width:max-content;padding:6px 9px}
#tailorMenu nav button{min-height:40px;border-radius:13px;background:#f3ead0;color:#7a5f49;box-shadow:0 2px 0 #dfcda3;font-size:14px;white-space:nowrap}
#tailorMenu nav button[aria-pressed=true]{background:#1f7d69;color:#fffbe8;box-shadow:0 2px 0 #125445}
#tailorMenu .rail{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;align-content:start;padding:3px 5px 8px 3px;scrollbar-width:thin;scrollbar-color:#dcc48f transparent}
#tailorMenu [data-look]{position:relative;display:flex;flex-direction:column;align-items:center;gap:1px;min-width:0;padding:20px 4px 9px;border-radius:14px;background:#fffdf4;box-shadow:inset 0 0 0 2px #f0e1bd,0 3px 0 #dfcba0;font-size:13.5px;line-height:1.25;letter-spacing:-.045em}
#tailorMenu [data-look][hidden]{display:none}
#tailorMenu [data-look] i{display:block;width:min(100%,92px);aspect-ratio:1;border-radius:11px;background:var(--dye,#f6e7c4)}
#tailorMenu [data-look] i:has(canvas),#tailorMenu [data-look] i:has(img){background:none}
#tailorMenu [data-look] canvas,#tailorMenu [data-look] img{display:block;width:100%;height:100%;object-fit:contain}
#tailorMenu [data-look] small{font-size:12px;font-weight:700;color:#8a6f55}
#tailorMenu [data-look] em{position:absolute;right:7px;top:6px;font-style:normal;font-size:10px;letter-spacing:-.08em;color:#dfa02f}
#tailorMenu [data-look]:is(:hover,:focus-visible){background:#fff4d6}
/* What is already in the wardrobe steps back, so new clothes stand out. */
#tailorMenu [data-look][data-own]:not([aria-pressed=true]){background:#e9e7e0}
#tailorMenu [data-look][data-own]:not([aria-pressed=true])>*{filter:grayscale(.75);opacity:.72}
#tailorMenu [data-look][aria-pressed=true]{background:#ffecc0;box-shadow:inset 0 0 0 3px #1f7d69,0 3px 0 #125445}
#tailorMenu .empty{grid-column:1/-1;padding:34px 10px;text-align:center;font-weight:700;color:#8a6f55}
#tailorMenu .shopkeeper{margin:0;font-size:13px;font-weight:700;color:#267767}
#tailorMenu .shopkeeper:empty{display:none}
@media(max-width:620px){
 #tailorMenu#tailorMenu{height:94dvh;max-height:94dvh;padding:12px 11px;gap:8px}
 #tailorMenu .boutique{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);gap:9px}
 #tailorMenu .mirror{flex:none;height:min(27dvh,230px)}
 #tailorMenu .fitting{gap:6px}
 #tailorMenu .about{min-height:0;font-size:13px}
 #tailorMenu .rail{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 #tailorMenu [data-look]{font-size:12.5px}
 #tailorMenu [data-look] i{width:min(100%,78px)}
 #tailorMenu nav button{font-size:13.5px}
 #tailorMenu .shopkeeper{font-size:12px;margin-top:-4px}
}
@media(max-height:460px) and (min-width:621px){
 #tailorMenu#tailorMenu{padding:9px 13px;gap:6px}
 #tailorMenu .about b{display:inline;font-size:13px}
 #tailorMenu .about{min-height:0;font-size:12px}
 #tailorMenu .order button{min-height:40px}
 #tailorMenu .shopkeeper{display:none}
}
`

