import {doze,earPaths,headPath,ink as line,pout,wet} from '../icons/boksul-face.ts'
import {stickers} from '../../world/photos/album.js'

// Stickers are drawn as line art with a white cut edge, so that they stay crisp
// on a finished photo of any size. Every drawing sits in a 100 by 100 square.
const brown='#5a3f30'
const boksul=(eyes:string)=>'<g transform="translate(4 14) scale(.086) translate(-205 -18)" stroke="'+line+'" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" fill="none"><g fill="#fffcfa"><path d="'+earPaths.left+'"/><path d="'+earPaths.right+'"/><path d="'+headPath+'"/></g><path d="M556 516Q606 470 680 470Q756 474 800 522"/><ellipse cx="680" cy="505" rx="36" ry="23" fill="'+line+'" stroke="none"/><path d="'+pout+'" fill="#fd8b82" stroke-width="18"/>'+eyes+'</g>'
const petal=(n:number,r:number,w:number,h:number,c:string)=>Array.from({length:n},(_,i)=>'<ellipse cx="50" cy="'+(50-r)+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" transform="rotate('+i*360/n+' 50 50)"/>').join('')
const star=(outer:number,inner:number,n:number)=>'M'+Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n-Math.PI/2,r=i%2?inner:outer;return (50+r*Math.cos(a)).toFixed(1)+' '+(52+r*Math.sin(a)).toFixed(1)}).join('L')+'Z'
const art:Record<string,string>={
 boksul:boksul('<path d="M512 246L606 302M774 295L908 240"/>'+wet(560,395)+wet(820,390)),
 sleepy:boksul(doze(560)+doze(820))+'<path d="M80 12h10l-9 10h10" fill="none" stroke="#3a7fc4" stroke-width="4"/>',
 kkuik:'<path d="M22 34Q14 12 28 14Q40 17 42 27ZM78 34Q86 12 72 14Q60 17 58 27Z" fill="#f58fa6"/><ellipse cx="50" cy="54" rx="37" ry="33" fill="#ffb9c8"/><ellipse cx="50" cy="61" rx="16" ry="11.5" fill="#f58fa6"/><g fill="'+brown+'" stroke="none"><ellipse cx="44" cy="61" rx="3" ry="4.6"/><ellipse cx="56" cy="61" rx="3" ry="4.6"/><circle cx="31" cy="46" r="4.6"/><circle cx="69" cy="46" r="4.6"/></g><g fill="#fff" stroke="none"><circle cx="29.6" cy="44.4" r="1.6"/><circle cx="67.6" cy="44.4" r="1.6"/></g><g fill="#ff8fa3" stroke="none" opacity=".75"><ellipse cx="22" cy="58" rx="5.5" ry="3.6"/><ellipse cx="78" cy="58" rx="5.5" ry="3.6"/></g><path d="M43 77Q50 83 57 77" fill="none"/>',
 heart:'<path d="M50 86C20 64 10 48 12 33C15 14 40 11 50 31C60 11 85 14 88 33C90 48 80 64 50 86Z" fill="#f0606a"/><path d="M22 36Q24 24 34 24" fill="none" stroke="#fff" stroke-width="5" opacity=".85"/>',
 star:'<path d="'+star(40,19,5)+'" fill="#ffd24d" stroke-width="4"/><path d="M41 40Q36 44 35 50" fill="none" stroke="#fff" stroke-width="4.5"/>',
 sparkle:'<path d="M42 10Q46 42 74 48Q46 54 42 88Q38 54 10 48Q38 42 42 10Z" fill="#fff0a8"/><path d="M78 10Q80 24 92 27Q80 30 78 44Q76 30 64 27Q76 24 78 10ZM76 64Q78 75 88 78Q78 81 76 92Q74 81 64 78Q74 75 76 64Z" fill="#ffd9ec"/>',
 blossom:petal(5,22,15,20,'#ffc2d4')+'<circle cx="50" cy="50" r="9" fill="#ffe27a"/><g stroke="#e8708f" stroke-width="2.4">'+Array.from({length:5},(_,i)=>'<path d="M50 37V29" transform="rotate('+i*72+' 50 50)"/>').join('')+'</g>',
 clover:'<path d="M52 58Q56 78 68 90" fill="none" stroke="#3f8a4a" stroke-width="6"/>'+[0,90,180,270].map(a=>'<path d="M50 50C34 40 26 22 36 16C44 12 49 18 50 23C51 18 56 12 64 16C74 22 66 40 50 50Z" fill="#6cc06a" transform="rotate('+(a+45)+' 50 50)"/>').join(''),
 ribbon:'<path d="M46 54L28 88L42 82L50 62L58 82L72 88L54 54Z" fill="#e8574f"/><path d="M50 46C34 22 10 20 10 36V58C10 74 34 70 50 50C66 70 90 74 90 58V36C90 20 66 22 50 46Z" fill="#f47a72"/><rect x="40" y="38" width="20" height="20" rx="7" fill="#ffb1a8"/><path d="M18 36Q26 34 34 42M82 36Q74 34 66 42" fill="none" stroke="#fff" stroke-width="3.6" opacity=".8"/>',
 crown:'<path d="M16 78L10 32L31 50L50 18L69 50L90 32L84 78Z" fill="#ffd24d"/><rect x="15" y="70" width="70" height="13" rx="5" fill="#f5b13c"/><g><circle cx="10" cy="30" r="5.5" fill="#f0606a"/><circle cx="50" cy="16" r="6" fill="#5bb6e8"/><circle cx="90" cy="30" r="5.5" fill="#f0606a"/></g>',
 sun:'<g stroke="#f59a3c" stroke-width="7">'+Array.from({length:10},(_,i)=>'<path d="M50 16V7" transform="rotate('+i*36+' 50 50)"/>').join('')+'</g><circle cx="50" cy="50" r="27" fill="#ffcf4a"/><g fill="'+brown+'" stroke="none"><circle cx="41" cy="47" r="3.2"/><circle cx="59" cy="47" r="3.2"/></g><path d="M42 56Q50 64 58 56" fill="none"/>',
 moon:'<path d="M62 12C30 14 14 40 22 64C30 88 62 94 82 74C54 76 40 40 62 12Z" fill="#ffe27a"/><path d="M36 54q5 4 9 0" fill="none"/><path d="'+star(11,5,5)+'" fill="#fff6cf" transform="translate(26 -14)"/>',
 cloud:'<path d="M26 76C8 76 6 52 24 50C22 30 48 22 56 38C70 28 84 40 78 52C96 54 94 76 76 76Z" fill="#fff"/><path d="M34 48Q38 40 46 40" fill="none" stroke="#bfe0f2" stroke-width="5"/>',
 balloon:'<path d="M50 70Q44 80 52 96" fill="none" stroke-width="3"/><path d="M50 72C24 58 22 8 50 8C78 8 76 58 50 72Z" fill="#f0606a"/><path d="M44 72h12l-6-7Z" fill="#c9434e"/><path d="M36 34Q36 22 44 18" fill="none" stroke="#fff" stroke-width="5" opacity=".85"/>',
 fish:'<path d="M68 50L92 30Q86 50 92 70Z" fill="#3a9fc4"/><path d="M8 52C22 22 58 24 74 50C58 78 22 80 8 52Z" fill="#6cc9e2"/><path d="M40 32Q50 16 58 36" fill="#3a9fc4"/><circle cx="27" cy="46" r="5" fill="'+brown+'" stroke="none"/><circle cx="25.4" cy="44.4" r="1.7" fill="#fff" stroke="none"/><path d="M40 42Q48 52 40 62M54 44Q60 52 54 60" fill="none" stroke="#fff" stroke-width="3.4"/>',
 paw:'<g fill="#ffb1a8"><ellipse cx="50" cy="65" rx="22" ry="18"/><ellipse cx="22" cy="44" rx="9.5" ry="12" transform="rotate(-20 22 44)"/><ellipse cx="40" cy="27" rx="9.5" ry="13"/><ellipse cx="61" cy="27" rx="9.5" ry="13"/><ellipse cx="79" cy="44" rx="9.5" ry="12" transform="rotate(20 79 44)"/></g>',
 bubble:'<path d="M14 18H86Q94 18 94 28V60Q94 70 86 70H52L34 88L36 70H14Q6 70 6 60V28Q6 18 14 18Z" fill="#fffdf4"/><path d="M50 60C36 50 32 43 33 37C35 29 46 29 50 37C54 29 65 29 67 37C68 43 64 50 50 60Z" fill="#f0606a" stroke-width="2.6"/>',
 cake:'<path d="M12 52Q50 40 88 52V82Q50 94 12 82Z" fill="#ffe9c4"/><path d="M12 52Q50 40 88 52V62Q82 70 76 62Q69 73 62 64Q55 75 48 64Q41 74 34 63Q27 72 22 62Q15 66 12 60Z" fill="#ff9fb6"/><path d="M50 44V22" stroke="#5bb6e8" stroke-width="7"/><path d="M50 20Q42 12 50 4Q58 12 50 20Z" fill="#ffcf4a" stroke-width="2.4"/><circle cx="29" cy="48" r="5" fill="#f0606a"/><circle cx="71" cy="48" r="5" fill="#f0606a"/>'
}
export const stickerNames:Record<string,string>={boksul:'복슬이',sleepy:'졸린 복슬이',kkuik:'꾸익이',heart:'하트',star:'별',sparkle:'반짝이',blossom:'벚꽃',clover:'네잎클로버',ribbon:'리본',crown:'왕관',sun:'해님',moon:'달님',cloud:'구름',balloon:'풍선',fish:'물고기',paw:'발바닥',bubble:'말풍선',cake:'케이크'}
export function stickerSvg(kind:number,size=200){
 const body=art[stickers[kind]!]!
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="-8 -8 116 116">'+
  '<g stroke="'+brown+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+body+'</g></svg>'
}
const ready=new Map<number,Promise<HTMLCanvasElement>>()
/** White edge made by stamping the shape round a circle: filters differ between browsers. */
export function stickerPicture(kind:number){
 let made=ready.get(kind)
 if(!made)ready.set(kind,made=(async()=>{
  const image=new Image();image.src='data:image/svg+xml,'+encodeURIComponent(stickerSvg(kind,240));await image.decode()
  const shape=document.createElement('canvas'),out=document.createElement('canvas');shape.width=shape.height=out.width=out.height=240
  const s=shape.getContext('2d')!,g=out.getContext('2d')!
  s.drawImage(image,0,0,240,240);s.globalCompositeOperation='source-in';s.fillStyle='#fff';s.fillRect(0,0,240,240)
  for(let i=0;i<24;i++)g.drawImage(shape,8*Math.cos(i*Math.PI/12),8*Math.sin(i*Math.PI/12))
  g.drawImage(image,0,0,240,240)
  return out
 })().catch(e=>{ready.delete(kind);throw e}))
 return made
}
