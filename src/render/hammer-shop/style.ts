import {coin} from '../plaza/town-coin.ts'
export const css=`
#hammerMenu#hammerMenu{width:min(94vw,900px);max-width:94vw;height:min(92dvh,600px);max-height:92dvh;box-sizing:border-box;padding:16px 18px;border:0;border-radius:22px;background:#fffaea;color:#5d4233;overflow:hidden;word-break:keep-all}
#hammerMenu[open]{display:grid;grid-template:auto 1fr auto/minmax(0,320px) minmax(0,1fr);gap:11px 14px}
#hammerMenu::backdrop{background:#3a262e77}
#hammerMenu button{font:inherit;font-weight:800;color:inherit;border:0;cursor:pointer}
#hammerMenu button:focus-visible{outline:3px solid #b32f3d;outline-offset:1px}
#hammerMenu .front{grid-column:1/-1;display:flex;align-items:center;gap:8px}
#hammerMenu h2{flex:1;min-width:0;margin:0;padding-left:4px;color:#b32f3d;font-size:19px;letter-spacing:-.05em;white-space:nowrap}
#hammerMenu .purse{display:flex;align-items:center;gap:3px;height:32px;padding:0 10px 0 5px;border-radius:11px;background:#fff0c4;color:#6d5138;font-weight:800;font-size:14px;white-space:nowrap}
#hammerMenu .purse::before,#hammerMenu .cost::before{content:"";width:22px;height:22px;background:${coin} center/contain no-repeat}
#hammerMenu .front button{min-height:40px;padding:6px 13px;border-radius:13px;background:#f1e5c8;box-shadow:0 2px 0 #d9c49c;color:#6d5138;font-size:14px}
#hammerMenu .stage{min-height:0;display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:#e3f0cc}
#hammerMenu .stage canvas{display:block;flex:1;min-height:0;width:100%;object-fit:cover}
#hammerMenu .stage p{margin:0;padding:9px 12px;background:#fff0dc;font-size:13.5px;font-weight:800;line-height:1.4;color:#8c2f3c}
#hammerMenu .shelf{min-height:0;overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:start;padding:3px 5px 6px 3px;scrollbar-width:thin;scrollbar-color:#dcc48f transparent}
#hammerMenu .card{display:grid;grid-template-columns:68px 1fr;gap:6px 10px;align-items:center;padding:9px 10px 10px;border-radius:16px;background:#fffdf4;box-shadow:inset 0 0 0 2px #f0e1bd,0 3px 0 #dfcba0;cursor:pointer}
#hammerMenu .card[data-look=true]{box-shadow:inset 0 0 0 3px #e0705f,0 3px 0 #dfcba0}
#hammerMenu .card[data-on=true]{background:#ffecc0}
#hammerMenu .card i{width:68px;height:68px;border-radius:13px;background:#f6e9c8;overflow:hidden}
#hammerMenu .card i canvas{display:block;width:100%;height:100%}
#hammerMenu .card b{display:block;font-size:15.5px;letter-spacing:-.04em}
#hammerMenu .card small{display:inline-block;margin-bottom:3px;padding:1px 8px;border-radius:8px;background:#fbe0d4;color:#8c2f3c;font-size:12px;font-weight:800}
#hammerMenu .deal{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:40px}
#hammerMenu .cost{display:flex;align-items:center;gap:2px;font-size:13.5px;font-weight:800}
#hammerMenu .cost.short{color:#a2301f}
#hammerMenu .cost[hidden]{display:none}
#hammerMenu .deal button{min-height:40px;margin-left:auto;padding:0 15px;border-radius:12px;background:#c23c46;color:#fffbe8;box-shadow:0 3px 0 #8c2f3c;font-size:14px;white-space:nowrap}
#hammerMenu .deal button:disabled{background:#cdbd9b;color:#5f4c37;box-shadow:0 2px 0 #b6a27b;cursor:default}
#hammerMenu .keeper{grid-column:1/-1;margin:0;min-height:20px;font-size:13.5px;font-weight:800;color:#8c2f3c}
@media(max-width:620px){
 #hammerMenu#hammerMenu{height:94dvh;max-height:94dvh;padding:12px 11px}
 #hammerMenu[open]{grid-template:auto 34% 1fr auto/minmax(0,1fr);gap:8px}
 #hammerMenu h2{font-size:17px}
 #hammerMenu .shelf{grid-template-columns:1fr;gap:8px}
 #hammerMenu .card{grid-template-columns:60px 1fr auto}
 #hammerMenu .card i{width:60px;height:60px}
 #hammerMenu .deal{grid-column:auto}
}
@media(max-height:460px){#hammerMenu#hammerMenu{padding:9px 13px}#hammerMenu[open]{gap:6px 12px}}
`
