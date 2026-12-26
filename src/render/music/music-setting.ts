const key='kkuik.music'
export function readMusic(read:()=>string|null){
 try{return read()!=='0'}catch{return true}
}
let on:boolean|undefined
export const musicOn=()=>on??=readMusic(()=>localStorage.getItem(key))
export function setMusic(next:boolean){
 on=next
 try{localStorage.setItem(key,next?'1':'0')}catch{ /* keep it for this visit */ }
}
