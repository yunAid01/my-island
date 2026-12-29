import {commandIds,petCommands,type PetCommand} from '../../world/pet-commands/data.ts'
import {islandStorage} from '../island-storage.ts'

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
#petOrders .title{display:flex;align-items:center;gap:7px;padding:9px 15px;border-radius:13px;font-size:14px;background:var(--cream);box-shadow:var(--shade)}
#petOrders svg{width:21px;height:21px;fill:#d98152}
@media(max-width:675px),(max-height:560px){#petOrders .orders{grid-template-columns:repeat(5,minmax(48px,auto));gap:5px;padding:6px}#petOrders .orders button{padding:4px 3px;font-size:12px}#game.trayOpen #petOrders{display:none}}
`
const paw='<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="6.5" cy="15" rx="3.4" ry="4.4"/><ellipse cx="12.4" cy="8" rx="3.5" ry="4.8"/><ellipse cx="19.6" cy="8" rx="3.5" ry="4.8"/><ellipse cx="25.5" cy="15" rx="3.4" ry="4.4"/><path d="M16 15c5 0 9 5 9 9 0 5-5 4-9 4s-9 1-9-4c0-4 4-9 9-9Z"/></svg>'

/** The orders live together, right above the F button. */
export function commandBar(give:(command:PetCommand)=>void){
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
 title.type='button';title.className='title';title.innerHTML=paw+'<span>펫 명령</span>'
 title.setAttribute('aria-controls',list.id)
 let open=innerWidth>675&&innerHeight>560
 try{const kept=islandStorage.getItem(key);if(kept)open=kept==='1'}catch{ /* The default is fine. */ }
 const fold=()=>{bar.dataset.open=String(open);title.setAttribute('aria-expanded',String(open))}
 title.onclick=()=>{title.blur();open=!open;fold();try{islandStorage.setItem(key,open?'1':'0')}catch{ /* Applies to this visit. */ }}
 fold()
 bar.append(list,title)
 document.querySelector('#game .fieldActions')!.before(bar)
 return (shown:boolean,current?:PetCommand)=>{
  if(bar.hidden===shown)bar.hidden=!shown
  for(const b of buttons){const on=String(b.dataset.order===current);if(b.getAttribute('aria-pressed')!==on)b.setAttribute('aria-pressed',on)}
 }
}
