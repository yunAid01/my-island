import type {Card,Suit} from '../../../world/cards/rules/playing-cards.ts'
import {doze,earPaths,headPath,ink,pout,smile,wet} from '../../icons/boksul-face.ts'
export const colors:Record<Suit,string>={S:'#406d79',H:'#dc747d',D:'#da9a54',C:'#58937d',J:'#9176b8'}

// 복슬이 traced line for line from the owner's drawing (the big hug in
// references/characters/kkuik-sheet.webp), in that drawing's own coordinates:
// domed white head, looped ears, huge wet eyes, cross brows and coral lips.
const moods=['plain','grump','wink','happy','sleepy','wonder','teary'] as const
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
  '<path data-boksul-ear="left" d="'+earPaths.left+'" fill="'+fur+'"/><path data-boksul-ear="right" d="'+earPaths.right+'" fill="'+fur+'"/>'+
  '<path data-boksul-head="true" d="'+headPath+'" fill="'+fur+'"/>'+brows+eyes+extra+
  '<path d="M556 516Q606 470 680 470Q756 474 800 522"/><ellipse cx="680" cy="505" rx="29" ry="18" fill="'+ink+'" stroke="none"/>'+
  '<path d="'+pout+'" fill="#fd8b82" stroke="none"/><path d="M592 560Q630 542 670 564Q710 540 768 552M592 622Q612 642 652 632Q700 618 738 626Q766 624 784 608M632 592Q672 594 712 588" stroke-width="12"/>'+
  '</g></svg>'
}
