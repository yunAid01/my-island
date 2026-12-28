import type {Card} from '../../../world/cards/rules/playing-cards.ts'
import {boksulCardArt,colors} from './boksul-card-art.ts'

// Our island pets as ink drawings, in the same line and frame as the white
// Boksul face: grey curly 곱슬이, the little tiger and the corgi 와와.
export type CardPet='boksul'|'curl'|'tiger'|'wawa'
export const suitPet={S:'boksul',H:'curl',D:'tiger',C:'wawa',J:'boksul'} as const satisfies Record<Card['suit'],CardPet>
const ink='#201f23'
const line=(d:string,w=1.9)=>'<path d="'+d+'" fill="none" stroke-width="'+w+'"/>'
const fill=(d:string,k:string,w=1.65)=>'<path d="'+d+'" fill="'+k+'" stroke-width="'+w+'"/>'
const flat=(d:string,k:string)=>'<path d="'+d+'" fill="'+k+'" stroke="none"/>'
const head='M10 34C10 18 23 8 43 8C63 8 76 18 76 34C78 43 79 51 72 55C65 60 56 61 43 61C30 61 21 60 14 55C7 51 8 43 10 34Z'
const muzzle='M9.4 40Q26 33 43 39Q60 33 76.6 40C78 47 77.5 52 72 55C65 60 56 61 43 61C30 61 21 60 14 55C8.5 52 8 47 9.4 40Z'
// Sixteen bumps around the same head: a freshly washed poodle.
const curls=(()=>{
 const n=17,at=(i:number)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [43+33.5*Math.cos(a),34.5+(Math.sin(a)>0?25:27)*Math.sin(a)] as const}
 let d='M'+at(0).map(v=>v.toFixed(1)).join(' ')
 for(let i=1;i<=n;i++)d+='A7.2 7.2 0 0 1 '+at(i%n).map(v=>v.toFixed(1)).join(' ')
 return d+'Z'
})()
const coat={curl:'#a9a1a6',tiger:'#f6b93f',wawa:'#ee9a3f'} as const
function eyes(mood:number,small=false){
 const r=small?3.5:4.7,open=(x:number)=>'<circle cx="'+x+'" cy="37" r="'+r+'" fill="'+ink+'" stroke="none"/><circle cx="'+(x+r*.35)+'" cy="'+(37-r*.38)+'" r="'+r*.34+'" fill="#fff" stroke="none"/><circle cx="'+(x-r*.3)+'" cy="'+(37+r*.36)+'" r="'+r*.2+'" fill="#fff" stroke="none"/>'
 const smile=(x:number)=>line('M'+(x-4)+' 38q4-4.5 8 0',2.2)
 return mood===1?smile(29)+smile(57):mood===2?open(29)+smile(57):open(29)+open(57)
}
const brow=(mood:number)=>mood===3?line('M24 28.500l7 2.500m24 0 7-2.5',2.2):line('M24 30l6-1.500m26 0 6 1.5')
const blush='<g fill="#f08a86" stroke="none" opacity=".6"><ellipse cx="20" cy="45" rx="4.5" ry="2.3"/><ellipse cx="66" cy="45" rx="4.5" ry="2.3"/></g>'
const nose='<ellipse cx="43" cy="42.5" rx="2.9" ry="1.9" fill="'+ink+'" stroke="none"/>'
function face(pet:Exclude<CardPet,'boksul'>,mood:number){
 if(pet==='curl')return '<g><path d="M14 24Q0 24 1 38Q3 49 13 45Z" fill="#8c8390" stroke-width="1.65"/><path d="M72 24Q86 24 85 38Q83 49 73 45Z" fill="#8c8390" stroke-width="1.65"/></g>'+fill(curls,coat.curl)+
  line('M31 17q4-4 7 0q-1 4-4 2M50 15q4-3 7 1q-2 4-4 1M41 22q3-3 5 0',1.2)+eyes(mood,true)+brow(mood)+line('M34 42.500q9-6 18 0')+nose+fill('M39.5 48Q43 45.5 46.5 48Q48 54 43 54.500Q38 54 39.5 48Z','#f0857c',1.5)
 if(pet==='tiger')return fill('M12 24Q5 8 17 7Q26 7 28 15Z',coat.tiger)+fill('M74 24Q81 8 69 7Q60 7 58 15Z',coat.tiger)+flat('M14 18Q12 11 18 11Q22 12 22 15Z','#f0857c')+flat('M72 18Q74 11 68 11Q64 12 64 15Z','#f0857c')+
  fill(head,coat.tiger)+flat(muzzle,'#fff8ea')+line(head,1.65)+line('M37 14.500h12M36 20h14M43 11v13',2.3)+line('M11 46l3 6M15 45l2 5M75 46l-3 6M71 45l-2 5',1.7)+eyes(mood)+brow(mood)+
  line('M39.5 40v3.500h7V40',2)+line('M39.5 51l3.5-3.5 3.5 3.5',1.9)+line('M31 46h4M31 49.500l4-.8M55 46h-4M55 49.500l-4-.8',1.3)
 return fill('M11 27L12 4Q24 8 31 13Z',coat.wawa)+fill('M75 27L74 4Q62 8 55 13Z',coat.wawa)+flat('M14.5 20L15.5 9Q21 11 25 14Z','#f6b7a0')+flat('M71.5 20L70.5 9Q65 11 61 14Z','#f6b7a0')+
  fill(head,coat.wawa)+flat(muzzle,'#fffaf0')+flat('M43 9Q46 30 52 41H34Q40 30 43 9Z','#fffaf0')+line(head,1.65)+eyes(mood)+brow(mood)+line('M34 42.500q9-6 18 0')+nose+(mood===1?line('M38 47.500q5 5 10 0'):line('M40 50q3-3.5 6 0'))
}
const body=(k:string,shirt:string)=>fill('M27 55Q19 54 18 59Q17 63 23 64L25 62Q22 68 27 73Q31 76 36 74Q40 77 43 71Q46 77 51 74Q56 76 60 72Q63 68 61 62L64 64Q69 63 68 59Q67 54 59 55Z',k)+
 fill('M27 57Q43 63 59 57L60 67Q43 73 26 67Z',shirt,1.3)
