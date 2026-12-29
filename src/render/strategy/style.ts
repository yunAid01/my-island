import {tableRoomCss} from '../cards/rooms/card-room-style.ts'
import {lobbyStyle} from '../cards/rooms/lobby-style.ts'

const at='#strategyRoom'
// The same cream paper and the same table as the card room.
export const strategyStyle=tableRoomCss('strategyRoom')+lobbyStyle.replaceAll('#onlineCardRoom',at)+`
${at} .st-tiles{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:6px 3px 5px;max-width:460px}
${at} .st-tiles button{padding:8px 8px 12px;border-radius:14px;background:#ffe9c6;box-shadow:0 4px #e0b57f;font:800 18px/1.2 var(--island-font);transition:transform .15s}
${at} .st-tiles button+button{background:#e9deff;box-shadow:0 4px #b7a5da}
${at} .st-tiles svg{display:block;height:92px;margin:0 auto 6px}
${at} .st-tiles [aria-pressed=true]{transform:translateY(-3px);outline:3px solid #5fae4b;background:#eaf8d9!important;box-shadow:0 5px #5fae4b!important}
${at} [data-st=start]{position:sticky;bottom:0;z-index:2}
${at} .st-stage{cursor:pointer}${at} .st-stage:focus-visible{outline:4px solid #ffe27d;outline-offset:-5px}
${at} .st-cue{position:absolute;left:15%;top:46%;z-index:5;pointer-events:none;transform:translate(-50%,-50%);padding:12px 34px 14px;border-radius:32px;background:#ffe07ef5;color:#5b3a1c;font:800 clamp(28px,7vw,46px)/1.15 var(--island-font);white-space:nowrap;box-shadow:0 5px 0 #c98f38,0 14px 34px #20100b66;animation:stCue 1.35s both}
${at} .st-cue[data-tone=alarm]{background:#f2553ff5;color:#fff6e6;box-shadow:0 5px 0 #a83022,0 14px 34px #20100b66}
${at} .st-cue[data-tone=calm]{background:#eaf8d9f5;color:#2f5a2a;box-shadow:0 5px 0 #7fb56b,0 14px 34px #20100b66}
@keyframes stCue{0%{opacity:0;scale:.7}14%{opacity:1;scale:1.06}22%{scale:1}78%{opacity:1;scale:1}100%{opacity:0;scale:.96}}
@media(prefers-reduced-motion:reduce){${at} .st-cue{animation-name:stStill}@keyframes stStill{0%,90%{opacity:1}100%{opacity:0}}}
@media(max-aspect-ratio:95/100){${at} .st-cue{left:50%;top:auto;bottom:92px;translate:0 0;transform:translate(-50%,0)}}
@media(max-width:560px){${at} .tr-acts{flex-wrap:nowrap}${at} .tr-bottom .tr-acts button:not(.tr-round){padding:8px 11px;font-size:14px}}
`
