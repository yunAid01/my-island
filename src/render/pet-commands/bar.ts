import {commandIds,petCommands,toyIds,toys,type PetCommand,type Toy} from '../../world/pet-commands/data.ts'
import {small} from '../hud/compact-look.ts'
import {islandStorage} from '../online/island-storage.ts'

const key='kkuik.pet-commands.open'
const css=`
#petOrders{display:grid;justify-items:end;gap:8px}
#petOrders[hidden],#petOrders[data-open=false] .orders,#game:is(.walking,.indoors,.working,.fishing,.railRide,.scenicHud,.decorating,.firPortrait) #petOrders{display:none}
#petOrders .orders{display:grid;grid-template-columns:repeat(3,minmax(68px,auto));gap:6px;padding:8px;border-radius:18px;background:#fffbeacc;box-shadow:var(--shade)}
#petOrders button{min-height:44px;line-height:1.2;color:var(--cocoa);white-space:nowrap}
#petOrders .orders button{padding:8px 10px;border-radius:12px;font-size:14px;background:#fff;box-shadow:0 2px #dcc7a4}
#petOrders .orders button[aria-pressed=true]{background:#ffdb81}
#petOrders .orders button:active{transform:translateY(2px);box-shadow:none}
#petOrders .orders [data-order=come]{background:#dff0e2;color:#1c6a58}
#petOrders .toys{display:flex;gap:7px}
#petOrders[data-open=false] .toys [data-order]{display:none}
#petOrders .toys button{display:flex;align-items:center;gap:7px;padding:9px 15px;border-radius:13px;font-size:14px;background:var(--cream);box-shadow:var(--shade)}
#petOrders .toys [data-order]{padding:9px 13px}
#petOrders .toys [aria-pressed=true]{background:#ffdb81}
#petOrders .toys .bite{background:#dff1ff;color:#24557c}
#petOrders .bite[hidden]{display:none}
#petOrders svg{width:21px;height:21px;fill:#d98152}
/* The open menu needs this height; the orders would run off the top of a laptop screen. */
@media(max-height:860px){#game.trayOpen #petOrders .orders{display:none}}
@media ${small}{#petOrders .orders{grid-template-columns:repeat(6,minmax(46px,auto));gap:5px;padding:6px}#petOrders .orders button{padding:4px 3px;font-size:12px}#petOrders .orders [data-order] svg{display:block;margin:0 auto -2px}#game.trayOpen #petOrders{display:none}#petOrders .bite b{display:none}}
`
const paw='<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="6.5" cy="15" rx="3.4" ry="4.4"/><ellipse cx="12.4" cy="8" rx="3.5" ry="4.8"/><ellipse cx="19.6" cy="8" rx="3.5" ry="4.8"/><ellipse cx="25.5" cy="15" rx="3.4" ry="4.4"/><path d="M16 15c5 0 9 5 9 9 0 5-5 4-9 4s-9 1-9-4c0-4 4-9 9-9Z"/></svg>'
const icons:Record<Toy,string>={
 ball:'<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12" fill="#f0604d"/><path d="M8 7q8 9 0 18M24 7q-8 9 0 18" fill="none" stroke="#fff6df" stroke-width="3"/></svg>',
 disc:'<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="18" rx="14" ry="7.5" fill="#2485b3"/><ellipse cx="16" cy="15.5" rx="14" ry="7.5" fill="#37a9dc"/><ellipse cx="16" cy="15" rx="7.5" ry="3.6" fill="none" stroke="#ffd75a" stroke-width="2"/></svg>'
}

const snowman='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="21.5" r="8.8" fill="#fff" stroke="#8fb9d8" stroke-width="1.6"/><circle cx="16" cy="9.5" r="6.4" fill="#fff" stroke="#8fb9d8" stroke-width="1.6"/><circle cx="13.6" cy="8.6" r="1.1" fill="#352f38"/><circle cx="18.6" cy="8.6" r="1.1" fill="#352f38"/><path d="M16 10.2l7 1.6-7 1.2Z" fill="#f58a35"/></svg>'

/** The orders live together, right above the F button. */
export function commandBar(give:(command:PetCommand)=>void,pitch:(toy:Toy)=>void,bite:()=>void){
 const style=document.createElement('style'),bar=document.createElement('div'),list=document.createElement('div'),title=document.createElement('button')
 style.textContent=css
 document.head.append(style)
 bar.id='petOrders';bar.hidden=true
 list.className='orders';list.id='petOrderList'
 list.setAttribute('role','group');list.setAttribute('aria-label','펫 명령')
 const buttons=commandIds.map(id=>{
  const b=document.createElement('button')
  b.type='button';b.dataset.order=id;b.textContent=petCommands[id].name
  // Leave the keyboard to walking: Space must not repeat the last order.
  b.onclick=()=>{b.blur();give(id)}
  return b
 })
 list.append(...buttons)
 // Toys sit beside the title, so the panel stays as low as before.
 const row=document.createElement('div');row.className='toys'
 const throws=toyIds.map(id=>{
  const b=document.createElement('button')
  b.type='button';b.dataset.order=id;b.innerHTML=icons[id]+'<span>'+toys[id].name+'</span>'
  b.setAttribute('aria-label',toys[id].name+' 던지기')
  b.onclick=()=>{b.blur();pitch(id)}
  return b
 })
 // Only there while a friend is close by, also when the rest is folded away.
 const sic=document.createElement('button'),whom=document.createElement('b')
 sic.type='button';sic.className='bite';sic.hidden=true;sic.innerHTML=snowman+'<span>물어!</span>';sic.lastElementChild!.before(whom)
 sic.onclick=()=>{sic.blur();bite()}
 title.type='button';title.className='title';title.innerHTML=paw+'<span>펫 명령</span>'
 title.setAttribute('aria-controls',list.id)
 const phone=matchMedia(small)
 let open=!phone.matches
 try{const kept=islandStorage.getItem(key);if(kept)open=kept==='1'}catch{ /* The default is fine. */ }
 const fold=()=>{bar.dataset.open=String(open);title.setAttribute('aria-expanded',String(open))}
 title.onclick=()=>{title.blur();open=!open;fold();try{islandStorage.setItem(key,open?'1':'0')}catch{ /* Applies to this visit. */ }}
 fold()
 row.append(sic,...throws,title)
 // A phone keeps its row to the three square buttons: there the toys join the orders.
 const settle=()=>{
  if(phone.matches)list.append(...throws);else title.before(...throws)
  // Only one panel fits there; what was chosen for a larger screen is kept.
  if(phone.matches&&open&&document.getElementById('playOrders')?.dataset.open==='true'){open=false;fold()}
 }
 settle();phone.addEventListener('change',settle)
 bar.append(list,row)
 document.getElementById('orderRow')!.prepend(bar)
 return (shown:boolean,current?:PetCommand|Toy,friend?:string)=>{
  if(sic.hidden!==!friend)sic.hidden=!friend
  if(friend&&whom.textContent!==friend){whom.textContent=friend;sic.setAttribute('aria-label',friend+'에게 눈 던지기')}
  if(bar.hidden===shown)bar.hidden=!shown
  for(const b of [...buttons,...throws]){const on=String(b.dataset.order===current);if(b.getAttribute('aria-pressed')!==on)b.setAttribute('aria-pressed',on)}
 }
}
