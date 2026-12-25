// The look of an opened gift barrel.
export const giftStyle=`
#giftMenu#giftMenu{width:min(95vw,820px);max-width:95vw;height:min(92dvh,590px);max-height:92dvh;box-sizing:border-box;padding:15px 17px;border:0;border-radius:22px;background:#fff9ec;color:#5b4130;overflow:hidden;letter-spacing:-.03em}
#giftMenu[open]{display:grid;grid-template:auto minmax(0,1fr) auto/minmax(0,1fr) minmax(0,1fr);gap:11px 14px}
#giftMenu::backdrop{background:#3a2c2277}
#giftMenu button{font:inherit;font-weight:800;color:inherit;border:0;cursor:pointer}
#giftMenu button:focus-visible{outline:3px solid #1c7a5e;outline-offset:1px}
#giftMenu button:disabled{cursor:default}
#giftMenu header{grid-column:1/-1;display:flex;align-items:center;gap:10px}
#giftMenu header svg{width:58px;height:58px;flex:none}
#giftMenu h2{margin:0;font-size:20px;color:#7a4a26;white-space:nowrap}
#giftMenu header p{margin:2px 0 0;font-size:13px;font-weight:700;color:#8d6d52}
#giftMenu header div{flex:1;min-width:0}
#giftMenu [data-close]{min-height:42px;padding:6px 15px;border-radius:13px;background:#f3e2c6;box-shadow:0 2px 0 #dcc39c;font-size:14px}
#giftMenu section{display:flex;flex-direction:column;min-height:0;padding:11px 10px 6px;border-radius:18px;background:#f7ecd4}
#giftMenu section[data-side=bag]{background:#e9f1dd}
#giftMenu h3{margin:0 3px 8px;font-size:15px}
#giftMenu .shelf{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:9px;align-content:start;padding:2px 3px 8px}
#giftMenu .shelf>button,#giftMenu .shelf>div{display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 5px 8px;border-radius:14px;background:#fffdf6;box-shadow:0 3px 0 #dfcba6;font-size:13.5px;font-weight:800;text-align:center;line-height:1.2;word-break:keep-all}
#giftMenu [data-side=bag] .shelf>button{box-shadow:0 3px 0 #c3d2ae}
#giftMenu [data-side=bag] .shelf>button[aria-pressed=true]{background:#fff3cf;box-shadow:inset 0 0 0 3px #1c7a5e,0 3px 0 #135a45}
#giftMenu .shelf svg{width:62px;height:54px}
#giftMenu .shelf small{font-size:12px;font-weight:700;color:#8d6d52}
#giftMenu .shelf>div button{width:100%;min-height:36px;margin-top:4px;border-radius:11px;background:#d9783a;color:#fff;box-shadow:0 2px 0 #a75421;font-size:13.5px}
#giftMenu .shelf>p{grid-column:1/-1;margin:22px 8px;font-size:14px;font-weight:700;line-height:1.5;text-align:center;color:#8d6d52;word-break:keep-all}
#giftMenu footer{grid-column:1/-1;display:flex;align-items:center;gap:8px;padding:9px 10px 10px 14px;border-radius:16px;background:#ffeccb}
#giftMenu output{flex:1;min-width:0;font-size:14.5px;font-weight:800;line-height:1.35;word-break:keep-all}
#giftMenu footer button{min-width:44px;min-height:46px;border-radius:13px;background:#fffaf0;box-shadow:0 2px 0 #dcc39c;font-size:17px}
#giftMenu footer b{min-width:30px;text-align:center;font-size:17px}
#giftMenu footer [data-all]{padding:0 11px;font-size:14px}
#giftMenu footer [data-put]{min-width:104px;background:#1c7a5e;color:#fff;box-shadow:0 3px 0 #135a45;font-size:15.5px}
#giftMenu footer button:disabled{background:#e6d9c0;color:#8b7862;box-shadow:0 2px 0 #cdbb99}
@media(max-width:700px){
 #giftMenu#giftMenu{height:94dvh;max-height:94dvh;padding:11px}
 #giftMenu[open]{grid-template:auto minmax(0,1fr) minmax(0,1fr) auto/minmax(0,1fr);gap:8px}
 #giftMenu header svg{width:48px;height:48px}
 #giftMenu h2{font-size:18px}
 #giftMenu .shelf{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
 #giftMenu footer{flex-wrap:wrap;gap:7px;padding:9px}
 #giftMenu output{flex-basis:100%}
 #giftMenu footer [data-put]{flex:1}
}
@media(max-height:460px){#giftMenu#giftMenu{padding:8px 12px}#giftMenu[open]{gap:6px 10px}#giftMenu header svg{width:36px;height:36px}#giftMenu header p{display:none}#giftMenu footer button{min-height:40px}}
`
