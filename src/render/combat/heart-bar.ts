import {boksulLife,boksulLifeCss} from '../icons/boksul-face.ts'
const look=boksulLifeCss+`.fightHearts{position:absolute;left:50%;top:calc(86px + env(safe-area-inset-top,0px));transform:translateX(-50%);display:flex;gap:4px;align-items:center;padding:6px 12px;border-radius:20px;background:#fff9e8e8;box-shadow:0 3px 0 #d9b98199;pointer-events:none;z-index:4;font:inherit;font-size:14px;color:#7a4632}
.fightHearts[hidden]{display:none}.fightHearts span{display:block;width:35px}.fightHearts .boksulLife{width:100%;height:auto}
.fightHearts .lost{animation:heartGone .45s}.fightHearts .back{animation:heartBack .4s}.fightHearts.low span:not(.lost){animation:heartLow .8s infinite}.fightHearts b{font-weight:400;font-size:14px;color:#7a4632;margin-left:5px;white-space:nowrap}.fightHearts b:empty{display:none}
@keyframes heartGone{0%{transform:scale(1.5)}40%{transform:translateX(-4px) rotate(-14deg)}70%{transform:translateX(3px) rotate(10deg)}}@keyframes heartBack{0%{transform:scale(.4)}60%{transform:scale(1.25)}}@keyframes heartLow{50%{transform:scale(1.12)}}
.fightOuch{position:absolute;inset:0;pointer-events:none;z-index:3;opacity:0;background:radial-gradient(ellipse at center,#ff3b2f00 52%,#ff3b2f8c 100%)}.fightOuch.on{animation:fightOuch .5s ease-out}@keyframes fightOuch{0%{opacity:.95}100%{opacity:0}}
@media(max-width:720px){.fightHearts{padding:4px 6px;gap:2px;flex-wrap:wrap;justify-content:center;width:150px;box-sizing:content-box}.fightHearts b{font-size:13px;margin:0}.fightHearts span{width:28px}}@media(max-width:380px){.fightHearts{top:calc(186px + env(safe-area-inset-top,0px))}}
.fightHearts.isle{top:calc(12px + env(safe-area-inset-top,0px))}@media(max-width:760px){.fightHearts.isle{top:auto;bottom:calc(108px + env(safe-area-inset-bottom,0px));width:160px}.fightHearts.isle span{width:29px}}@media(prefers-reduced-motion:reduce){.fightHearts span,.fightOuch.on{animation:none!important}}`
/** Five lives at the top of the screen, each with 복슬's face. The page is touched only when something changed. */
export function heartBar(parent:HTMLElement,full:number,isle=false){
 const style=document.createElement('style'),bar=document.createElement('div'),says=document.createElement('b'),edge=document.createElement('div');style.textContent=look
 bar.className=isle?'fightHearts isle':'fightHearts';bar.setAttribute('role','status');bar.hidden=true;edge.className='fightOuch'
 const lives=Array.from({length:full},()=>{const s=document.createElement('span');s.innerHTML=boksulLife;bar.append(s);return s})
 bar.append(says);parent.append(style,edge,bar);let was=full,line='',late:ReturnType<typeof setTimeout>|undefined
 return {
  show(left:number,text=''){
   bar.hidden=false
   if(left!==was){lives.forEach((h,i)=>{h.className=i>=left?'lost':i>=was?'back':''});bar.classList.toggle('low',left===1);was=left;bar.setAttribute('aria-label','목숨 '+left+'개')}
   if(text!==line)says.textContent=line=text
  },
  /** The edge of the screen reddens for a moment. */
  flash(){clearTimeout(late);edge.className='fightOuch on';late=setTimeout(()=>{edge.className='fightOuch'},520)},
  hide(){bar.hidden=true},
  remove(){clearTimeout(late);bar.remove();edge.remove();style.remove()}
 }
}
