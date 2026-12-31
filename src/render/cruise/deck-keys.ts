import {movementInput} from '../../app/movement-input.ts'

const moves=/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/
// The island's own pad and keys are away during the crossing, so the bar over
// the picture brings its own: arrows or WASD, and a round pad for thumbs.
export function deckKeys(box:HTMLElement,sailing:()=>boolean){
 const pad=document.createElement('div'),knob=document.createElement('i'),style=document.createElement('style')
 pad.className='deckPad';pad.append(knob)
 const at='#'+box.id+' .deckPad'
 style.textContent=at+'{position:absolute;z-index:3;left:calc(16px + env(safe-area-inset-left));bottom:calc(96px + env(safe-area-inset-bottom));width:99px;height:99px;border-radius:50%;display:none;touch-action:none;background:#3a2a181f;box-shadow:inset 0 0 0 2px #fffbe2a6}'+at+' i{position:absolute;inset:27px;border-radius:50%;background:#fffaeae6;box-shadow:0 3px 8px #0003;pointer-events:none}@media(pointer:coarse),(max-width:720px){#'+box.id+':is([data-stage=out],[data-stage=home]) .deckPad{display:block}}'
 box.append(style,pad)
 const input=movementInput(pad,knob,{onblur:null})
 addEventListener('blur',input.reset)
 addEventListener('keydown',e=>{if(sailing()&&moves.test(e.code)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();input.press(e.code)}},true)
 addEventListener('keyup',e=>input.release(e.code),true)
 return input
}
