// The look of the pet shop window.
import {coin} from '../hud/tool-menu.ts'

const gem=`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M7 3H17L22 9L12 21L2 9Z" fill="#e02c52" stroke="#8f1433" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 3L9 9H15L17 3M9 9L12 20L15 9M2 9H22" fill="none" stroke="#ffc3cf" stroke-width="1.2" stroke-linejoin="round"/></svg>')}")`
export const style=`
#petMenu#petMenu{width:min(95vw,900px);max-width:95vw;height:min(93dvh,630px);max-height:93dvh;box-sizing:border-box;padding:15px 17px;border:0;border-radius:22px;background:#fff8f0;color:#5d4233;overflow:hidden;word-break:keep-all}
#petMenu[open]{display:grid;grid-template-columns:270px minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;gap:10px 14px}
#petMenu::backdrop{background:#4a2c3a77}
#petMenu button{font:inherit;font-weight:800;color:inherit;border:0;cursor:pointer}
#petMenu button:focus-visible{outline:3px solid #a63a60;outline-offset:1px}
#petMenu .front{grid-column:1/-1;display:flex;align-items:center;gap:7px}
#petMenu h2{flex:1;min-width:0;margin:0;padding-left:4px;color:#a63a60;font-size:19px;letter-spacing:-.05em;white-space:nowrap}
#petMenu .purse{display:flex;align-items:center;gap:3px;height:32px;padding:0 10px 0 5px;border-radius:11px;background:#ffeccd;color:#6d5138;font-weight:800;font-size:14px;white-space:nowrap}
#petMenu .purse::before,#petMenu .cost [data-kind=miles]::before,#petMenu .cost [data-kind=ruby]::before{content:"";width:21px;height:21px;background:${coin} center/contain no-repeat}
#petMenu .purse[data-gem]{background:#ffe0e6;color:#8f1f3f}
#petMenu .purse[data-gem]::before,#petMenu .cost [data-kind=ruby]::before{background-image:${gem}}
#petMenu .front button{min-height:40px;padding:6px 13px;border-radius:13px;background:#f6e2d6;box-shadow:0 2px 0 #dfc0ae;color:#6d5138;font-size:14px}
#petMenu .try{display:flex;flex-direction:column;gap:8px;min-height:0}
#petMenu .mirror{position:relative;flex:1;min-height:0;border-radius:18px;background:radial-gradient(ellipse at 50% 104%,#fffaf2 38%,transparent 39%),#ffd9e0;overflow:hidden;display:grid;place-items:center}
#petMenu .mirror canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;touch-action:none;cursor:grab}
#petMenu .friends{display:flex;gap:5px}
#petMenu .friends button{flex:1;min-width:0;min-height:40px;padding:3px 2px;border-radius:12px;background:#f8e6da;box-shadow:0 2px 0 #e3c8b6;font-size:12px;letter-spacing:-.06em;line-height:1.15}
#petMenu .friends button[aria-pressed=true],#petMenu nav button[aria-pressed=true]{background:#c04a72;color:#fff;box-shadow:0 2px 0 #87294a}
#petMenu .goods{display:flex;min-width:0;flex-direction:column;gap:9px;min-height:0}
#petMenu nav{display:flex;flex-wrap:wrap;gap:5px}
#petMenu nav button{flex:1 0 auto;min-width:0;min-height:40px;padding:3px;border-radius:12px;background:#f8e6da;color:#7a5447;box-shadow:0 2px 0 #e3c8b6;font-size:14px;white-space:nowrap}
#petMenu .shelf{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(126px,1fr));gap:9px;align-content:start;padding:3px 5px 6px 3px;scrollbar-width:thin;scrollbar-color:#e3b9b9 transparent}
#petMenu .shelf.dragging,#petMenu .shelf.dragging *{cursor:grabbing;user-select:none;-webkit-user-select:none}
#petMenu .shelf button{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 5px 8px;border-radius:14px;background:#fffdf8;box-shadow:inset 0 0 0 2px #f4ddcf,0 3px 0 #e6cbbb;font-size:13.5px;letter-spacing:-.05em;line-height:1.2}
/* Sets already bought step back, so new ones stand out. */
#petMenu .shelf button[data-own]:not([aria-pressed=true]){background:#ebe7e4}
#petMenu .shelf button[data-own]:not([aria-pressed=true])>*{filter:grayscale(.75);opacity:.72}
#petMenu .shelf button[aria-pressed=true]{background:#ffe9ee;box-shadow:inset 0 0 0 3px #c04a72,0 3px 0 #87294a}
#petMenu .shelf canvas{width:100%;max-width:104px;aspect-ratio:1;display:block}
#petMenu .shelf i{display:block;width:100%;max-width:104px;aspect-ratio:1}
#petMenu .shelf small{font-size:12px;font-weight:700;color:#8d6654}
#petMenu .shelf small[data-own]{color:#1c7a5e}
#petMenu .deal{grid-column:1/-1;display:flex;align-items:center;gap:11px;padding:9px 10px 10px 14px;border-radius:16px;background:#ffeedd}
#petMenu .deal>div{flex:1;min-width:0}
#petMenu .deal b{font-size:16px;letter-spacing:-.04em}
#petMenu .deal p{margin:1px 0 5px;font-size:13px;font-weight:700;line-height:1.35;color:#86604f}
#petMenu .cost{display:flex;gap:4px;flex-wrap:wrap;min-height:26px;align-items:center;font-size:12.5px;font-weight:800}
#petMenu .cost span{display:flex;align-items:center;gap:3px;height:26px;padding:0 8px;border-radius:9px;background:#fffaf0}
#petMenu .cost [data-kind=miles],#petMenu .cost [data-kind=ruby]{padding-left:3px}
#petMenu .cost .short{background:#ffd9d0;color:#a2301f}
#petMenu [data-deal]{flex:none;min-width:116px;min-height:48px;padding:0 16px;border-radius:14px;background:#c04a72;color:#fff;box-shadow:0 3px 0 #87294a;font-size:15.5px}
#petMenu [data-deal]:disabled{background:#dcc3b6;color:#6b5042;box-shadow:0 2px 0 #c3a594;cursor:default}
@media(max-width:700px){
 #petMenu#petMenu{height:95dvh;max-height:95dvh;padding:11px}
 #petMenu[open]{grid-template-columns:minmax(0,1fr);grid-template-rows:auto 29dvh minmax(0,1fr) auto;gap:8px}
 #petMenu h2{font-size:17px}
 #petMenu .purse{font-size:13px;padding-right:8px}
 #petMenu nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}
 #petMenu nav button{font-size:13px}
 #petMenu .shelf{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
 #petMenu .shelf canvas,#petMenu .shelf i{max-width:82px}
 #petMenu .shelf button{font-size:12.5px;padding:4px 3px 7px}
 #petMenu .deal{padding:8px 9px 9px 11px;gap:8px}
 #petMenu [data-deal]{min-width:92px;padding:0 10px;font-size:14.5px}
}
@media(max-height:460px){#petMenu#petMenu{padding:8px 12px}#petMenu[open]{grid-template-columns:200px minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;gap:6px 10px}#petMenu nav button,#petMenu .friends button,#petMenu .front button{min-height:34px}#petMenu .deal p{display:none}#petMenu [data-deal]{min-height:40px}}
`
