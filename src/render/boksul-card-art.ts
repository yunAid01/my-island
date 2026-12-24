import type {Card,Suit} from '../world/standard-cards.ts'
export const colors:Record<Suit,string>={S:'#406d79',H:'#dc747d',D:'#da9a54',C:'#58937d',J:'#9176b8'}
// Original Boksul mascot artwork only; every card, including backs and
// numbered cards, keeps this face and changes accessory/expressions.
export function boksulCardArt(card?:Card){
 const rank=card?.rank??0,c=card?(card.suit==='J'?(card.rank===14?'#bc78b3':'#526574'):colors[card.suit]):'#569b8c',face=rank%4
 const eyes=face===1?'<path d="M27 42q5-7 10 0m12 0q5-7 10 0" fill="none" stroke="#654d46" stroke-width="3" stroke-linecap="round"/>':
  face===2?'<path d="M27 43l9-2m14 1q5-5 10 0" fill="none" stroke="#654d46" stroke-width="3" stroke-linecap="round"/>':
  '<ellipse cx="32" cy="42" rx="3.3" ry="4" fill="#654d46"/><ellipse cx="54" cy="42" rx="3.3" ry="4" fill="#654d46"/>'
 const mouth=face===3?'<path d="M36 55q7 12 14 0" fill="#db8a8c" stroke="#654d46" stroke-width="2"/>':'<path d="M43 51v3m0 0q-5 7-10 0m10 0q5 7 10 0" fill="none" stroke="#654d46" stroke-linecap="round" stroke-width="2"/>'
 const cap=card?.suit==='J'?'<path d="M24 25l-9-17 19 9L43 2l9 15 19-9-9 17z" fill="'+c+'" stroke="#715d70" stroke-width="2"/><circle cx="15" cy="8" r="3" fill="#fbd881"/><circle cx="71" cy="8" r="3" fill="#fbd881"/>':
  rank>=11&&rank<=13?'<path d="M26 24l-4-15 13 8 8-13 8 13 13-8-4 15z" fill="#f5c95e" stroke="#b3803e" stroke-width="2"/><circle cx="43" cy="15" r="3" fill="'+c+'"/>':
  '<path d="M43 26l-13-8v13zm0 0l13-8v13z" fill="'+c+'" stroke="#fff4dc" stroke-width="1.5"/><circle cx="43" cy="26" r="4" fill="#f5d58c"/>'
 return '<svg aria-hidden="true" viewBox="0 0 86 77" xmlns="http://www.w3.org/2000/svg"><ellipse cx="19" cy="40" rx="11" ry="23" fill="#cda982" transform="rotate(17 19 40)"/><ellipse cx="67" cy="40" rx="11" ry="23" fill="#cda982" transform="rotate(-17 67 40)"/><path d="M15 42Q12 33 21 28Q21 19 33 20Q43 12 54 20Q67 19 67 30Q76 34 72 45Q77 59 63 64Q55 73 43 68Q30 73 22 64Q9 60 15 42" fill="#fff2d5" stroke="#ccac86" stroke-width="2"/>'+cap+'<ellipse cx="24" cy="51" rx="6" ry="3" fill="#efacaa"/><ellipse cx="62" cy="51" rx="6" ry="3" fill="#efacaa"/>'+eyes+'<ellipse cx="43" cy="50" rx="5" ry="3.7" fill="#654d46"/>'+mouth+'</svg>'
}
