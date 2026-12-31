import {letterLook} from './talk-text.ts'
// Everyone speaks from the same drop of cream: a wide upper lobe, a soft waist
// and a smaller lower one, with a leaning name tag. Only the words live inside
// it. Answers sit below as rounded blocks, so the island stays in view.
const cream='#fffaea',stone='#f3ead0',ink='#5f4636',leaf='#1f7d69',sun='#ffd66b'
const drop='M64 13C182 1 420 2 536 13C581 18 600 45 598 76C596 103 576 110 575 127C574 144 587 151 580 175C572 203 541 210 500 213C382 221 218 221 100 213C60 210 29 203 21 175C14 151 27 144 26 127C25 110 4 103 2 76C0 45 20 18 64 13Z'
const svg=(body:string,box:string)=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" preserveAspectRatio="none">'+body+'</svg>')+'")'
const blob=svg('<path fill="#d8c096" transform="translate(0 6)" d="'+drop+'"/><path fill="'+cream+'" d="'+drop+'"/>','0 0 600 226')
const marker=svg('<path fill="#f0a23a" d="M3 5Q3 1 8 1H28Q33 1 33 5Q33 9 22 19Q18 23 14 19Q3 9 3 5Z"/>','0 0 36 24')
const panels='#neighborPanel#neighborPanel.talking:not(.cottage),#guideTalk#guideTalk,#fareTalk#fareTalk,#treeTalk#treeTalk,#seedTalk#seedTalk,#earTalk#earTalk'
const talk=':is('+panels+')'
const line=talk+' :is(.neighborLine,p)'
const tag=':is(#neighborPanel#neighborPanel.talking:not(.cottage) .neighborTitle h2,#guideTalk#guideTalk #guideName,#fareTalk#fareTalk #fareName,#treeTalk#treeTalk #treeName,#seedTalk#seedTalk #seedName,#earTalk#earTalk #earName,#bottaVisit#bottaVisit h2,#teaTalk#teaTalk strong,#cottageActivity#cottageActivity .caName strong,#futureCity#futureCity .citytalk b)'
// Longer cards that carry pictures and notes keep one plain cream shape.
const cards=':is(#bottaVisit#bottaVisit,#teaTalk#teaTalk,#cottageActivity#cottageActivity .caPaper,#futureCity#futureCity .citytalk)'
export const talkLook=letterLook+`
${talk}{background:none!important;border:0!important;box-shadow:none!important;color:${ink}!important;width:min(640px,96vw)!important;max-width:96vw!important;max-height:96dvh!important;padding:0 8px 6px!important;margin:auto auto max(2.4dvh,env(safe-area-inset-bottom))!important;overflow:visible!important}
${talk}::backdrop{background:linear-gradient(transparent 58%,#2a1d1630)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
${line}{position:relative;isolation:isolate;box-sizing:border-box;margin:0 0 12px!important;padding:38px 62px 40px!important;min-height:138px;font-size:clamp(19px,2.9vw,23px)!important;font-weight:800!important;line-height:1.52!important;letter-spacing:-.02em;word-break:keep-all;text-align:left;color:${ink}!important}
${line}:before{content:"";position:absolute;inset:0;z-index:-1;background:${blob} center/100% 100% no-repeat;filter:drop-shadow(0 7px 12px #12302e38)}
${talk}[open] :is(.neighborLine,p):before{animation:talkIn .34s cubic-bezier(.34,1.56,.64,1)}
${line}:after{content:"";position:absolute;left:calc(50% - 13px);bottom:9px;width:26px;height:17px;background:${marker} center/contain no-repeat;animation:talkNext .9s ease-in-out infinite}
@keyframes talkIn{from{transform:scale(.86,.7);opacity:.2}}
@keyframes talkNext{50%{transform:translateY(4px)}}
@media(prefers-reduced-motion:reduce){${line}:before,${line}:after{animation:none!important}}
${tag}{background:${leaf};color:#fffbe8;border-radius:17px 21px 16px 20px;box-shadow:0 3px 0 #2a1d1626;text-shadow:none;font-weight:850;transform:rotate(-4deg)}
${talk}>div:first-of-type{position:absolute;z-index:2;left:34px;right:34px;top:-15px;margin:0!important;display:flex!important;align-items:flex-start!important;justify-content:space-between}
${talk} :is(#guideName,#fareName,#treeName,#seedName,#earName),#neighborPanel#neighborPanel.talking:not(.cottage) .neighborTitle h2{display:inline-block!important;width:auto;height:auto;padding:7px 19px 8px;font-size:17px;line-height:1.3;white-space:nowrap}
${talk} .neighborTitle h2:before{display:none!important}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborTitle h2{background:var(--roof)}
${talk}>div:first-of-type button{margin:0;min-height:38px;padding:7px 14px;font-size:13px;background:${stone}!important;color:${ink}}
${talk} button{border:0;border-radius:13px!important;box-shadow:0 3px 0 #2a1d162e!important;font-weight:800;transition:transform .16s cubic-bezier(.34,1.56,.64,1)}
${talk} button:active{transform:translateY(2px) scale(.98)}
${talk} button:focus-visible{outline:3px solid #f0a23a;outline-offset:2px}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborBio{position:absolute;z-index:1;margin:0;left:62px;right:62px;top:30px;font-size:12px;font-weight:700;color:#8a7359;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborLine{padding-top:56px!important}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborActions{border:0;padding:0 6px;gap:8px}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborActions button:nth-child(n){background:${cream}!important;color:${ink};min-height:42px;padding:9px 15px}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborActions .letter:nth-child(n){background:${sun}!important}
#neighborPanel#neighborPanel.talking:not(.cottage) .neighborActions .next:nth-child(n){background:${leaf}!important;color:#fffbe8}
#guideTalk#guideTalk>div:last-of-type{padding:0 6px}
#guideTalk#guideTalk>div:last-of-type button:not(:first-child){background:${cream}!important;color:${ink}}
/* Overheard friends: the whole drop is the button, and the speaker's own colour is on the tag. */
#earTalk#earTalk{cursor:pointer;outline:none!important}
#earTalk#earTalk #earName{background:var(--voice)}
#earTalk#earTalk .turn{align-self:flex-end;padding:3px 11px;border-radius:12px;background:${stone};color:#8a7359;font-size:12px;font-weight:750}
#earTalk#earTalk .pages{display:flex;flex-wrap:wrap;gap:8px;padding:0 6px}
#earTalk#earTalk .pages button{flex:1 1 auto;background:${cream}!important;color:${ink};min-height:42px;padding:8px 15px;font-size:14px}
#earTalk#earTalk .pages .on{background:${leaf}!important;color:#fffbe8}
#earTalk#earTalk .pages .more{background:${sun}!important}
.pages .back:disabled,.neighborActions .back:disabled,#guideTalk .back:disabled{opacity:.45}
${cards}{background:${cream}!important;color:${ink}!important;border:0!important;border-radius:62px 58px 66px 56px/52px 58px 50px 60px!important;box-shadow:0 5px 0 #d8c096,0 18px 44px #12302e4d!important}
#bottaVisit#bottaVisit{width:min(560px,94vw);padding:18px 34px 22px;overflow:visible}
#bottaVisit#bottaVisit .clapper{margin-top:-36px}
#bottaVisit#bottaVisit h2{padding:9px 20px;font-size:17px}
#bottaVisit#bottaVisit .clapper button{margin-top:36px;background:${stone}}
#bottaVisit#bottaVisit p{font-size:17px;font-weight:700}
#bottaVisit#bottaVisit .picks button[aria-pressed=true]{background:${sun};color:${ink}}
#teaTalk#teaTalk button,#cottageActivity#cottageActivity button,#bottaVisit#bottaVisit button{border-radius:13px;box-shadow:0 3px 0 #2a1d1622}
#teaTalk#teaTalk div button:not(:first-child){background:${stone};color:${ink}}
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
#chatPanel#chatPanel button{box-shadow:none;border-radius:14px}
@media(max-width:560px){${line}{padding:34px 34px 36px!important;min-height:122px;font-size:18px!important}${talk}>div:first-of-type{left:20px;right:20px}#neighborPanel#neighborPanel.talking:not(.cottage) .neighborBio{left:34px;right:34px;top:30px;font-size:11px}#neighborPanel#neighborPanel.talking:not(.cottage) .neighborLine{padding-top:54px!important}#neighborPanel#neighborPanel.talking:not(.cottage) .neighborActions button:nth-child(n){flex:1 0 30%;font-size:13px;padding:8px 6px}#futureCity#futureCity .citytalk{padding:18px 24px;font-size:16px}}
@media(max-height:490px){${line}{padding-block:26px 28px!important;min-height:92px;font-size:17px!important;margin-bottom:7px!important}#neighborPanel#neighborPanel.talking:not(.cottage) .neighborLine{padding-top:46px!important}}
`
