// The way home, always in sight on a travel island: a pill beside the island's
// name. A press opens the ticket window, so a slip in a fight costs nothing.
type Host={press:()=>void,held:()=>string,stop:()=>void,notice:(text:string)=>void}
const look=`
#game:not(.abroad) #goHome{display:none}
#game #goHome{position:relative;display:flex;align-items:center;gap:5px;min-height:34px;margin:-1px -9px -2px 3px;padding:0 12px 0 9px;border-radius:11px;background:#1f7d69;color:#fffbe8;font-size:14px;white-space:nowrap;box-shadow:0 2px 0 #14584a}
#game #goHome:active{transform:translateY(1px);box-shadow:0 1px 0 #14584a}
#game #goHome:after{content:"";position:absolute;inset:-7px -4px}
#game #goHome svg{width:17px;height:17px;flex:none}
@media(max-width:675px){#game #goHome{margin-right:-6px;padding:0 9px 0 7px;font-size:13px;gap:4px}}
@media(max-height:530px){#game #goHome{min-height:29px}}`
const house='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 1.5 9.6 3.4 11.6 10 5.7l6.6 5.9 1.9-2Z" fill="#ffcf70"/><path d="M4.5 11.6 10 6.8l5.5 4.8V17a1 1 0 0 1-1 1h-3v-4.6h-3V18h-3a1 1 0 0 1-1-1Z" fill="currentColor"/></svg>'
export function homeButton({press,held,stop,notice}:Host){
 const style=document.createElement('style'),button=document.createElement('button')
 style.textContent=look;document.head.append(style)
 button.id='goHome';button.type='button'
 button.innerHTML=house+'<span>본섬 복귀</span>'
 button.onclick=()=>{
  // Space belongs to the island again once the ticket window closes.
  button.blur()
  const busy=held()
  if(busy){notice(busy);return}
  stop();press()
 }
 document.getElementById('place')!.after(button)
}
