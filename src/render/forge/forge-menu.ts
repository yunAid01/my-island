import {rankRecipe,relicBonus} from '../../world/gear-dungeon/native-relic-ranks.ts'
import {gearSpec,type Tier} from '../../world/gear-dungeon/gear.ts'
import {relicPhoto} from '../icons/relic-photo.ts'
import {forgeRecipe,forgeTimber,forgeReason,rarePlans} from '../../world/forge/rare-weapons.ts'
import {retreats} from '../../world/travel/retreat.ts'
import type {Tool} from '../../world/forge/equipment.ts'
import type {IslandId} from '../../world/land/islands.ts'
import type {retreatStore} from '../travel/retreat-store.ts'
import {showLandmark} from '../hud/gate-menu.ts'

export function forgeMenu(panel:HTMLDialogElement,store:ReturnType<typeof retreatStore>,hold:(tool:Tool)=>void,cancel:()=>void){
 const card=document.createElement('section')
 card.className='difficulty forge'
 card.hidden=true
 card.innerHTML='<small>희귀 무기 제작소</small><h2></h2><p></p><div class="ingredients"></div><p role="status"></p><progress max="3" value="0" aria-label="망치질" hidden></progress><button class="make"></button><button class="upgrade" hidden></button><button class="cancel">돌아가기</button>'
 panel.append(card)
 const recipe=card.querySelector<HTMLElement>('.ingredients')!
 const tip=card.querySelector<HTMLElement>('[role=status]')!
 const make=card.querySelector<HTMLButtonElement>('.make')!
 const upgrade=card.querySelector<HTMLButtonElement>('.upgrade')!
 const leave=card.querySelector<HTMLButtonElement>('.cancel')!
 const bar=card.querySelector('progress')!
 const camera=showLandmark(card,'forge')
 let id:IslandId,begin:number|undefined,pendingRank:Tier|undefined
 const owned=()=>store.home().relics?.owned.includes(id)
 function update(note=''){
  const home=store.home(),wins=store.state(id).wins
  const {wood,miles,timber,wins:required,material}=forgeRecipe(id)
  const logs=forgeTimber(home,id)
  const reason=store.locked()?'저장 상태를 확인해 줘.':owned()?'':forgeReason(home,id,wins)
  recipe.replaceChildren()
  const rank=store.rank(id),next=store.localAdventure()&&owned()?rankRecipe(id,rank):null
  upgrade.hidden=!next
  if(next){
   upgrade.disabled=!!store.rankReason(id)||store.locked()
   upgrade.textContent=next.next+'단계 · '+next.name+' 강화'
   const count=store.rankLoot().counts[next.material.id]??0
   for(const [ok,text] of [[wins>=next.wins,retreats[id].dungeon+' '+wins+'/'+next.wins+'승'],[count>=next.quantity,next.material.name+' '+count+'/'+next.quantity],
    [logs>=next.timber,next.timberName+' '+logs+'/'+next.timber],[home.wood>=next.wood,'목재 '+home.wood+'/'+next.wood],[home.miles>=next.miles,home.miles+' / '+next.miles+'마일']] as const){
    const item=document.createElement('span');item.textContent=(ok?'✓ ':'')+text;item.dataset.ready=String(ok);recipe.append(item)
   }
  }
  if(store.localAdventure()&&owned()){
   const label=gearSpec({island:id,kind:rarePlans[id].type,tier:rank}).rank
   card.querySelector('h2')!.textContent=rarePlans[id].name+' · '+rank+'/10 '+label
   const p=card.querySelector('p')!;p.textContent='야생·던전 공격력 +' +(1+relicBonus(rank))+' · '+rarePlans[id].perk
   p.prepend(relicPhoto(id,rank))
  }
  if(!owned()){
   for(const [ok,text] of [[wins>=required,retreats[id].dungeon+' '+wins+'/'+required+'승'],[logs>=timber,material+' '+logs+'/'+timber],
    [home.wood>=wood,'목재 '+home.wood+'/'+wood],[home.miles>=miles,home.miles+' / '+miles+'마일']] as const){
    const item=document.createElement('span')
    item.textContent=(ok?'✓ ':'')+text
    item.dataset.ready=String(ok)
    recipe.append(item)
   }
  }
  tip.textContent=note||reason||(next?store.rankReason(id):'')||(owned()?'가방에서 언제든 바꿔 들 수 있어요.':'다 만들면 바로 손에 들어요.')
  make.textContent=owned()?'장착하고 나가기':'무기 만들기'
  make.disabled=!!reason
  leave.textContent='돌아가기'
  bar.hidden=true
 }
 function show(region:IslandId){
  id=region
  const plan=rarePlans[id]
  card.querySelector('h2')!.textContent=forgeRecipe(id).label+' · '+plan.name
  card.querySelector('p')!.textContent='야생·던전 공격력 +1  ·  던전에서 '+plan.perk
  panel.setAttribute('aria-label',plan.name+' 희귀 무기 제작소')
  panel.style.setProperty('--accent','#'+retreats[id].accent.toString(16).padStart(6,'0'))
  panel.classList.add('picking')
  card.hidden=false
  update()
  panel.showModal()
  ;(make.disabled?leave:make).focus({preventScroll:true})
 }
 leave.onclick=cancel
 upgrade.onclick=()=>{
  if(begin!==undefined||card.hidden||!owned()||store.rankReason(id))return
  pendingRank=store.rank(id);begin=-1;upgrade.disabled=true;make.disabled=true;bar.hidden=false;bar.value=0
  leave.textContent='강화 취소';tip.textContent='세 번 두드리면 강화해요.'
 }

 make.onclick=()=>{
  if(begin!==undefined||card.hidden)return
  if(owned()){
   const error=store.wield(id)
   if(error){update(error);return}
   hold(rarePlans[id].type)
   cancel()
   return
  }
  if(store.locked()||forgeReason(store.home(),id,store.state(id).wins)){update();return}
  begin=-1
  make.disabled=true
  make.textContent='달구는 중…'
  leave.textContent='제작 취소'
  tip.textContent='세 번 두드리면 완성돼요.'
  bar.value=0
  bar.hidden=false
 }
 function tick(t:number){
  if(begin===undefined)return
  if(begin<0)begin=t
  const age=t-begin
  bar.value=Math.min(3,age)
  const label=age<.5?'달구는 중…':'망치질  '+Math.min(3,1+Math.floor(age-.5))+' / 3'
  if(make.textContent!==label)make.textContent=label
  if(age<3)return
  begin=undefined
  // Only the final strike spends supplies. Revalidate the latest inventory.
  const rank=pendingRank;pendingRank=undefined
  const error=rank!==undefined?store.rankRelic(id,rank):store.forge(id)
  if(!error){store.wield(id);hold(rarePlans[id].type)}
  update(error||'완성! '+rarePlans[id].name+' 장착 중')
  if(!error){make.textContent='마을로 나가기';make.focus({preventScroll:true})}
 }
 return {show,tick,draw:camera,working:()=>begin!==undefined,active:()=>!card.hidden,
  hide(){begin=undefined;pendingRank=undefined;card.hidden=true;panel.classList.remove('picking')}}
}
