import {coin} from '../plaza/town-coin.ts'
export const style=`
#exchangeMenu#exchangeMenu{width:min(94vw,880px);max-width:94vw;height:min(92dvh,630px);max-height:92dvh;box-sizing:border-box;padding:16px 18px;border:0;border-radius:22px;background:#fffaea;color:#5d4233;overflow:hidden;word-break:keep-all}
#exchangeMenu[open]{display:flex;flex-direction:column;gap:11px}
#exchangeMenu::backdrop{background:#24403a66}
#exchangeMenu button{font:inherit;font-weight:800;color:inherit;border:0;cursor:pointer}
#exchangeMenu button:focus-visible{outline:3px solid #23786b;outline-offset:1px}
#exchangeMenu .front{display:flex;align-items:center;gap:8px;flex:none}
#exchangeMenu h2{flex:1;min-width:0;margin:0;padding-left:4px;color:#1c6a58;font-size:19px;letter-spacing:-.05em;white-space:nowrap}
#exchangeMenu .purse{display:flex;align-items:center;gap:3px;height:32px;padding:0 10px 0 5px;border-radius:11px;background:#fff0c4;color:#6d5138;font-weight:800;font-size:14px;white-space:nowrap}
#exchangeMenu .purse::before{content:"";width:22px;height:22px;background:${coin} center/contain no-repeat}
#exchangeMenu .front button{min-height:40px;padding:6px 13px;border-radius:13px;background:#f1e5c8;box-shadow:0 2px 0 #d9c49c;color:#6d5138;font-size:14px}
#exchangeMenu .floor{flex:1;min-height:0;display:grid;grid-template-columns:minmax(238px,36%) 1fr;gap:15px}
#exchangeMenu .market{display:flex;flex-direction:column;min-height:0;gap:8px;overflow:hidden}
#exchangeMenu .market .row button{min-height:34px;font-size:12.5px;padding:3px 2px}
#exchangeMenu .none{margin:0;padding:26px 6px;text-align:center;font-size:13.5px;font-weight:700;color:#8a6f55}
#exchangeMenu .board{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:6px;padding:2px 5px 5px 2px;scrollbar-width:thin;scrollbar-color:#dcc48f transparent}
#exchangeMenu .board button{display:grid;grid-template-columns:auto 1fr auto;align-items:center;column-gap:9px;flex:none;min-height:48px;padding:5px 11px;border-radius:14px;background:#fffdf4;box-shadow:inset 0 0 0 2px #f0e1bd,0 2px 0 #dfcba0;text-align:left;font-size:14.5px;letter-spacing:-.04em}
#exchangeMenu .board i{width:13px;height:13px;border-radius:50%;background:var(--dye);grid-row:span 2}
#exchangeMenu .board b{font-variant-numeric:tabular-nums;font-size:15px;text-align:right}
#exchangeMenu .board small{font-size:12px;font-weight:700;color:#8a6f55}
#exchangeMenu .board small:last-child{text-align:right}
#exchangeMenu .board button>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#exchangeMenu .board button[hidden]{display:none}
#exchangeMenu .board .own-stats{grid-column:2/-1;display:grid;gap:5px;padding:7px 0 3px;border-top:1px solid #e5d8b7;white-space:normal;overflow:visible}
#exchangeMenu .board .own-stats[hidden]{display:none}
#exchangeMenu .own-stats>span{display:flex;flex-wrap:wrap;gap:3px 7px;justify-content:space-between;font-size:11.5px;color:#775c47;line-height:1.3}
#exchangeMenu .own-stats strong{font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#exchangeMenu .board button:hover{background:#fff4d6}
#exchangeMenu .board button[aria-pressed=true]{background:#ffecc0;box-shadow:inset 0 0 0 3px #1f7d69,0 2px 0 #125445}
#exchangeMenu#exchangeMenu .up{color:#b93a2a}#exchangeMenu#exchangeMenu .down{color:#2c65ad}#exchangeMenu#exchangeMenu .flat{color:#8a6f55}
#exchangeMenu .desk{display:flex;flex-direction:column;min-height:0;min-width:0;gap:8px;overflow-y:auto;scrollbar-width:thin}
#exchangeMenu .head{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap;flex:none}
#exchangeMenu .head strong{font-size:18px;letter-spacing:-.05em}
#exchangeMenu .head b{font-size:21px;font-variant-numeric:tabular-nums}
#exchangeMenu .head span{font-size:13.5px;font-weight:800}
#exchangeMenu .head p{flex-basis:100%;margin:0;font-size:12.5px;font-weight:700;color:#8a6f55}
#exchangeMenu .portfolio-total,#exchangeMenu .holding-detail{flex:none;min-width:0;padding:9px 10px;border-radius:14px;background:#f6ebcd;box-shadow:inset 0 0 0 1px #e9d7ad}
#exchangeMenu .portfolio-total h3,#exchangeMenu .holding-detail h3{margin:0 0 5px;font-size:13.5px;color:#1c6a58}
#exchangeMenu .portfolio-count{font-size:12px;margin:0 0 5px;color:#82694e;font-weight:700}
#exchangeMenu .portfolio-total dl,#exchangeMenu .holding-detail dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 10px;margin:0}
#exchangeMenu .portfolio-total dl div,#exchangeMenu .holding-detail dl div{min-width:0}
#exchangeMenu .portfolio-total dt,#exchangeMenu .holding-detail dt{font-weight:700;color:#765d46;font-size:11.5px;line-height:1.2}
#exchangeMenu .portfolio-total dd,#exchangeMenu .holding-detail dd{font-size:13.5px;line-height:1.3;margin:2px 0 0;font-weight:800;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#exchangeMenu .basis-note{margin:6px 0 0;color:#765d46;font-size:11px;line-height:1.35}
#exchangeMenu .graph{position:relative;flex:1;min-height:128px;border-radius:16px;background:#fffdf6;box-shadow:inset 0 0 0 2px #f0e1bd;overflow:hidden}
#exchangeMenu .graph canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y}
#exchangeMenu .graph output{position:absolute;top:0;left:0;padding:4px 9px;border-radius:9px;background:#4b3a30;color:#fffaea;font-size:12px;font-weight:800;pointer-events:none;white-space:nowrap}
#exchangeMenu .graph output[hidden]{display:none}
#exchangeMenu .row{display:flex;gap:6px;flex:none}
#exchangeMenu .row button{flex:1;min-height:36px;padding:4px 6px;border-radius:12px;background:#f3ead0;color:#7a5f49;box-shadow:0 2px 0 #dfcda3;font-size:13px;white-space:nowrap}
#exchangeMenu .row button[aria-pressed=true]{background:#1f7d69;color:#fffbe8;box-shadow:0 2px 0 #125445}
#exchangeMenu .news{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:3px;flex:none}
#exchangeMenu .news li{display:flex;gap:7px;align-items:baseline;font-size:12.8px;font-weight:700;line-height:1.35}
#exchangeMenu .news small{flex:none;color:#a08463;font-size:11.5px}
#exchangeMenu .order{flex:none;display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:center;padding:10px 12px;border-radius:16px;background:#fbeecb}
#exchangeMenu .order p{margin:0;font-size:13px;font-weight:700;line-height:1.4}
#exchangeMenu .order p[role=status]{grid-column:1/-1;min-height:18px;color:#1c6a58;font-weight:800}
#exchangeMenu .count{display:flex;align-items:center;gap:5px}
#exchangeMenu .count button{min-width:36px;min-height:36px;padding:0 9px;border-radius:11px;background:#fffaea;box-shadow:0 2px 0 #dfcba0;font-size:14px}
#exchangeMenu .count b{min-width:34px;text-align:center;font-size:17px;font-variant-numeric:tabular-nums}
#exchangeMenu .deal{grid-column:1/-1;display:flex;gap:8px}
#exchangeMenu .deal button{flex:1;min-height:45px;border-radius:13px;font-size:15px;color:#fffbe8}
#exchangeMenu [data-buy]{background:#c2503d;box-shadow:0 3px 0 #8a3022}
#exchangeMenu [data-sell]{background:#3a6fb0;box-shadow:0 3px 0 #254c7d}
#exchangeMenu .deal button:disabled{background:#cdbd9b;color:#5f4c37;box-shadow:0 2px 0 #b6a27b;cursor:default}
@media(max-width:620px){
 #exchangeMenu#exchangeMenu{height:94dvh;max-height:94dvh;padding:12px 11px;gap:8px}
 #exchangeMenu h2{font-size:17px}
 #exchangeMenu .floor{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);gap:9px}
 #exchangeMenu .market{gap:6px}
 #exchangeMenu .board{display:grid;grid-template-columns:1fr 1fr;align-content:start;height:23dvh;flex:none;padding:2px 3px 4px 2px;gap:5px}
 #exchangeMenu .none{grid-column:1/-1}
 #exchangeMenu .board.owned{display:flex;flex-direction:column;align-content:normal;height:23dvh}
 #exchangeMenu .board.owned button{flex:0 0 auto;height:auto}
 #exchangeMenu .portfolio-total dl{grid-template-columns:repeat(2,minmax(0,1fr))}
 #exchangeMenu .portfolio-total{padding:7px 9px}
 #exchangeMenu .holding-detail dd{font-size:13px}
 #exchangeMenu .board button{grid-template-columns:auto 1fr auto;min-height:42px;padding:3px 8px;column-gap:6px;font-size:12.8px}
 #exchangeMenu .board i{width:10px;height:10px}
 #exchangeMenu .board b{font-size:13.5px}#exchangeMenu .board small{font-size:11px}
 #exchangeMenu .order{padding:9px 10px}
}
@media(max-height:460px) and (min-width:621px){
 #exchangeMenu#exchangeMenu{padding:9px 13px;gap:6px}
 #exchangeMenu .board button{min-height:40px}
 #exchangeMenu .graph{flex:none;height:104px}
}
`
