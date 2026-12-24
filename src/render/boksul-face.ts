// Boksul as drawn on the card tables: a white, fluffy pup with little floppy
// ears, half-lidded dot eyes, a dark nose over a soft "ω" muzzle and a small
// pout. Thin hand-drawn ink, plain white fill. Every card game shares this.
export const boksulMoods=['plain','happy','grump','wink','sleepy','wonder','teary'] as const
export type BoksulMood=typeof boksulMoods[number]
export type BoksulHat='none'|'bow'|'crown'|'jester'|'tophat'
type Face={mood?:BoksulMood,hat?:BoksulHat,tint?:string}

const ink='#3a3434',fur='#fffefb',line='stroke="'+ink+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'
// Scalloped outline: small tufts all round, softer along the jowls.
const fluff=(()=>{
 const n=24,cx=50,cy=56,pt=(a:number,r:number)=>[cx+Math.sin(a)*r*1.08,cy-Math.cos(a)*r]
 let d=''
 for(let i=0;i<=n;i++){
  const a=i/n*Math.PI*2,[x,y]=pt(a,33)
  if(!i){d+='M'+x!.toFixed(1)+' '+y!.toFixed(1);continue}
  const m=(i-.5)/n*Math.PI*2,tuft=3.4-1.6*Math.max(0,Math.cos(m+Math.PI))**2
  const [qx,qy]=pt(m,33+tuft)
  d+='Q'+qx!.toFixed(1)+' '+qy!.toFixed(1)+' '+x!.toFixed(1)+' '+y!.toFixed(1)
 }
 return d+'Z'
})()
const ear=(s:number)=>{
 const x=(v:number)=>(50+s*(v-50)).toFixed(1)
 return '<path data-part="ear" d="M'+x(24)+' 34Q'+x(9)+' 33 '+x(10)+' 49Q'+x(11)+' 60 '+x(21)+' 56Q'+x(25)+' 47 '+x(27)+' 40" fill="'+fur+'" '+line+'/>'
}
function eye(x:number,kind:BoksulMood){
 if(kind==='happy')return '<path d="M'+(x-4.5)+' 57q4.5-5.5 9 0" fill="none" '+line+'/>'
 if(kind==='sleepy')return '<path d="M'+(x-4.5)+' 56h9" fill="none" '+line+'/>'
 if(kind==='wonder')return '<ellipse cx="'+x+'" cy="55" rx="4" ry="4.6" fill="'+ink+'"/><circle cx="'+(x+1.4)+'" cy="53.4" r="1.3" fill="#fff"/>'
 const dot='<ellipse cx="'+x+'" cy="56" rx="3.2" ry="3.7" fill="'+ink+'"/>'
 if(kind==='grump')return dot+'<path d="M'+(x-5)+' '+(x<50?49:52)+'L'+(x+5)+' '+(x<50?52:49)+'" '+line+'/>'
 // The usual unimpressed look: a lid sliced straight across the top of the dot.
 return dot+'<path data-part="lid" d="M'+(x-4.6)+' 54.2h9.2v-4h-9.2Z" fill="'+fur+'"/><path d="M'+(x-4.8)+' 54.2h9.6" fill="none" '+line+'/>'
}
function hat(kind:BoksulHat,tint:string){
 if(kind==='crown')return '<path d="M36 27l-2-12 8 6 8-10 8 10 8-6-2 12z" fill="#f6cd5c" '+line+'/><circle cx="50" cy="20" r="2.4" fill="'+tint+'"/>'
 if(kind==='jester')return '<path d="M33 28Q30 12 20 10Q31 6 42 18L50 6 58 18Q69 6 80 10Q70 12 67 28Z" fill="'+tint+'" '+line+'/><circle cx="20" cy="10" r="3" fill="#f6cd5c"/><circle cx="80" cy="10" r="3" fill="#f6cd5c"/><circle cx="50" cy="6" r="3" fill="#f6cd5c"/>'
 if(kind==='tophat')return '<path d="M38 26h24l-2-17H40z" fill="'+ink+'"/><path d="M33 27h34" '+line+' stroke-width="3"/><path d="M40 21h20" stroke="'+tint+'" stroke-width="3"/>'
 if(kind==='bow')return '<path d="M70 27l-8-6v11zm0 0 8-6v11z" fill="'+tint+'" '+line+' stroke-width="1.6"/><circle cx="70" cy="27" r="2.6" fill="'+tint+'" '+line+' stroke-width="1.4"/>'
 return ''
}
export function boksulFaceBody({mood='plain',hat:top='none',tint='#f4a6b7'}:Face={}){
 const left=mood==='wink'?'happy':mood,mouth=mood==='wonder'?'<ellipse data-part="pout" cx="50" cy="74" rx="2.6" ry="3" fill="#c97b80" '+line+' stroke-width="1.6"/>'
  :mood==='happy'?'<path data-part="pout" d="M45.5 72.5q4.5 5 9 0" fill="#e9959b" '+line+' stroke-width="1.8"/>'
  :mood==='grump'?'<path data-part="pout" d="M46 74.5q4-2.5 8 0" fill="none" '+line+' stroke-width="1.8"/>'
  :'<path data-part="pout" d="M47.4 73.4q2.6 2.4 5.2 0" fill="none" '+line+' stroke-width="1.8"/>'
 const blush=mood==='happy'||mood==='wink'||mood==='teary'?'<ellipse cx="29" cy="66" rx="5" ry="2.6" fill="#f7bcc6" opacity=".8"/><ellipse cx="71" cy="66" rx="5" ry="2.6" fill="#f7bcc6" opacity=".8"/>':''
 const tear=mood==='teary'?'<path d="M64 60q-3 5 0 7q3-2 0-7z" fill="#8fd0ee" '+line+' stroke-width="1.2"/>':''
 const snore=mood==='sleepy'?'<path d="M76 34h5l-5 5h5" fill="none" '+line+' stroke-width="1.6"/>':''
 return ear(-1)+ear(1)+'<path data-part="fluff" d="'+fluff+'" fill="'+fur+'" '+line+'/>'
  +blush+eye(37,left)+eye(63,mood)+tear
  +'<path d="M46 61.5Q50 59.6 54 61.5Q53.2 65.4 50 66Q46.8 65.4 46 61.5Z" fill="'+ink+'"/>'
  +'<path d="M50 66v2.2M50 68.2q-3.6 3.6-7.4.8M50 68.2q3.6 3.6 7.4.8M33.5 65.5q-2 2.4 0 4.6M66.5 65.5q2 2.4 0 4.6" fill="none" '+line+' stroke-width="1.7"/>'
  +mouth+snore+hat(top,tint)
}
export function boksulFace(face:Face={}){
 return '<svg aria-hidden="true" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">'+boksulFaceBody(face)+'</svg>'
}
