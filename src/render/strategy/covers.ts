// Small pictures for the lobby, in the salon's enamel-counter style.
const svg=(art:string)=>'<svg aria-hidden="true" viewBox="0 0 100 100" stroke="#472d47" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>'
const tile=(x:number,y:number,r:number,ink:string,word:string)=>'<g transform="translate('+x+' '+y+')"><path fill="#d79a55" d="'+eight(r,5)+'"/><path fill="#fbe0ad" d="'+eight(r,0)+'"/><text y="'+r*.38+'" text-anchor="middle" font-size="'+r*1.1+'" fill="'+ink+'" stroke="none" font-family="Jua,sans-serif">'+word+'</text></g>'
const eight=(r:number,drop:number)=>'M'+Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4;return (r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)+drop).toFixed(1)}).join('L')+'Z'
export const covers={
 janggi:svg('<path fill="#f0c070" d="M8 18H92V90H8Z"/><path fill="none" stroke-width="2" d="M8 42H92M8 66H92M36 18V90M64 18V90M36 42L64 66M64 42L36 66"/>'+tile(34,62,25,'#1d7a4c','초')+tile(71,36,20,'#c8372f','한')),
 chess:svg('<path fill="#fbe6be" d="M8 58H92V92H8Z"/><path fill="#a8744f" stroke="none" d="M8 58H29V75H8ZM50 58H71V75H50ZM29 75H50V92H29ZM71 75H92V92H71Z"/><path fill="none" d="M8 58H92V92H8Z"/>'+
  '<path fill="#fff0d0" d="M22 78L27 50Q12 47 17 38Q30 28 32 18L38 11L42 19Q60 26 54 52L58 78Z"/><path fill="#f0b95a" d="M43 20Q59 29 54 52Q49 38 43 20Z"/><circle cx="33" cy="33" r="2.6" fill="#472d47"/><circle cx="28" cy="42" r="3" fill="#ffa9a0" stroke="none"/><path fill="#fff0d0" d="M18 78H62V87H18Z"/>'+
  '<path fill="#6b4a7c" d="M68 80L72 56H82L86 80Z"/><circle cx="77" cy="46" r="11" fill="#6b4a7c"/><path fill="#6b4a7c" d="M64 79H90V87H64Z"/>')
}
