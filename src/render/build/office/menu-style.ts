import {coin} from '../../plaza/town-coin.ts'
export const css=`
#workOrder#workOrder{width:min(94vw,820px);max-width:94vw;height:min(92dvh,610px);max-height:92dvh;box-sizing:border-box;padding:16px 18px;border:0;border-radius:22px;background:#fffaea;color:#5d4233;overflow:hidden;word-break:keep-all}
#workOrder[open]{display:flex;flex-direction:column;gap:11px}
#workOrder::backdrop{background:#2e2a3a77}
#workOrder button{font:inherit;color:inherit;border:0;cursor:pointer}
#workOrder button:focus-visible{outline:3px solid #23786b;outline-offset:1px}
#workOrder .front{display:flex;align-items:center;gap:8px;flex:none}
#workOrder h2{flex:1;min-width:0;margin:0;padding-left:4px;color:#1c6a58;font-size:20px;font-weight:400;white-space:nowrap}
#workOrder .purse{display:flex;align-items:center;gap:3px;height:32px;padding:0 10px 0 5px;border-radius:11px;background:#fff0c4;color:#6d5138;font-size:14px;white-space:nowrap}
#workOrder .wood{padding-left:10px}
#workOrder .purse.miles::before,#workOrder .cost .miles::before{content:"";width:22px;height:22px;background:${coin} center/contain no-repeat}
#workOrder .front button{min-height:42px;padding:6px 14px;border-radius:13px;background:#f1e5c8;box-shadow:0 2px 0 #d9c49c;color:#6d5138;font-size:14px}
#workOrder .stripe{flex:none;height:10px;border-radius:5px;background:repeating-linear-gradient(115deg,#f6bf3f 0 16px,#4a4650 16px 30px)}
#workOrder .shelf{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:start;padding:3px 5px 6px 3px;scrollbar-width:thin;scrollbar-color:#dcc48f transparent}
#workOrder .card{display:grid;grid-template-columns:104px 1fr;gap:4px 12px;align-items:center;padding:10px 12px 11px 10px;border-radius:16px;background:#fffdf4;box-shadow:inset 0 0 0 2px #f0e1bd,0 3px 0 #dfcba0}
#workOrder .card>i{width:104px;height:104px;border-radius:13px;background:#d8ecef;display:grid;place-items:center;overflow:hidden}
#workOrder .card svg{width:98px;height:98px}
#workOrder .card b{font-size:17px;font-weight:400}
#workOrder .card p{margin:3px 0 0;font-size:13px;line-height:1.4;color:#86694f}
#workOrder .card p+p{color:#1c6a58}
#workOrder .deal{grid-column:1/-1;display:flex;align-items:center;gap:8px;margin-top:4px}
#workOrder .cost{flex:1;display:flex;gap:4px;flex-wrap:wrap}
#workOrder .cost span{display:flex;align-items:center;gap:3px;height:27px;padding:0 8px;border-radius:9px;background:#fbeecb;font-size:13px}
#workOrder .cost .miles{padding-left:3px}
#workOrder .cost .short{background:#ffe1d6;color:#a2301f}
#workOrder .deal button,#workOrder .foot button{min-height:44px;padding:0 17px;border-radius:12px;background:#1f7d69;color:#fffbe8;box-shadow:0 3px 0 #125445;font-size:15px;white-space:nowrap}
#workOrder button:disabled{background:#cdbd9b!important;color:#5f4c37!important;box-shadow:0 2px 0 #b6a27b!important;cursor:default}
#workOrder .foot{flex:none;display:flex;align-items:center;gap:10px}
#workOrder .foot p{flex:1;margin:0;font-size:14px;line-height:1.35;color:#1c6a58}
#workOrder .foot button{background:#ec8a35;box-shadow:0 3px 0 #b7601a}
@media(max-width:620px){
 #workOrder#workOrder{height:94dvh;max-height:94dvh;padding:12px 11px;gap:8px}
 #workOrder h2{font-size:17px}
 #workOrder .shelf{grid-template-columns:1fr;gap:8px}
 #workOrder .card{grid-template-columns:84px 1fr;padding:8px 10px 10px 8px}
 #workOrder .card>i{width:84px;height:84px}
 #workOrder .card svg{width:80px;height:80px}
}
@media(max-height:460px){#workOrder#workOrder{padding:9px 13px;gap:6px}#workOrder .stripe{display:none}}
`
