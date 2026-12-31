// Island map dialog markup and scoped presentation.

import {tripStyle} from './trips.ts'

export const mapMarkup=`<style>
 #isleMap{width:min(500px,95vw,max(290px,calc(94dvh - 204px)));max-width:96vw;max-height:95dvh;border:0;padding:12px;background:#fff8df;color:#23564f;border-radius:26px;box-shadow:0 6px #ddc99a,0 18px 74px #06384266}
 #isleMap::backdrop{background:#4a2f1f7a}
 #isleMap h2{font-size:20px;letter-spacing:-.045em;margin:5px 40px 13px 6px;color:#155e53}
 #isleMap canvas{width:100%;height:auto;border-radius:18px;box-shadow:0 2px 0 #ddc99a}
 #isleMap button{box-shadow:none}
 #isleMap nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:7px;margin:8px 0 0}
 #isleMap nav:empty{display:none}
 #isleMap nav .mapGroup{border:1px solid #e1d8b6;border-radius:12px;padding:5px;background:#fffdf2;min-width:0}
 #isleMap nav .mapGroup h3{font-size:11px;color:var(--ink);font-weight:900;margin:2px 3px 4px}
 #isleMap nav .mapGroup:last-child:nth-child(odd){grid-column:1/-1}
 #isleMap nav .mapGroup:last-child:nth-child(odd) .mapPlaces{grid-template-columns:repeat(2,minmax(0,1fr))}
 #isleMap .mapPlaces{display:grid;gap:2px}
 #isleMap .mapPlaces button{display:flex;align-items:center;gap:6px;justify-content:flex-start;min-width:0;min-height:27px;width:100%;padding:3px 4px;border-radius:7px;text-align:left;background:transparent;color:#31594a;font-size:11.5px;font-weight:750;line-height:1.25;letter-spacing:-.025em;word-break:keep-all}
 #isleMap .mapPlaces button span:first-child,#isleMap #islePicked strong{display:grid;place-items:center;flex:0 0 17px;height:17px;border-radius:50%;color:white;background:var(--ink);font-size:10px;font-weight:900}
 #isleMap .mapPlaces button:hover,#isleMap .mapPlaces button:focus-visible,#isleMap .mapPlaces button[aria-current=true]{background:#f2e8d0;outline-offset:1px}
 #isleMap .mapPlaces button[data-map-highlight=true]{background:rgba(255,217,125,calc(.23 + var(--map-glow,.6)*.36));box-shadow:inset 0 0 0 1px #d9a348;color:#674a24}
 #isleMap .mapPlaces button[data-map-highlight=true] span:first-child{background:#805d30;box-shadow:0 0 0 2px #f5c963,0 0 7px 4px rgba(247,205,112,var(--map-glow,.6))}
 #isleMap canvas[role=img]{touch-action:manipulation}
 #isleMap #islePicked{background:#f1ead2;border-radius:12px;display:flex;gap:7px;align-items:center;padding:7px 9px;margin-top:6px;min-height:38px;font-size:12px}
 #isleMap #islePicked span{flex:1;min-width:0;word-break:keep-all}
 #isleMap #islePicked button{background:#26705a;color:white;font-size:12px;font-weight:900;padding:6px 10px;white-space:nowrap;border-radius:9px}
 #isleMap #islePicked button:disabled{display:none}
 @media(max-width:405px){#isleMap nav{gap:5px}#isleMap .mapPlaces button{font-size:11px;min-height:28px}#isleMap nav .mapGroup{padding:3px}}
 @media(max-height:615px){#isleMap nav{max-height:145px;overflow:auto;overscroll-behavior:contain}}
 @media(max-width:600px) and (min-height:650px){
 #isleMap canvas{display:block;margin:auto;max-width:min(100%,max(250px,calc(94dvh - 500px)),78vw)}
 #isleMap nav .mapPlaces button{min-height:26px}
 #isleMap #islePicked{min-height:34px;padding:5px 8px}
 #isleMap section{gap:4px;padding-top:7px}
 #isleMap #isleFind{padding:9px 10px}
 }
 #isleClose{position:absolute;top:9px;right:10px;width:37px;height:37px;font-size:24px;background:#eddfbf;padding:0}
 #isleMap section{padding:12px 2px 0;display:grid;gap:8px;grid-template-columns:1fr auto;align-items:center}
 #isleMap p{margin:0 5px;font-size:14px;word-break:keep-all}
 #isleMap #isleCrew{display:flex;flex-wrap:wrap;justify-content:space-around;gap:5px;grid-column:1/-1;font-size:13px}
 #isleMap #isleCrew:empty{display:none}
 #isleMap #isleCrew span{white-space:nowrap}
 #isleMap output{font-size:13px;grid-column:1/-1;margin:0 5px;min-height:20px;color:#655735;word-break:keep-all}
 #isleFind{background:#126959;color:white;padding:12px 14px;font-size:14px}
 #isleFind:disabled{color:#594e3c;background:#eedeaf;cursor:default}
 #isleFind[aria-pressed=true]{background:#9c4a5b}
 @media(max-height:555px) and (min-aspect-ratio:6/5){
 #isleMap[open]{display:grid;grid-template-columns:auto min(39vw,228px);grid-template-rows:auto auto auto 1fr;width:fit-content;gap:8px}
 #isleMap #isleSheet{grid-area:1/1/5/2;width:min(50vw,calc(93dvh - 24px))}
 #isleMap nav{margin:0}
 #isleMap section{display:flex;flex-direction:column;justify-content:center;padding:0;gap:8px;text-align:center}
 #isleMap h2{font-size:16px}
 }
 #isleMap #isleCalendar{grid-column:1/-1;background:#e3d5ed;color:#573f74;min-height:35px;font-size:13px;border-radius:12px;padding:5px 12px}
 @media(min-width:720px) and (min-aspect-ratio:6/5){
 #isleMap[open]{display:grid;width:min(900px,94vw,calc(135dvh - 25px));grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);grid-template-rows:auto auto 1fr auto;gap:8px;padding:14px}
 #isleMap h2{grid-column:1/-1;font-size:20px;min-height:28px;margin:2px 180px 2px 5px}
 #isleMap #isleSheet{grid-area:2/1/5/2;width:100%;align-self:start;position:sticky;top:0}
 #isleMap #islePicked{grid-area:2/2;margin:0}
 #isleMap nav{grid-area:3/2;margin:0;max-height:none;overflow:visible;align-self:start}
 #isleMap section{grid-area:4/2;padding:3px 2px 0}
 #isleMap .mapPlaces button{font-size:12px;min-height:30px}
 }
 #isleMap #isleScale{position:absolute;top:10px;right:64px;padding:8px 12px;background:#d3ebcb;color:#194f48;font-size:13px;border-radius:20px}
 @media(max-height:555px) and (min-aspect-ratio:6/5){#isleMap #isleScale{right:auto;left:20px;top:19px}}
${tripStyle}
 @media(min-width:720px) and (min-aspect-ratio:6/5){#isleTrips{margin-top:6px;padding:6px 8px}#isleTrips .trips svg{height:23px}}
 /* Too low to hold map and islands at once: let them scroll with the list. */
 @media(max-height:700px){#isleMap #isleSheet{position:static}}
 </style><button id="isleScale"></button><h2 id="isleTitle"></h2><button id="isleClose" aria-label="섬 지도 닫기">×</button>
 <div id="isleSheet"><canvas width="720" height="720" role="img" aria-label="현재 섬과 친구들의 위치"></canvas>
 <div id="isleTrips" role="group" aria-labelledby="isleTripsName" hidden><h3 id="isleTripsName">여행 섬으로 떠나기</h3><div class="trips"></div><div class="leave" aria-live="polite" hidden><span></span><button type="button" data-alone>혼자 가기</button><button type="button" data-together>같이 가기</button></div></div></div>
 <div id="islePicked" aria-live="polite"><strong hidden></strong><span>지도 번호를 누르면 장소를 확인할 수 있어요.</span><button disabled>걸어가기</button></div><nav aria-label="걸어갈 곳 선택"></nav>
 <section><p></p><button id="isleFind"></button><p id="isleCrew"></p><output></output><button id="isleCalendar" hidden>생활 달력 · 별빛 소원</button></section>`
