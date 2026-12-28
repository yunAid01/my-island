import type {Card,Suit} from '../../../world/cards/rules/playing-cards.ts'
export const colors:Record<Suit,string>={S:'#406d79',H:'#dc747d',D:'#da9a54',C:'#58937d',J:'#9176b8'}

// 복슬이 traced line for line from the owner's drawing (the big hug in
// references/characters/kkuik-sheet.webp), in that drawing's own coordinates:
// domed white head, looped ears, huge wet eyes, cross brows and coral lips.
const ink='#111',moods=['plain','grump','wink','happy','sleepy','wonder','teary'] as const
const headPath='M342 410C342 262 430 170 520 110C600 62 700 45 790 45C880 46 960 66 1030 112C1095 172 1130 250 1132 330C1134 380 1128 400 1142 440C1172 530 1150 620 1080 668C1020 706 880 720 750 718C640 716 560 702 480 684C380 656 322 590 326 500C328 460 342 440 342 410Z'
const wet=(x:number,y:number)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="80" ry="76" fill="'+ink+'"/><g fill="#fff" stroke="none"><ellipse cx="'+(x-18)+'" cy="'+(y-31)+'" rx="33" ry="22" transform="rotate(-24 '+(x-18)+' '+(y-31)+')"/><ellipse cx="'+(x+32)+'" cy="'+(y+12)+'" rx="15" ry="14"/><ellipse cx="'+(x-34)+'" cy="'+(y+33)+'" rx="16" ry="13"/></g>'
const smile=(x:number)=>'<path d="M'+(x-66)+' 418Q'+x+' 330 '+(x+66)+' 418"/>'
const doze=(x:number)=>'<path d="M'+(x-66)+' 392Q'+x+' 432 '+(x+66)+' 392"/>'
export function boksulCardArt(card?:Card,shadeId?:string){
 const rank=card?.rank??0,mood=(rank+(card?({D:0,S:1,C:2,H:3,J:0}[card.suit]):0))%7
 const shade=shadeId&&/^[a-z0-9-]+$/.test(shadeId)?shadeId:undefined,fur=shade?'url(#'+shade+'-white)':'#fffcfa'
 const defs=shade?'<defs><radialGradient id="'+shade+'-white" cx="38%" cy="30%" r="76%"><stop stop-color="#ffffff"/><stop offset=".7" stop-color="#fffdfa"/><stop offset="1" stop-color="#e1e2e5"/></radialGradient></defs>':''
 const eyes=mood===3?smile(560)+smile(820):mood===2?wet(560,395)+smile(820):mood===4?doze(560)+doze(820):wet(560,395)+wet(820,390)
 // Cross brows are his everyday face; worry and wonder lift them.
 const brows=mood===5||mood===6?'<path d="M512 292L606 248M776 246L906 290"/>':'<path d="M512 246L606 302M774 295L908 240"/>'
 const extra=mood===6?'<path d="M900 440Q858 500 900 520Q942 500 900 440Z" fill="#a0dbee"/>':mood===4?'<path d="M1010 150h70l-70 66h70" stroke-width="16"/>':mood===1?'<path d="M1032 338q12 34 26 4M1034 400q14 24 32 2" stroke-width="11"/>':''
 const clothes=card?.suit==='J'?'#e9d2f1':'#ffdadd'
 const body='<g transform="translate(148 214) scale(.8 .69)"><path d="M430 660C372 720 318 800 316 872C318 926 372 930 398 890C376 980 392 1060 452 1098C520 1130 566 1112 590 1086C690 1076 790 1078 884 1088C914 1120 966 1130 1026 1098C1086 1052 1098 980 1078 890C1106 930 1160 924 1160 872C1158 800 1104 720 1046 660Z" fill="'+clothes+'"/>'+
  '<path d="M676 700Q662 780 668 822Q672 862 718 862H766Q800 860 804 822Q812 760 810 700" fill="'+clothes+'"/><circle cx="738" cy="756" r="17"/><circle cx="736" cy="816" r="17"/></g>'
 return '<svg data-boksul-mascot="white-pout" data-boksul-mood="'+moods[mood]+'" aria-hidden="true" viewBox="0 0 86 82" xmlns="http://www.w3.org/2000/svg">'+defs+
  '<g transform="translate(-17.6 -1) scale(.0822)" stroke="'+ink+'" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" fill="none">'+body+
  '<path data-boksul-ear="left" d="M384 272C350 240 280 244 252 286C230 320 232 346 262 346C300 342 306 288 376 288Z" fill="'+fur+'"/><path data-boksul-ear="right" d="M1122 248C1150 226 1204 236 1228 280C1246 318 1242 344 1214 344C1180 336 1186 296 1130 280Z" fill="'+fur+'"/>'+
  '<path data-boksul-head="true" d="'+headPath+'" fill="'+fur+'"/>'+brows+eyes+extra+
  '<path d="M556 516Q606 470 680 470Q756 474 800 522"/><ellipse cx="680" cy="505" rx="29" ry="18" fill="'+ink+'" stroke="none"/>'+
  '<path d="M588 562Q640 540 672 562Q720 536 768 552Q800 570 796 596Q786 626 740 624Q700 618 640 636Q590 634 570 606Q562 578 588 562Z" fill="#fd8b82" stroke="none"/><path d="M592 560Q630 542 670 564Q710 540 768 552M592 622Q612 642 652 632Q700 618 738 626Q766 624 784 608M632 592Q672 594 712 588" stroke-width="12"/>'+
  '</g></svg>'
}
