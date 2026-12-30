import type {cityHud} from './city-hud.ts'

// Thumb pad and keyboard as one stick. `press` answers whether a key was its own.
export function cityStick({pad,knob}:Pick<ReturnType<typeof cityHud>,'pad'|'knob'>,live:()=>boolean,press:(code:string,again:boolean)=>boolean){
 const keys=new Set<string>()
 let px=0,pz=0,pointer=-1
 function reset(){keys.clear();px=pz=0;pointer=-1;knob.style.transform='none'}
 function drag(e:PointerEvent){
  if(e.pointerId!==pointer)return
  const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,n=Math.max(30,Math.hypot(x,z))
  px=x/n;pz=z/n;knob.style.transform='translate('+px*26+'px,'+pz*26+'px)'
 }
 pad.onpointerdown=e=>{pointer=e.pointerId;pad.setPointerCapture(pointer);drag(e)}
 pad.onpointermove=drag;pad.onlostpointercapture=reset
 window.addEventListener('blur',reset)
 window.addEventListener('keydown',e=>{
  if(!live())return
  const walk=/^(Key[WASD]$|Arrow)/.test(e.code)
  if(walk)keys.add(e.code)
  if(walk||press(e.code,e.repeat)){e.preventDefault();e.stopImmediatePropagation()}
 },true)
 window.addEventListener('keyup',e=>keys.delete(e.code),true)
 const down=(k:string,a:string)=>Number(keys.has('Key'+k)||keys.has('Arrow'+a))
 return {reset,push:()=>[px+down('D','Right')-down('A','Left'),pz+down('S','Down')-down('W','Up')] as const}
}
