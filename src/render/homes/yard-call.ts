import {propPhoto} from '../icons/prop-photo.ts'
import {touch} from '../hud/key-label.ts'

const look=`
#game #leftHUD #homeCall{display:flex;align-items:center;gap:5px;min-height:44px;padding:4px 12px 4px 7px;border-radius:13px;background:var(--cream);color:var(--cocoa);box-shadow:var(--shade);font-size:13px;line-height:1.2;white-space:nowrap}
#game #leftHUD #homeCall[hidden]{display:none}
#homeCall svg{width:30px;height:30px;flex:none;margin:0}
#homeCall kbd{font:inherit;font-size:11px;padding:2px 5px;border-radius:5px;background:#efe0b8}
#game:is(.scenicHud,.fishing,.walking,.indoors,.working,.railRide,.decorating,.firPortrait) #homeCall{display:none!important}
`
/** The button to decorate one's own land. It is there wherever one stands on it,
 * and only there; it never asks for the key that talks and enters. */
export function yardCall(ctx:{mine:()=>boolean,show:()=>void}){
 const left=typeof document==='undefined'?null:document.getElementById('leftHUD')
 if(!left)return
 const style=document.createElement('style'),button=document.createElement('button')
 style.textContent=look;document.head.append(style)
 button.id='homeCall';button.type='button';button.hidden=true;button.setAttribute('aria-keyshortcuts','N')
 button.innerHTML=propPhoto('bloom')+'<span class="name">내 집 꾸미기</span>'+(touch?'':'<kbd>N</kbd>')
 button.onclick=()=>{button.blur();if(ctx.mine())ctx.show()}
 left.append(button)
 // A few looks a second are plenty, and they also notice doors, ships and tables.
 setInterval(()=>{const hide=!ctx.mine();if(button.hidden!==hide)button.hidden=hide},200)
}
