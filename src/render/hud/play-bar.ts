// Playing is one tap away: these four stand beside the pet orders instead of
// inside the drawer. The buttons are the original elements, moved here.
import {menuPhoto} from '../icons/menu-photo.ts'
import {islandStorage} from '../online/island-storage.ts'

export const playOrder=['play','wave','fish','crew','switch'] as const
export const playKey='kkuik.play-bar.open'
export const small='(max-width:675px),(max-height:560px)'

export const playLook=`
#orderRow{display:flex;align-items:flex-end;justify-content:flex-end;gap:7px;position:relative}
#playOrders{display:grid;gap:8px}
#game #playOrders button{min-height:44px;line-height:1.2;color:var(--cocoa);white-space:nowrap}
#game #playOrders .title{display:flex;align-items:center;justify-content:center;gap:7px;padding:9px 15px;border-radius:13px;font-size:14px;background:var(--cream);box-shadow:var(--shade)}
#playOrders .title svg{width:24px;height:24px;margin:-2px 0}
#playOrders .plays{display:grid;grid-template-columns:repeat(2,78px);gap:6px;padding:8px;border-radius:18px;background:#fffbeacc;box-shadow:var(--shade)}
#game #playOrders .plays button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;height:69px;padding:3px 0;--art:36px;border-radius:12px;font-size:13px;background:#fff;box-shadow:0 2px #dcc7a4;letter-spacing:-.03em}
#game #playOrders .plays button:active{transform:translateY(2px);box-shadow:none}
#game #playOrders #crew{font-size:12px;overflow:hidden;text-overflow:ellipsis}
/* No swapping when someone else plays the partner. */
#game #playOrders :is(button[hidden],#switch.stamp:is(.solo *,.online *)),#playOrders[data-open=false] .plays{display:none}
#game:is(.walking,.indoors,.working,.railRide,.scenicHud,.decorating,.firPortrait) #orderRow{display:none}
/* While fishing only the reel button is left. */
#game.fishing #playOrders .plays{display:block;padding:0;background:none;box-shadow:none}
#game.fishing #playOrders :is(.title,.plays>:not(#fish)){display:none!important}
#game.fishing #playOrders #fish.stamp{display:block;width:auto;height:auto;background:var(--cream);box-shadow:var(--shade);border-radius:13px;padding:10px 20px;font-size:14px}
@media ${small}{
 #game.trayOpen:not(.fishing) #orderRow{display:none}
 /* Panels hang above the whole row, so one never pushes the other's title. */
 #game:not(.fishing) #orderRow :is(.plays,.orders){position:absolute;right:0;bottom:calc(100% + 8px)}
 #orderRow{gap:5px}
 #playOrders .plays{grid-template-columns:repeat(4,64px);gap:5px;padding:6px}
 #game #playOrders .plays button{height:60px;--art:32px;font-size:12px}
}
/* An open drawer needs this height on a laptop. */
@media(max-height:860px){#game.trayOpen:not(.fishing) #playOrders .plays{display:none}}
/* The toys join the row while the orders are open: pictures only, clear of the hand tool. */
@media(max-width:675px){#orderRow:has(#petOrders[data-open=true]:not([hidden])) :is(#playOrders .title,.bite) span{display:none}#game #orderRow:has(#petOrders[data-open=true]:not([hidden])) :is(#playOrders .title,.bite,.toys [data-order]){padding:9px 8px}}
@media(max-width:380px){#game #orderRow :is(.title,.toys button){padding-inline:8px}}
`

/** The pet orders join this row when they arrive. */
export function playBar(){
 const style=document.createElement('style'),row=document.createElement('div'),bar=document.createElement('div')
 const list=document.createElement('div'),title=document.createElement('button')
 style.textContent=playLook;document.head.append(style)
 row.id='orderRow';bar.id='playOrders'
 list.id='playOrderList';list.className='plays'
 list.setAttribute('role','group');list.setAttribute('aria-label','놀기')
 for(const id of playOrder){const button=document.getElementById(id);if(button)list.append(button)}
 title.type='button';title.className='title';title.setAttribute('aria-label','놀기');title.innerHTML=menuPhoto('play')+'<span>놀기</span>'
 title.setAttribute('aria-controls',list.id)
 const phone=matchMedia(small)
 let open=!phone.matches
 try{const kept=islandStorage.getItem(playKey);if(kept)open=kept==='1'}catch{ /* The default is fine. */ }
 const fold=(next:boolean)=>{open=next;bar.dataset.open=String(open);title.setAttribute('aria-expanded',String(open))}
 title.onclick=()=>{
  // Unfolded but out of sight means the drawer covers them: fold that instead.
  const covered=()=>open&&getComputedStyle(list).display==='none'
  if(!covered())fold(!open)
  if(covered())document.getElementById('hudMore')?.click()
  try{islandStorage.setItem(playKey,open?'1':'0')}catch{ /* Applies to this visit. */ }
 }
 // Leave the keyboard to walking: Space must not press the last button again.
 bar.addEventListener('click',e=>{if(e.detail&&e.target instanceof Element)e.target.closest('button')?.blur()},true)
 // A phone has room for one panel, so opening either folds the other.
 row.addEventListener('click',e=>{
  if(!phone.matches||!(e.target instanceof Element))return
  const pressed=e.target.closest('.title'),other=row.querySelector<HTMLElement>(pressed===title?'#petOrders .title':'#playOrders .title')
  if(pressed?.getAttribute('aria-expanded')==='true'&&other?.getAttribute('aria-expanded')==='true')other.click()
 })
 fold(open)
 bar.append(list,title);row.append(bar)
 document.querySelector('#game .fieldActions')!.before(row)
}
