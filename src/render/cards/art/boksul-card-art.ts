import type {Card,Suit} from '../../../world/cards/rules/standard-cards.ts'
export const colors:Record<Suit,string>={S:'#406d79',H:'#dc747d',D:'#da9a54',C:'#58937d',J:'#9176b8'}

// Original vector interpretation of the supplied Boksul character reference.
// Compact, smooth white head, drooping little ears and characteristic pout.
export function boksulCardArt(card?:Card,shadeId?:string){
 const rank=card?.rank??0,face=(rank+(card?({D:0,S:1,C:2,H:3,J:0}[card.suit]):0))%(rank<5?4:7),c=card?(card.suit==='J'?(rank===14?'#bc78b3':'#526574'):colors[card.suit]):'#dc97ac'
 const ink='#201f23',shade=shadeId&&/^[a-z0-9-]+$/.test(shadeId)?shadeId:undefined
 const fur=shade?'url(#'+shade+'-white)':'#fffcfa'
 const defs=shade?'<defs><radialGradient id="'+shade+'-white" cx="38%" cy="30%" r="76%"><stop stop-color="#ffffff"/><stop offset=".7" stop-color="#fffdfa"/><stop offset="1" stop-color="#e1e2e5"/></radialGradient></defs>':''
 const brightEye=(x:number)=>'<ellipse cx="'+x+'" cy="38.5" rx="4.6" ry="5.15" fill="'+ink+'" stroke="none"/><circle cx="'+(x-1.6)+'" cy="36.8" r="1.7" fill="white" stroke="none"/><circle cx="'+(x+2)+'" cy="40.6" r="1.05" fill="white" stroke="none"/>'
 const moods=['plain','grump','wink','happy','sleepy','wonder','teary'] as const
 const eyes=face===4?'<path d="M28 39h8M50 39h8" stroke-width="1.8" fill="none"/>':face===5?'<ellipse cx="32" cy="38.5" rx="5.2" ry="5.7" fill="'+ink+'"/><ellipse cx="54" cy="38.5" rx="5.2" ry="5.7" fill="'+ink+'"/><circle cx="30.4" cy="36" r="1.8" fill="white"/><circle cx="52.4" cy="36" r="1.8" fill="white"/>':face===1?brightEye(32)+brightEye(54):face===2?brightEye(32)+'<path d="M50 39q4-3 8 0" stroke-width="2.1" fill="none"/>':face===3?'<path d="M28 39q4-4 8 0M50 39q4-4 8 0" stroke-width="2.2" fill="none"/>':brightEye(32)+brightEye(54)
 const brows=face===1?'<path d="M27 30l7 2m18 0 7-2" stroke-width="2.3"/>':face===2?'<path d="M28 31l6-2m18 0 6 2" stroke-width="1.9"/>':'<path d="M28 30l7-1m16 0 7 1" stroke-width="1.9"/>'
 const cheeks=face===1?'<g fill="#e5a6ae" stroke="none" opacity=".55"><ellipse cx="24" cy="45" rx="4.1" ry="1.7"/><ellipse cx="62" cy="45" rx="4.1" ry="1.7"/></g><path d="M24 44l-1 1.6m4-2-1 1.6m35-1-1 1.6m4-2-1 1.6" stroke="#947979" stroke-width=".65"/>':'<path d="M25 45h.1m3-1h.1m2 2h.1m26-1h.1m3-1h.1m2 2h.1" stroke="#8e7777" stroke-width="1.55" opacity=".75"/>'
 const expression=face===6?'<path d="M56 42q-3 4.5 0 6.2q3-1.7 0-6.2Z" fill="#a0dbee" stroke-width=".8"/>':face===4?'<path d="M64 25h4l-4 4h4" stroke-width="1.2"/>':''
 const mouth='<ellipse cx="43" cy="43" rx="2.75" ry="1.4" fill="'+ink+'" stroke="none"/><path d="M37.6 46.4q2.4-2.4 5.4-.8 3-1.6 5.4.8M39.5 49q1.8.9 3.5-.3 1.7 1.2 3.5.3M40 51.5q3 1.3 6 0" stroke-width="1.55" fill="none"/>'
 const outfit='<path d="M27 55Q19 54 18 59Q17 63 23 64L25 62Q22 68 27 73Q31 76 36 74Q40 77 43 71Q46 77 51 74Q56 76 60 72Q63 68 61 62L64 64Q69 63 68 59Q67 54 59 55Z" fill="'+(rank===0||rank<5?'#f2bfd0':rank<10?({S:'#d0eaf1',H:'#f2bfd0',D:'#f5dc94',C:'#cbe3bb',J:'#e4c9ed'}[card?.suit??'H']):c)+'" stroke-width="1.65"/><path d="M40 57h6v10h-6Z" fill="#fff6ef" stroke-width="1.05"/><circle cx="43" cy="60" r="1" fill="'+c+'" stroke="none"/><circle cx="43" cy="64" r=".7" fill="'+ink+'" stroke="none"/>'
 const cap=card?.suit==='J'?'<path d="M26 16l-6-12 14 7 9-9 9 9 14-7-6 12z" fill="'+c+'" stroke-width="1.6"/><circle cx="20" cy="4" r="2.2" fill="#f5ce76" stroke-width="1"/><circle cx="66" cy="4" r="2.2" fill="#f5ce76" stroke-width="1"/>':
 rank>=11&&rank<=13?'<path d="M28 17l-4-12 12 6 7-9 7 9 12-6-4 12z" fill="#edc26b" stroke-width="1.6"/><circle cx="43" cy="12" r="2.8" fill="'+c+'" stroke-width="1"/>':
 rank>=5&&rank<=9?'<path d="M31 9Q43 0 55 9L57 15H29Z" fill="'+c+'" stroke-width="1.5"/><path d="M25 15h36" stroke-width="2.6"/>':''
 return '<svg data-boksul-mascot="white-pout" data-boksul-mood="'+moods[face]+'" aria-hidden="true" viewBox="0 0 86 77" xmlns="http://www.w3.org/2000/svg">'+defs+'<g stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round" fill="none">'+outfit+
 '<path data-boksul-ear="left" d="M12 32Q7 31 5 37Q4 42 8 41Q12 40 13 35Z" fill="'+fur+'" stroke-width="1.65"/><path data-boksul-ear="right" d="M74 32Q79 31 81 37Q82 42 78 41Q74 40 73 35Z" fill="'+fur+'" stroke-width="1.65"/>'+
 '<path data-boksul-head="true" d="M10 34C10 18 23 8 43 8C63 8 76 18 76 34C78 43 79 51 72 55C65 60 56 61 43 61C30 61 21 60 14 55C7 51 8 43 10 34Z" fill="'+fur+'" stroke-width="1.65"/>'+
 cap+brows+eyes+cheeks+expression+mouth+'</g></svg>'
}
