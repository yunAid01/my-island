import {frameBox} from '../../world/photos/lens.ts'
import {touch} from '../hud/key-label.ts'
import {roomSound} from '../room/room-sound.ts'
import {button,el,photoLook} from './look.ts'

// What you see with your eye at the camera: the edge of the photo, a count of
// three, and the few buttons it takes. Everything else on screen steps aside.
type Acts={shoot:()=>void,zoom:(by:number)=>void,tall:()=>void,pose:()=>void,wave:()=>void,album:()=>void,away:()=>void,step:()=>void}
export function viewfinder(hud:HTMLElement,acts:Acts){
 photoLook()
 const count=el('b'),frame=el('div',{id:'photoFrame',hidden:true},el('i'),el('i'),el('i'),el('i'),count),flash=el('div',{id:'photoFlash'})
 const shoot=button('찰칵!',acts.shoot);shoot.id='photoShoot'
 const turn=button('세로로',acts.tall),bar=el('div',{id:'photoBar',hidden:true},
  el('div',{},button('가까이',()=>acts.zoom(1.18)),button('멀리',()=>acts.zoom(1/1.18)),turn,button('사진첩',acts.album)),shoot,
  el('div',{},button('손 흔들기',acts.wave),button('놀이',acts.pose),button('눈 떼기',acts.step),button('카메라 챙기기',acts.away)))
 for(const e of [frame,bar,flash]){e.classList.add('photoKeep');hud.append(e)}
 let shown=false,said=''
 return {
  box:(tall:boolean)=>frameBox(hud.clientWidth,hud.clientHeight,tall),
  show(on:boolean){if(on===shown)return;shown=on;frame.hidden=bar.hidden=!on;hud.classList.toggle('framing',on)},
  draw(tall:boolean,left:string){
   const b=frameBox(hud.clientWidth,hud.clientHeight,tall);Object.assign(frame.style,{left:b.left-3+'px',top:b.top-3+'px',width:b.width+'px',height:b.height+'px'})
   if(left!==said){said=left;count.textContent=left;shoot.textContent=left?'취소':touch?'찰칵!':'찰칵! Space';if(left)roomSound([880],.05,.03,.12)}
   const text=tall?'가로로':'세로로';if(turn.textContent!==text)turn.textContent=text
  },
  click(){flash.classList.remove('go');void flash.offsetWidth;flash.classList.add('go');roomSound([1900,900,1500],.045,.035,.05)}
 }
}
