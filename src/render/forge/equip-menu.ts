import {relicPhoto} from '../icons/relic-photo.ts'
import {relicBonus} from '../../world/gear-dungeon/native-relic-ranks.ts'
import {menuPhoto} from '../icons/menu-photo.ts'
import {toolPhoto} from '../icons/tool-photo.ts'
import type {IslandId} from '../../world/land/islands.ts'
import {chosenRare,rarePlans,type RareRack} from '../../world/forge/rare-weapons.ts'
import {bagOf,picks} from '../../world/forge/mine.ts'
import type {MineBag} from '../../world/plaza/new-town-save.js'
import {prices} from '../../world/land/settlement.ts'
import {order,toolKey} from '../../world/wardrobe/bag.ts'
import {availableTool,isWeapon,type Tool,type Weapon} from '../../world/forge/equipment.ts'

const options:readonly (readonly [Tool,string])[]=[
 ['rod','낚싯대'],
 ['net','양손 뜰채'],
 ['shovel','삽'],
 ['hammer','망치'],
 ['axe','도끼'],
 ['can','물뿌리개'],
 ['sword','별빛 검'],
 ['spear','파도 창'],
 ['pick',picks[0].name],
 ['bugnet','잠자리채'],
 ['','맨손']
]
const helpText:Record<Tool,string>={
 rod:'물가에서 F로 던지고 찌가 잠기면 ‘당기기’를 눌러요. 지렁이가 필요해요.',
 net:'두 손으로 들어요. 꾸익 섬, 아마존섬, 사막섬의 얕은 물에서 물고기가 오면 F로 떠요.',
 bugnet:'한 손으로 가볍게 들어요. 날아다니는 곤충 가까이에서 F로 잡아요.',
 shovel:'꾸익 섬 밭에서 F로 땅을 파고 다시 눌러 씨앗을 심어요. 다 익으면 수확해요.',
 hammer:'꾸익 섬에서 F로 건축을 열어 집을 넓히거나 제작대를 써요.',
 axe:'꾸익 섬과 여행지에서 F로 가까운 나무를 베어 목재를 모아요.',
 can:'꾸익 섬에서 씨앗을 심은 뒤 F로 물을 한 번 줘요.',
 sword:'어디서든 F로 휘둘러요. 몬스터는 코앞까지 다가가 베요.',
 spear:'어디서든 F로 찔러요. 몬스터와 한 걸음 떨어져서도 닿아요.',
 pick:'처음부터 가방에 있는 곡괭이예요. 광산에서 반짝이는 바위 앞에 서서 F로 캐요.',
 '':'들고 있는 도구를 가방에 넣어요.'
}
type Stock={axe:boolean,can:boolean,mine?:MineBag,forged?:Weapon[],relics?:RareRack}
export type EquipRare=(weapon:Weapon,id:IslandId|null)=>void
export function toolGuide(id:Tool,stock:Stock){
 const [,basic]=options.find(([tool])=>tool===id)!
 const enhanced=isWeapon(id)&&stock.forged?.includes(id)
 const disabled=availableTool(id,stock)!==id
 const price=id==='can'||id==='axe'?prices[id]:0
 const relic=chosenRare(stock,id),name=relic?rarePlans[relic].name:id==='pick'?picks[bagOf({miles:0,mine:stock.mine}).pick]!.name:basic
 const label=name+(enhanced?' +1':'')
 const desc=helpText[id]+(relic?' 희귀 무기 · 공격력 +1 · 던전에서 '+rarePlans[relic].perk+' '+(enhanced?'· 야외 강화 +1':''):disabled?' 마일 상점 '+price+'마일 · 건축 → 제작대에서도 만들 수 있어요.':
  enhanced?' 야외 공격력 +1, 던전은 기본이에요.':'')
 const key=id?toolKey(order.indexOf(id))!:'0'
 return {name,label,desc,key,disabled,price}
}
export function equipMenu(host:HTMLElement,stock:Stock,current:Tool,choose:(tool:Tool)=>void,guided=false,select?:EquipRare,rank:(id:IslandId)=>number=()=>1){
 const field=document.createElement('div')
 field.className='equip'
 field.innerHTML='<div class="shelfTitle"><h3>손에 들 도구</h3></div><div class="toolSlots"></div><div class="toolHint" aria-live="polite"></div>'
 const title=field.querySelector('.shelfTitle')!,grid=field.querySelector('.toolSlots')!
 const hint=field.querySelector('.toolHint')!
 const selected=toolGuide(current,stock)
 const initial=current?selected.label+' 장착 중 · '+selected.desc:'도구를 고르면 바로 손에 들어요.'
 hint.textContent=initial
 for(const [id] of options){
  const {label,desc,key,disabled,price}=toolGuide(id,stock)
  const button=document.createElement('button')
  button.type='button'
  button.dataset.tool=id
  button.disabled=disabled
  button.setAttribute('aria-pressed',String(id===current))
  button.setAttribute('aria-keyshortcuts',key)
  button.title=label+' · '+desc
  button.setAttribute('aria-label',button.title)
  button.innerHTML=(id?'':menuPhoto('wave'))+'<strong>'+label+'</strong><kbd>'+key+'</kbd>'
  if(id){const relic=chosenRare(stock,id);button.prepend(relic?relicPhoto(relic,rank(relic)):toolPhoto(id))}
  if(guided&&id)button.insertAdjacentHTML('beforeend','<small>'+desc+'</small>')
  else if(disabled)button.insertAdjacentHTML('beforeend','<span>'+price+'마일</span>')
  button.onpointerenter=button.onfocus=()=>{hint.textContent=label+' · '+desc}
  button.onpointerleave=button.onblur=()=>{hint.textContent=initial}
  button.onclick=()=>{
   const dialog=host.closest('dialog')
   choose(id)
   dialog?.close()
  }
  ;(id?grid:title).append(button)
 }
 if(select&&stock.relics?.owned.length){
  const shelf=document.createElement('section')
  shelf.className='relicShelf'
  const legend=document.createElement('h4')
  legend.textContent='희귀 무기 바꿔 들기 · '+stock.relics.owned.length+'/8'
  shelf.append(legend)
  function add(tool:Weapon,id:IslandId|null){
   const btn=document.createElement('button')
   btn.type='button'
   btn.dataset.relic=id??tool
   const active=chosenRare(stock,tool)===id
   btn.setAttribute('aria-pressed',String(active))
   const base=options.find(([key])=>key===tool)![1]
   btn.textContent=id?(active?'✓ ':'')+rarePlans[id].name+' · '+rank(id)+'/10 단계 · 강화 피해 +'+relicBonus(rank(id))+' · '+rarePlans[id].perk:base+'으로 돌아가기'
   if(id)btn.prepend(relicPhoto(id,rank(id)))
   btn.onclick=()=>{select?.(tool,id);host.closest('dialog')?.close()}
   shelf.append(btn)
  }
  for(const id of stock.relics.owned)add(rarePlans[id].type,id)
  for(const tool of ['sword','spear'] as const)if(chosenRare(stock,tool))add(tool,null)
  field.insertBefore(shelf,grid)
 }
 field.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  const buttons=Array.from(field.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'))
  const current=buttons.indexOf(e.target as HTMLButtonElement)
  if(current<0)return
  e.preventDefault()
  const dir=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1
  buttons[(current+dir+buttons.length)%buttons.length]!.focus()
 }
 host.prepend(field)
}
