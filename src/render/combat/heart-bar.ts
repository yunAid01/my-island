const shape='M12 21C5 15.4 2 11.9 2 7.9 2 4.7 4.4 2.5 7.2 2.5c2 0 3.8 1.1 4.8 2.9 1-1.8 2.8-2.9 4.8-2.9C19.6 2.5 22 4.7 22 7.9c0 4-3 7.5-10 13.1Z'
const look=`.fightHearts{position:absolute;left:50%;top:calc(76px + env(safe-area-inset-top,0px));transform:translateX(-50%);display:flex;gap:3px;align-items:center;padding:6px 11px;border-radius:20px;background:#fff9e8e8;box-shadow:0 3px 0 #d9b98199;pointer-events:none;z-index:4;font:inherit;font-size:14px;color:#7a4632}
.fightHearts[hidden]{display:none}.fightHearts svg{width:23px;height:23px;overflow:visible}.fightHearts path{fill:#f0525f;stroke:#a52c42;stroke-width:1.6;transition:fill .25s,stroke .25s}.fightHearts .gone path{fill:#e6d5bd;stroke:#c3a988}
.fightHearts .gone{animation:heartGone .45s}.fightHearts .back{animation:heartBack .4s}.fightHearts.low svg:not(.gone){animation:heartLow .8s infinite}.fightHearts b{font-weight:400;font-size:14px;color:#7a4632;margin-left:5px;white-space:nowrap}.fightHearts b:empty{display:none}
@keyframes heartGone{0%{transform:scale(1.7)}40%{transform:translateX(-4px) rotate(-14deg)}70%{transform:translateX(3px) rotate(10deg)}}@keyframes heartBack{0%{transform:scale(.4)}60%{transform:scale(1.35)}}@keyframes heartLow{50%{transform:scale(1.16)}}
@media(max-width:720px){.fightHearts{padding:5px 9px;flex-wrap:wrap;justify-content:center;width:112px;box-sizing:content-box}.fightHearts b{font-size:13px;margin:0}.fightHearts svg{width:20px;height:20px}}
.fightHearts.isle{top:calc(12px + env(safe-area-inset-top,0px))}@media(max-width:760px){.fightHearts.isle{top:auto;bottom:calc(108px + env(safe-area-inset-bottom,0px));width:104px}.fightHearts.isle svg{width:18px;height:18px}}@media(prefers-reduced-motion:reduce){.fightHearts svg{animation:none!important}}`
/** Five hearts at the top of the screen. The page is touched only when something changed. */
export function heartBar(parent:HTMLElement,full:number,isle=false){
 const style=document.createElement('style'),bar=document.createElement('div'),says=document.createElement('b');style.textContent=look
 bar.className=isle?'fightHearts isle':'fightHearts';bar.setAttribute('role','status');bar.hidden=true
 const hearts=Array.from({length:full},()=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',shape);s.append(p);bar.append(s);return s})
 bar.append(says);parent.append(style,bar);let was=full,line=''
 return {
  show(left:number,text=''){
   bar.hidden=false
   if(left!==was){hearts.forEach((h,i)=>h.setAttribute('class',i>=left?"gone":i>=was?'back':''));bar.classList.toggle('low',left===1);was=left;bar.setAttribute('aria-label','하트 '+left+'개')}
   if(text!==line)says.textContent=line=text
  },
  hide(){bar.hidden=true},
  remove(){bar.remove();style.remove()}
 }
}
