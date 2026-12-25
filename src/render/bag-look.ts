import {talkLook} from './talk-look.ts'
// Every ordinary menu wears the look of the bag: one soft cream pebble without
// ruled frames, raised card buttons in three colours and rows that
// sit on it like stones. Rooms that fill the screen keep their own stage.
export const bagMenus=['isleMap','chart','neighborPanel','questPages','graphicsPanel','avatarPicker','garage','islandTale','baitShop','playMenu','lifeCalendar',
 'together','mailDirections','nurseryMenu','barbecueMenu','tailorMenu','snackTray','pantry','carpoolPanel','travelMenus','parkCard','watercraftShop',
 'whaleCollection','bottaVisit','standardCardRoom','gostopRoom','onlineCardRoom','fairTable','postOffice','highStreet','studio'] as const
const shell='html body dialog:is('+bagMenus.map(id=>'#'+id).join()+'):not(.at-table)'
const cream='#fffaea',stone='#f3ead0',ink='#5f4636',leaf='#1f7d69',sun='#ffd66b'
export const bagLook=talkLook+`
${shell}{background:${cream};color:${ink};border:0;border-radius:44px;box-shadow:0 5px 0 #d8c096,0 24px 60px #12302e66}
${shell}::backdrop{background:#2a1d1638;backdrop-filter:none;-webkit-backdrop-filter:none}
${shell}[open]{animation:bagOpen .26s cubic-bezier(.25,1.45,.5,1)}
@keyframes bagOpen{from{scale:.93;translate:0 14px;opacity:0}}
${shell} :is(h2,h3){color:${ink};letter-spacing:-.04em}
${shell} :is(button,select){border:0;box-shadow:0 2px 0 #5f463640;border-radius:13px;min-height:44px;min-width:44px}
${shell} select{background:#fffdf4;color:${ink};box-shadow:inset 0 0 0 3px #f3e6c5}
/* The map: a round window onto the island, places as pebbles. */
#isleMap#isleMap{padding:18px 20px 20px}
#isleMap#isleMap #isleTitle{padding-left:14px}
#isleMap#isleMap canvas{border-radius:36px}
#isleMap#isleMap nav button{border-radius:14px!important}
#isleMap#isleMap :is(#isleClose,#isleScale,#isleCalendar){background:${stone};color:${ink};border-radius:13px;min-height:44px}
#chart#chart{border:0;overflow:hidden}
#chart#chart#chart h2{color:#fff9df}
#chart#chart .ocean{border-radius:0 0 46% 46%/0 0 9% 9%}
#chart#chart #ferryPark{border:0}
#chart#chart #board{background:${leaf}}
#chart#chart :is(#look,#single,#cityTrain){background:${stone};color:${ink}}
/* Neighbours and vehicles: one stone each instead of ruled lines. */
#neighborPanel#neighborPanel{padding:20px 22px}
#neighborPanel#neighborPanel .neighborTitle{border:0;padding:0 10px 6px}
#neighborPanel#neighborPanel .neighborList li{border:0;margin:0 0 8px;padding:9px 12px 9px calc(var(--picture) + 18px);border-radius:30px;background:#fffdf4;box-shadow:inset 0 0 0 3px #f3e6c5}
#neighborPanel#neighborPanel .neighborList strong:before{left:9px}
#neighborPanel#neighborPanel>p{border:0}
#neighborPanel#neighborPanel .visit{background:${leaf};color:#fffbe8}
#neighborPanel#neighborPanel .visitHome{background:${sun};color:${ink}}
#neighborPanel#neighborPanel :is(.close,.visitBotta,.bottaNeighbor){min-height:44px;background:${stone};color:${ink}}
#garage#garage{padding:20px 22px}
#garage#garage .top{padding:0 8px}
#garage#garage section button{padding-inline:9px;letter-spacing:-.05em}
#garage#garage :is(section button,small),#baitShop#baitShop button{white-space:nowrap}
#garage#garage section{border:0;border-radius:32px;background:#fffdf4;box-shadow:inset 0 0 0 3px #f3e6c5;padding:4px 14px 4px 16px}
#garage#garage section.riding{background:#e3f4df;box-shadow:inset 0 0 0 3px #a9d3ae}
#garage#garage section svg{width:92px;height:92px}#garage#garage .confirm svg{width:150px;height:150px}
@media(max-width:480px){#garage#garage section{padding:4px 10px;gap:8px}#garage#garage section svg{width:70px;height:70px}#garage#garage section :is(button,small){white-space:normal;word-break:keep-all}#garage#garage section button:disabled{width:74px}}
/* Request notebook: the green cover becomes a heading on the same paper. */
#questPages#questPages{padding:8px 8px 10px}
#questPages#questPages .cover{background:none;border:0;box-shadow:none;color:${ink};padding:16px 24px 8px}
#questPages#questPages .cover :is(h2,p){color:${ink};text-shadow:none}
#questPages#questPages .cover button{background:${stone};color:${ink}}
#questPages#questPages #questTales{background:${leaf}!important;color:#fffbe8;border-radius:13px;box-shadow:0 2px 0 #125445}
#questPages#questPages .sheets{background:#fffdf4;border-radius:38px;margin:8px 12px;box-shadow:inset 0 0 0 3px #f3e6c5}
#questPages#questPages .sheets::before,#questPages#questPages .sheets::after{display:none}
#questPages#questPages .sheets h3{color:#fffbe8}
#questPages#questPages .sheets .done h3{color:#604125}
#questPages#questPages .parts button{border-radius:13px;background:${stone};color:#7a5f49;box-shadow:none}
#questPages#questPages .parts button[aria-current=true]{background:${leaf};color:#fffbe8}
#questPages#questPages .nextStop{background:none;border:0;color:#8a7359;text-align:center}
#avatarPicker#avatarPicker{padding:18px 24px}
#avatarPicker#avatarPicker .title{padding:0 8px}
#avatarPicker#avatarPicker .title>svg{width:46px;height:46px;flex:none}
#avatarPicker#avatarPicker .title button{background:${stone};color:${ink}}
#avatarPicker#avatarPicker .mirror{border-radius:44% 44% 38% 38%/30% 30% 24% 24%}
#avatarPicker#avatarPicker .roster button{border-radius:14px}
#avatarPicker#avatarPicker .roster button[aria-pressed=true]{box-shadow:inset 0 0 0 4px ${leaf}}
#avatarPicker#avatarPicker .mirror>button{top:22px;right:26px}
#avatarPicker#avatarPicker .bar{border-top:2px dotted #eadcb9}
#islandTale#islandTale{padding:20px 24px}
#islandTale#islandTale .heading{padding:0 8px}
#islandTale#islandTale .tabs button{background:${stone};color:#7a5f49;border-radius:13px}
#islandTale#islandTale .tabs button[aria-pressed=true]{background:${leaf};color:#fffbe8}
#islandTale#islandTale .heading button{background:${stone};color:${ink}}
#islandTale#islandTale article{background:#fffdf4;border-radius:36px;box-shadow:inset 0 0 0 3px #f3e6c5;padding:18px 24px}
/* The stall: goods on their own stones, prices as raised cards. */
#baitShop#baitShop{padding:14px 18px 18px}
#baitShop#baitShop{width:min(600px,95vw)}
#baitShop#baitShop>div{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr));gap:10px;align-items:stretch}
#baitShop#baitShop>div>:is(.title,p,nav,h3){grid-column:1/-1;margin:0}
#baitShop#baitShop h3{scroll-margin-top:136px;padding:12px 10px 0;font-size:17px;color:#1c6a58}
#baitShop#baitShop nav{position:sticky;top:62px;z-index:2;display:flex;gap:7px;padding:4px 4px 9px;overflow-x:auto;scrollbar-width:none;background:${cream}}
#baitShop#baitShop nav button{flex:none;background:${stone};color:${ink};box-shadow:0 2px 0 #dcc69a}
#baitShop#baitShop section:not(.title){justify-content:center;align-content:space-between;border:0;margin:0;padding:12px 10px 14px;border-radius:32px;background:#fffdf4;box-shadow:inset 0 0 0 3px #f3e6c5}
#baitShop#baitShop section:not(.title)>:is(svg,.gearSprite){width:88px;height:88px;border:9px solid #f7ecd0;border-radius:50%;background-color:#f7ecd0;background-origin:padding-box;background-clip:padding-box;box-sizing:content-box;box-shadow:0 0 0 1px #f7ecd0}
#baitShop#baitShop section:not(.title) strong{flex:1 0 100%;text-align:center;line-height:1.35}
#baitShop#baitShop section:not(.title) small{color:#8a6f55;line-height:1.45;word-break:keep-all}
#baitShop#baitShop section:not(.title) button{flex:1 0 auto;padding-inline:8px}
#baitShop#baitShop .title{border:0;background:${cream};padding:8px 10px}
#baitShop#baitShop .title button{background:${stone};color:${ink}}
#graphicsPanel#graphicsPanel{padding:26px 30px!important;border:0!important;border-radius:44px!important;background:${cream}!important}
#graphicsPanel#graphicsPanel button{background:${leaf};color:#fffbe8}
/* Things to do: raised tiles, two by two. */
#playMenu#playMenu{padding:24px 22px 20px;width:min(560px,94vw)}
#playMenu#playMenu section{grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:10px}
#playMenu#playMenu section button:nth-child(n){grid-column:auto;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px 10px;font-size:14px;line-height:1.3;word-break:keep-all}
#playMenu#playMenu section button[hidden]{display:none}
#playMenu#playMenu section svg{width:72px;height:72px}
#playMenu#playMenu section button:nth-child(n){border-radius:14px;box-shadow:0 3px 0 #dcc69a;border:0;background:${stone};color:${ink};min-height:58px}
#playMenu#playMenu section [id^=visit]:nth-child(n){background:#dcefdc;color:#1c5e4e;box-shadow:0 3px 0 #a9cdb0}
#playMenu#playMenu section .duet:nth-child(n){background:#ffe3c9;color:${ink};box-shadow:0 3px 0 #e5b58d}
#playMenu#playMenu>button{background:${stone};color:${ink}}
${shell} button:focus-visible{outline:3px solid #e96c46;outline-offset:2px}
${shell} button:disabled{opacity:.62}
@media(max-width:560px){${shell}{border-radius:36px}#isleMap#isleMap{padding:14px}#isleMap#isleMap canvas{border-radius:28px}#neighborPanel#neighborPanel,#garage#garage,#islandTale#islandTale,#avatarPicker#avatarPicker{padding:16px 14px}#baitShop#baitShop{padding:12px 12px 16px}}
/* Scrolling down a page lets each card float up as it comes into view. Browsers
   without scroll timelines simply show everything. */
@supports(animation-timeline:view()){@media(prefers-reduced-motion:no-preference){
 :is(#questPages .sheets :is(article,.life-track-entry,li),#fishBook :is(.fishGrid article,.wildBasket,.animalKit,.harborBook,.stamp),#studio article>div,#baitShop section:not(.title),#garage section,#neighborPanel .neighborList li){animation:floatUp linear both;animation-timeline:view();animation-range:entry 0% entry 95%}
}}
@keyframes floatUp{from{opacity:.15;translate:0 26px;scale:.93}}
@media(prefers-reduced-motion:reduce){${shell}[open]{animation:none}}
`
