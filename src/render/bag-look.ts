// Every ordinary menu wears the look of the bag: one soft cream pebble without
// ruled frames, round doors out, pill buttons in three colours and rows that
// sit on it like stones. Rooms that fill the screen keep their own stage.
export const bagMenus=['isleMap','chart','neighborPanel','questPages','graphicsPanel','avatarPicker','garage','islandTale','baitShop','playMenu','lifeCalendar',
 'together','mailDirections','nurseryMenu','barbecueMenu','tailorMenu','snackTray','pantry','carpoolPanel','travelMenus','parkCard','watercraftShop',
 'whaleCollection','bottaVisit','standardCardRoom','gostopRoom','onlineCardRoom','fairTable','postOffice','highStreet','studio'] as const
const shell='html body dialog:is('+bagMenus.map(id=>'#'+id).join()+'):not(.at-table)'
const cream='#fffaea',stone='#f3ead0',ink='#5f4636',leaf='#1f7d69',sun='#ffd66b'
// Whoever speaks does it from the same pebble: a name tag leaning on the rim,
// large quiet words, and answers as pills.
const talk=':is(#neighborPanel#neighborPanel.talking:not(.cottage),#guideTalk#guideTalk,#fareTalk#fareTalk,#treeTalk#treeTalk,#bottaVisit#bottaVisit,#teaTalk#teaTalk,#cottageActivity#cottageActivity .caPaper,#futureCity#futureCity .citytalk)'
const tag=':is(#neighborPanel#neighborPanel.talking:not(.cottage) .neighborTitle h2,#guideTalk#guideTalk #guideName,#fareTalk#fareTalk #fareName,#treeTalk#treeTalk #treeName,#bottaVisit#bottaVisit h2,#teaTalk#teaTalk strong,#cottageActivity#cottageActivity .caName strong,#futureCity#futureCity .citytalk b)'
const talkLook=`
${talk}{background:${cream}!important;color:${ink}!important;border:0!important;border-radius:62px 58px 66px 56px/52px 58px 50px 60px!important;box-shadow:0 5px 0 #d8c096,0 18px 44px #12302e4d!important}
${tag}{background:${leaf};color:#fffbe8;border-radius:22px;box-shadow:none;text-shadow:none;font-weight:850;transform:rotate(-3deg)}
#neighborPanel#neighborPanel.talking:not(.cottage){width:min(600px,94vw);padding:16px 38px 24px;overflow:visible}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborTitle{padding:0;margin-top:-38px}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborTitle h2{background:var(--roof);height:46px;font-size:19px;padding-right:22px}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborTitle .close{margin-top:34px}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborBio{margin-top:2px;color:#8a7359}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborActions{border:0;padding-top:2px}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborActions button:nth-child(n){background:${stone}!important;color:${ink};border-radius:22px;padding:9px 16px}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborActions .letter:nth-child(n){background:${sun}!important}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborActions .next:nth-child(n){background:${leaf}!important;color:#fffbe8}
#neighborPanel#neighborPanel::backdrop,#guideTalk#guideTalk::backdrop,#fareTalk#fareTalk::backdrop{background:linear-gradient(transparent 50%,#2a1d1638);backdrop-filter:none}
#guideTalk#guideTalk,#fareTalk#fareTalk{width:min(560px,94vw)!important;padding:18px 34px 24px!important;overflow:visible!important}
#guideTalk#guideTalk>div:first-of-type,#fareTalk#fareTalk>div:first-of-type{margin-top:-36px}
#guideTalk#guideTalk #guideName,#fareTalk#fareTalk #fareName,#treeTalk#treeTalk #treeName{display:inline-block;padding:9px 20px;font-size:17px}
#guideTalk#guideTalk>div:first-of-type button{margin-top:36px}
#guideTalk#guideTalk p,#fareTalk#fareTalk p{font-size:clamp(16px,2.6vw,19px);font-weight:700}
#guideTalk#guideTalk button{border:0;border-radius:22px;box-shadow:none}
#guideTalk#guideTalk>div:last-of-type button:not(:first-child){background:${stone}!important;color:${ink}}
#bottaVisit#bottaVisit{width:min(560px,94vw);padding:18px 34px 22px;overflow:visible}
#bottaVisit#bottaVisit .clapper{margin-top:-36px}
#bottaVisit#bottaVisit h2{padding:9px 20px;font-size:17px}
#bottaVisit#bottaVisit .clapper button{margin-top:36px;background:${stone}}
#bottaVisit#bottaVisit p{font-size:17px;font-weight:700}
#bottaVisit#bottaVisit .picks button[aria-pressed=true]{background:${sun};color:${ink}}
#teaTalk#teaTalk button{border-radius:22px;box-shadow:none}
#teaTalk#teaTalk div button:not(:first-child){background:${stone};color:${ink}}
#cottageActivity#cottageActivity button{border-radius:22px;box-shadow:none}
#cottageActivity#cottageActivity .caName strong{background:var(--caInk)}
#futureCity#futureCity .citytalk{padding:20px 34px;font-size:17px;font-weight:700}
#futureCity#futureCity .citytalk b{position:absolute;top:-17px;left:30px;margin:0;padding:6px 18px;font-size:15px}
/* A few words over someone's head: the same cream, a small pebble with a soft tail. */
#game .speech{background:${cream};color:${ink};border-radius:30px 28px 32px 27px/27px 30px 26px 31px;padding:11px 20px 12px;font-weight:650;filter:drop-shadow(0 3px 0 #d8c096) drop-shadow(0 7px 9px #12302e30)}
#game .speech strong{display:inline-block;background:var(--ink);color:#fffbe8;border-radius:14px;padding:2px 11px;margin:-20px 0 3px -8px;position:relative;top:-7px;transform:rotate(-3deg)}
#game .speech:after{bottom:-10px;border:0;width:20px;height:14px;background:${cream};clip-path:path('M0 0H20Q12 4 11 13Q10 15 8 13Q7 5 0 0Z')}
/* The conversation log: letters on the same paper. */
#chatPanel#chatPanel{background:${cream};color:${ink};border:0;border-radius:46px;box-shadow:0 5px 0 #d8c096,0 24px 60px #12302e66;padding:18px 20px 16px}
#chatPanel#chatPanel::backdrop{background:#2a1d1638;backdrop-filter:none}
#chatPanel#chatPanel ol{background:#fffdf4;border-radius:32px;box-shadow:inset 0 0 0 3px #f3e6c5;padding:14px}
#chatPanel#chatPanel li{border-radius:8px 24px 24px}
#chatPanel#chatPanel li.mine{border-radius:24px 8px 24px 24px}
#chatPanel#chatPanel input{border:0;border-radius:24px;background:#fffdf4;box-shadow:inset 0 0 0 3px #f3e6c5}
#chatPanel#chatPanel button{box-shadow:none;border-radius:22px}
@media(max-width:560px){#neighborPanel#neighborPanel.talking:not(.cottage){padding:14px 22px 20px}#guideTalk#guideTalk{padding:16px 22px 20px!important}#futureCity#futureCity .citytalk{padding:18px 24px;font-size:16px}}
@media(max-height:490px){#neighborPanel#neighborPanel.talking:not(.cottage){padding-block:10px 12px}}
`
export const bagLook=talkLook+`
${shell}{background:${cream};color:${ink};border:0;border-radius:44px;box-shadow:0 5px 0 #d8c096,0 24px 60px #12302e66}
${shell}::backdrop{background:#2a1d1638;backdrop-filter:none;-webkit-backdrop-filter:none}
${shell}[open]{animation:bagOpen .26s cubic-bezier(.25,1.45,.5,1)}
@keyframes bagOpen{from{scale:.93;translate:0 14px;opacity:0}}
${shell} :is(h2,h3){color:${ink};letter-spacing:-.04em}
${shell} :is(button,select){border:0;box-shadow:none;border-radius:22px}
${shell} select{background:#fffdf4;color:${ink};box-shadow:inset 0 0 0 3px #f3e6c5}
/* The map: a round window onto the island, places as pebbles. */
#isleMap#isleMap{padding:18px 20px 20px}
#isleMap#isleMap #isleTitle{padding-left:14px}
#isleMap#isleMap canvas{border-radius:36px}
#isleMap#isleMap nav button{border-radius:20px!important}
#isleMap#isleMap :is(#isleClose,#isleScale){background:${stone};color:${ink}}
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
#neighborPanel#neighborPanel :is(.close,.visitBotta,.bottaNeighbor){background:${stone};color:${ink}}
#garage#garage{padding:20px 22px}
#garage#garage .top{padding:0 8px}
#garage#garage :is(section button,small),#baitShop#baitShop button{white-space:nowrap}
#garage#garage section{border:0;border-radius:32px;background:#fffdf4;box-shadow:inset 0 0 0 3px #f3e6c5;padding-inline:18px 12px}
/* Request notebook: the green cover becomes a heading on the same paper. */
#questPages#questPages{padding:8px 8px 10px}
#questPages#questPages .cover{background:none;border:0;box-shadow:none;color:${ink};padding:16px 24px 8px}
#questPages#questPages .cover :is(h2,p){color:${ink};text-shadow:none}
#questPages#questPages .cover button{background:${stone};color:${ink}}
#questPages#questPages #questTales{background:${leaf}!important;color:#fffbe8;border-radius:24px;box-shadow:none}
#questPages#questPages .sheets{background:#fffdf4;border-radius:38px;margin:8px 12px;box-shadow:inset 0 0 0 3px #f3e6c5}
#questPages#questPages .sheets::before,#questPages#questPages .sheets::after{display:none}
#questPages#questPages .life-evaluation{border:0;box-shadow:none;border-radius:26px;background:${stone}}
#questPages#questPages .nextStop{background:none;border:0;color:#8a7359;text-align:center}
#avatarPicker#avatarPicker{padding:18px 24px}
#avatarPicker#avatarPicker .title{padding:0 8px}
#avatarPicker#avatarPicker .title button{background:${stone};color:${ink}}
#avatarPicker#avatarPicker .mirror{border-radius:44% 44% 38% 38%/30% 30% 24% 24%}
#avatarPicker#avatarPicker .roster button{border-radius:34px}
#avatarPicker#avatarPicker .roster button[aria-pressed=true]{box-shadow:inset 0 0 0 4px ${leaf}}
#avatarPicker#avatarPicker .mirror>button{top:22px;right:26px}
#avatarPicker#avatarPicker .bar{border-top:2px dotted #eadcb9}
#islandTale#islandTale{padding:20px 24px}
#islandTale#islandTale .heading{padding:0 8px}
#islandTale#islandTale .tabs button{background:${stone};color:#7a5f49;border-radius:20px}
#islandTale#islandTale .tabs button[aria-pressed=true]{background:${leaf};color:#fffbe8}
#islandTale#islandTale .heading button{background:${stone};color:${ink}}
#islandTale#islandTale article{background:#fffdf4;border-radius:36px;box-shadow:inset 0 0 0 3px #f3e6c5;padding:18px 24px}
/* The stall: goods on their own stones, prices as pills. */
#baitShop#baitShop{padding:14px 18px 18px}
#baitShop#baitShop section:not(.title){border:0;margin:0 0 8px;padding:9px 12px 9px 14px;border-radius:30px;background:#fffdf4;box-shadow:inset 0 0 0 3px #f3e6c5}
#baitShop#baitShop .title{border:0;background:${cream};padding:8px 10px}
#baitShop#baitShop .title button{background:${stone};color:${ink}}
#graphicsPanel#graphicsPanel{padding:26px 30px!important;border:0!important;border-radius:44px!important;background:${cream}!important}
#graphicsPanel#graphicsPanel button{background:${leaf};color:#fffbe8}
/* Things to do: round tiles, two by two. */
#playMenu#playMenu{padding:24px 22px 20px;width:min(430px,94vw)}
#playMenu#playMenu section button:nth-child(n){border-radius:30px;box-shadow:none;border:0;background:${stone};color:${ink};min-height:58px}
#playMenu#playMenu section :is(#visitStage,#visitPark,#visitBarbecue):nth-child(n){background:${leaf};color:#fffbe8}
#playMenu#playMenu section .duet:nth-child(n){background:#ffe3c9;color:${ink}}
#playMenu#playMenu>button{background:${stone};color:${ink}}
${shell} button:focus-visible{outline:3px solid #e96c46;outline-offset:2px}
${shell} button:disabled{opacity:.62}
@media(max-width:560px){${shell}{border-radius:36px}#isleMap#isleMap{padding:14px}#isleMap#isleMap canvas{border-radius:28px}#neighborPanel#neighborPanel,#garage#garage,#islandTale#islandTale,#avatarPicker#avatarPicker{padding:16px 14px}#baitShop#baitShop{padding:12px 12px 16px}}
@media(prefers-reduced-motion:reduce){${shell}[open]{animation:none}}
`