const hat=(rank:number,k:string)=>rank===14?'<path d="M26 14l-6-11 14 6 9-9 9 9 14-6-6 11z" fill="'+k+'" stroke-width="1.6"/>':
 rank>=8?'<path d="M29 13L43-5 57 13Q43 8 29 13Z" fill="'+k+'" stroke-width="1.6"/><circle cx="43" cy="-5" r="3" fill="#fff6d8" stroke-width="1.2"/>':
 rank>=5?'<path d="M56 9q9-8 10 1q-1 7-10 1q-9 6-10-1q1-9 10-1z" fill="'+k+'" stroke-width="1.5"/>':''
export function petCardArt(pet:CardPet,rank=2,accent='#e2707c',mood=pet==='boksul'?[2,3,0,1][rank%4]!:rank%4){
 const open='<svg data-card-pet="'+pet+'" aria-hidden="true" viewBox="0 -9 86 87" xmlns="http://www.w3.org/2000/svg">'
 // His own drawing is taller and wears its pajamas; only the hat is added.
 if(pet==='boksul')return '<svg data-card-pet="boksul" aria-hidden="true" viewBox="0 -14 86 96" xmlns="http://www.w3.org/2000/svg">'+boksulCardArt({suit:'D',rank:[7,3,2,1][mood]!}).replace(/^<svg[^>]*>|<\/svg>$/g,'')+'<g stroke="'+ink+'" stroke-linejoin="round" transform="translate(0 -7)">'+hat(rank,accent)+'</g></svg>'
 return open+'<g stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round" fill="none">'+body(coat[pet],accent)+face(pet,mood)+blush+hat(rank,accent)+'</g></svg>'
}
export const cardPet=(card:Card)=>petCardArt(suitPet[card.suit],card.suit==='J'?14:card.rank,card.suit==='J'?(card.rank===14?'#d873a8':'#5b7488'):colors[card.suit])
