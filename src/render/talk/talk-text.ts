// Words arrive one letter at a time, but the whole line is in the page from the
// start: nothing reflows, and a screen reader gets one clean sentence.
export const letterPace=34
export function speakLine(target:HTMLElement,text:string){
 target.dataset.line=String(Number(target.dataset.line??0)+1)
 target.classList.remove('spoken')
 const said=document.createElement('span'),shown=document.createElement('span')
 said.className='said';said.textContent=text
 shown.className='letters';shown.setAttribute('aria-hidden','true')
 let n=0
 for(const word of text.split(' ')){
  if(n++)shown.append(' ')
  const w=document.createElement('i')
  for(const letter of word){
   const c=document.createElement('b')
   c.dataset.c=letter;c.style.animationDelay=n++*letterPace+'ms'
   w.append(c)
  }
  shown.append(w)
 }
 target.replaceChildren(said,shown)
 return n*letterPace
}
// The first tap finishes the sentence; the next one moves on.
export function finishLine(target:HTMLElement,started:number,length:number){
 if(target.classList.contains('spoken')||performance.now()-started>=length)return false
 target.classList.add('spoken')
 return true
}
export const letterLook=`
.said{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.letters i{display:inline-block;font-style:normal;white-space:nowrap}
.letters b{font:inherit;color:inherit;animation:letterIn .09s both ease-out}
.letters b:before{content:attr(data-c)}
.spoken .letters b{animation:none}
@keyframes letterIn{from{opacity:0;transform:translateY(.16em)}}
@media(prefers-reduced-motion:reduce){.letters b{animation:none}}
`
