import {roomSound} from '../room/room-sound.ts'

// Whose turn it is, told the same way at every table: a ribbon that pops once,
// a soft two-note bell, and a warm frame for as long as it is mine.
export const turnCueCss=(at:string)=>`
${at} .turn-cue{position:absolute;left:50%;top:38%;z-index:5;pointer-events:none;translate:-50% -50%;padding:13px 34px 15px;border-radius:26px;background:#ffe07e;color:#5b3a22;font:800 clamp(25px,6vw,38px)/1.15 var(--island-font);letter-spacing:-.03em;white-space:nowrap;box-shadow:0 5px 0 #c98f38,0 0 0 6px #fffaeacc,0 14px 34px #20100b66;opacity:0;animation:turnCue 1.5s cubic-bezier(.2,1.3,.4,1) both}
${at} .turn-cue[data-mine=false]{top:69%;font-size:clamp(18px,4vw,24px);padding:8px 24px 10px;border-radius:19px;background:#fffaea;box-shadow:0 5px 0 #cfb58e,0 0 0 6px #fffaea88,0 14px 34px #20100b44}
${at} .turn-frame{position:absolute;inset:0;z-index:3;pointer-events:none;border-radius:inherit;opacity:0;transition:opacity .4s;box-shadow:inset 0 0 0 5px #ffe07e,inset 0 0 54px #ffe07e88}
${at} .turn-frame[data-mine=true]{opacity:1}
@keyframes turnCue{0%{opacity:0;scale:.6}16%,72%{opacity:1;scale:1}100%{opacity:0;scale:1.04}}
@media(prefers-reduced-motion:reduce){${at} .turn-cue{animation:turnCueStill 1.5s linear both!important}@keyframes turnCueStill{0%,80%{opacity:1}100%{opacity:0}}}`
export function turnCue(host:HTMLElement){
 const frame=document.createElement('div');frame.className='turn-frame';frame.setAttribute('aria-hidden','true');host.append(frame)
 let ribbon:HTMLElement|undefined
 return {
  mine(on:boolean){if(!on&&ribbon?.dataset.mine==='true')ribbon.remove();frame.dataset.mine=String(on)},
  call(text:string,mine:boolean){
   ribbon?.remove();ribbon=document.createElement('div');ribbon.className='turn-cue';ribbon.setAttribute('aria-hidden','true');ribbon.dataset.mine=String(mine);ribbon.textContent=text;
   const own=ribbon;own.onanimationend=()=>own.remove();host.append(own);if(mine)roomSound([659,880],.13,.06,.5)
  },
  hush(){ribbon?.remove();ribbon=undefined;frame.dataset.mine='false'}
 }
}
