export type {Angler,ArenaSky,FishingArena} from './index.ts'
// The splash of colour between the island and the tug-of-war. It covers the
// screen for a blink, so the change of place reads as one quick cut. It says
// nothing: the bobbing float and the angler's own motion tell the story.
const css=`
.fish-curtain{position:absolute;inset:0;z-index:21;overflow:hidden;pointer-events:none}
.fish-curtain i{position:absolute;inset:-12% -40%;transform:skewX(-14deg);animation:fishSweep .42s cubic-bezier(.6,0,.8,.4) both}
.fish-curtain i:nth-child(1){background:#fffbea;animation-delay:.12s}
.fish-curtain i:nth-child(2){background:#2f9db4;animation-delay:.04s}
.fish-curtain.back i{animation-name:fishReturn}
@keyframes fishSweep{to{transform:translateX(-150%) skewX(-14deg)}}
@keyframes fishReturn{to{transform:translateX(150%) skewX(-14deg)}}
@media(prefers-reduced-motion:reduce){.fish-curtain i{display:none}}
`
export function curtain(host:HTMLElement){
 const style=document.createElement('style'),root=document.createElement('div')
 style.textContent=css;root.className='fish-curtain';root.setAttribute('aria-hidden','true')
 host.append(style,root)
 let clear=0
 return (back:boolean)=>{
  root.classList.toggle('back',back)
  root.innerHTML='<i></i><i></i>'
  clearTimeout(clear);clear=window.setTimeout(()=>root.replaceChildren(),900)
 }
}
