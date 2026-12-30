import {portrait} from '../cards/art/card-atlas.ts'

// The counters and memory pictures of the board games: the two of us, the
// island's pets and two favourite treats, from the same art as the cards.
const cast=[['윤꾸익','yunGrin'],['박꾸익','parkWow'],['복슬이','boksul'],['와와','wawa'],['곱슬이','curl'],['아기 호랑이','tiger'],['치킨','chicken'],['둘이서 비행기','plane']] as const
export const fairFaces=()=>Promise.all(cast.map(async([name,who])=>{
 const art=await portrait(who,3),c=document.createElement('canvas'),k=Math.min(184/art.width,184/art.height),w=art.width*k,h=art.height*k
 c.width=c.height=200;c.getContext('2d')!.drawImage(art,(200-w)/2,(200-h)/2,w,h);return {name,href:c.toDataURL('image/webp',.9)}
}))
