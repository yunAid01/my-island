import {coin} from '../plaza/town-coin.ts'
export const bookStyle=`
.gardenStop{position:absolute;top:max(66px,calc(env(safe-area-inset-top) + 54px));left:50%;translate:-50%;z-index:12;min-height:44px;padding:8px 18px;border-radius:20px;background:#fff3d2;color:#7a4a2a;font-weight:800;box-shadow:0 3px 0 #dcc18c}
.gardenStop[hidden]{display:none}
@media(max-width:550px){.gardenStop{top:120px}}
#gardenBook#gardenBook{width:min(94vw,840px);max-width:94vw;height:min(92dvh,620px);max-height:92dvh;box-sizing:border-box;padding:16px 18px;border:0;border-radius:22px;background:#fffaea;color:#5d4233;overflow:hidden;word-break:keep-all}
#gardenBook[open]{display:flex;flex-direction:column;gap:11px}
#gardenBook::backdrop,#plantCare::backdrop{background:#24382c77}
#gardenBook button,#plantCare button{font:inherit;font-weight:800;color:inherit;border:0;cursor:pointer}
#gardenBook button:focus-visible,#plantCare button:focus-visible{outline:3px solid #e8a83a;outline-offset:1px}
#gardenBook .front{display:flex;align-items:center;gap:8px;flex:none}
#gardenBook h2{flex:1;min-width:0;margin:0;padding-left:4px;color:#2f7a4a;font-size:19px;letter-spacing:-.05em;white-space:nowrap}
#gardenBook .purse{display:flex;align-items:center;gap:3px;height:32px;padding:0 10px 0 5px;border-radius:11px;background:#fff0c4;color:#6d5138;font-weight:800;font-size:14px;white-space:nowrap}
#gardenBook .purse::before{content:"";width:22px;height:22px;background:${coin} center/contain no-repeat}
#gardenBook .front button{min-height:44px;padding:6px 13px;border-radius:13px;background:#f1e5c8;box-shadow:0 2px 0 #d9c49c;color:#6d5138;font-size:14px;white-space:nowrap}
#gardenBook .front button[data-wing]{background:#3f9a62;color:#fffbe8;box-shadow:0 2px 0 #27703f}
#gardenBook nav{display:flex;gap:6px;flex:none}
#gardenBook nav button{flex:1;min-height:44px;padding:4px;border-radius:13px;background:#eef0d2;color:#5f7050;box-shadow:0 2px 0 #cfd6a8;font-size:14.5px;letter-spacing:-.03em}
#gardenBook nav button[aria-pressed=true]{background:#3f9a62;color:#fffbe8;box-shadow:0 2px 0 #27703f}
#gardenBook .shelf{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,360px),1fr));gap:9px;align-content:start;padding:3px 5px 6px 3px;scrollbar-width:thin;scrollbar-color:#b9cf9a transparent}
#gardenBook .shelf[data-tab=guide]{grid-template-columns:repeat(auto-fill,minmax(136px,1fr))}
#gardenBook h3{grid-column:1/-1;margin:6px 2px 0;font-size:15px;color:#2f7a4a}
#gardenBook .shelf>p{grid-column:1/-1;margin:2px;font-size:14px;font-weight:700;line-height:1.5;color:#86694f}
.seedCard{display:grid;grid-template-columns:78px 1fr auto;gap:2px 11px;align-items:center;padding:8px 11px 9px 8px;border-radius:16px;background:#fffdf4;box-shadow:inset 0 0 0 2px #e6e8c4,0 3px 0 #d3d9ac;text-align:left}
.seedCard i{width:78px;height:78px;border-radius:13px;background:#e4f1d4;overflow:hidden}
.seedCard canvas{display:block;width:100%;height:100%}
.seedCard b{font-size:15.5px;letter-spacing:-.04em}
.seedCard p{margin:2px 0 0;font-size:12.8px;font-weight:700;line-height:1.35;color:#86694f}
.seedCard em,.guideCell em{font-style:normal;font-size:11.5px;font-weight:800;padding:1px 7px;border-radius:8px;background:#e2efcf;color:#4a7040;white-space:nowrap}
.seedCard em[data-rarity=rare],.guideCell em[data-rarity=rare]{background:#d9ebff;color:#2f5f9a}
.seedCard em[data-rarity=legend],.guideCell em[data-rarity=legend]{background:#ffe9b0;color:#8a5a10}
.seedCard button,#gardenBook .seedCard button{min-height:44px;min-width:76px;padding:0 12px;border-radius:12px;background:#3f9a62;color:#fffbe8;box-shadow:0 3px 0 #27703f;font:inherit;font-weight:800;font-size:14px;border:0;cursor:pointer}
.seedCard button:disabled,#gardenBook .seedCard button:disabled{background:#d3d2b4;color:#5f5a42;box-shadow:0 2px 0 #b9b790;cursor:default}
.guideCell{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 6px 10px;border-radius:16px;background:#fffdf4;box-shadow:inset 0 0 0 2px #e6e8c4;text-align:center}
.guideCell i{width:92px;height:84px;border-radius:13px;background:#e4f1d4;overflow:hidden}
.guideCell canvas{display:block;width:100%;height:92px}
.guideCell button,#gardenBook .guideCell button{margin-top:auto;min-height:40px;width:100%;border:0;border-radius:11px;background:#d9822b;color:#fffbe8;box-shadow:0 2px 0 #a85f18;font:inherit;font-weight:800;font-size:13.5px;cursor:pointer}
.seedCard.friend{grid-template-columns:1fr auto;padding-left:14px}
#gardenBook[data-hall=bugs] h2,#gardenBook[data-hall=bugs] h3,#gardenBook[data-hall=bugs] .keeper{color:#a85f18}
#gardenBook[data-hall=bugs] nav button[aria-pressed=true],#gardenBook[data-hall=bugs] .front [data-wing],#gardenBook[data-hall=bugs] .seedCard button:enabled{background:#d9822b;color:#fffbe8;box-shadow:0 2px 0 #a85f18}
.guideCell[data-seen=false] canvas{filter:brightness(0) opacity(.28)}
.guideCell b{font-size:13.5px;letter-spacing:-.05em}
.guideCell small{font-size:11.8px;font-weight:700;color:#86694f}
#gardenBook .keeper{margin:0;flex:none;min-height:20px;font-size:13.5px;font-weight:800;color:#2f7a4a}
#plantCare{width:min(88vw,340px);box-sizing:border-box;padding:18px;border:0;border-radius:22px;background:#fffaea;color:#5d4233;text-align:center;word-break:keep-all}
#plantCare i{display:block;width:132px;height:132px;margin:0 auto 6px;border-radius:18px;background:#e4f1d4;overflow:hidden}
#plantCare canvas{width:100%;height:100%}
#plantCare h3{margin:0;font-size:18px}
#plantCare p{margin:4px 0 10px;font-size:14px;font-weight:700;line-height:1.45;color:#86694f}
#plantCare button{display:block;width:100%;min-height:46px;margin-top:8px;border-radius:14px;background:#eef0d2;box-shadow:0 2px 0 #cfd6a8;font-size:15px}
#plantCare button[data-water]{background:#5fb0dc;color:#fff;box-shadow:0 3px 0 #3a86b0}
.portSeeds{display:grid;gap:8px;margin:8px 0}
.portSeeds h3{margin:4px 2px 0;font-size:15px;color:#2f7a4a}
@media(max-width:620px){
 #gardenBook#gardenBook{height:94dvh;max-height:94dvh;padding:12px 11px;gap:8px}
 #gardenBook h2{font-size:16px}#gardenBook .front{gap:5px}#gardenBook .front button{padding:6px 10px;font-size:13px}
 #gardenBook nav button{font-size:13px}
 #gardenBook .shelf[data-tab=guide]{grid-template-columns:repeat(auto-fill,minmax(104px,1fr))}
 .seedCard{grid-template-columns:64px 1fr auto;gap:2px 9px}.seedCard i{width:64px;height:64px}
}
@media(max-height:460px){#gardenBook#gardenBook{padding:9px 13px;gap:6px}#gardenBook .keeper{display:none}}
`
export function dressBook(){
 if(document.getElementById('gardenBookStyle'))return
 const s=document.createElement('style');s.id='gardenBookStyle';s.textContent=bookStyle;document.head.append(s)
}
