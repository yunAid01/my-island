import {islandStorage} from '../../online/island-storage.ts'
import {aquariumAccessories,aquariumAccessoryLabel,aquariumPlace,aquariumPlacement,buyAquariumAccessory,ownedAquariumAccessory} from '../../../world/fishing/aquarium/aquarium-accessories.ts'
import {furnishings} from '../../../world/furniture/furniture.ts'
import type {Settlement} from '../../../world/land/settlement.ts'
const key=(role:number)=>'kkuik.aquarium-accessories.v1.'+role
export function placedAquariumAccessories(role:number,home:Settlement){try{return aquariumPlacement(islandStorage.getItem(key(role)),home)}catch{return []}}
export function aquariumAccessoryShop(role:number,home:Settlement,save:()=>boolean,refresh:()=>void){
 const section=document.createElement('section');section.className='aquaDesk';section.innerHTML='<h3>입구 수족관 소품점</h3><p>소유한 가구로 수조 장식 스타일을 배치해요. 이 기기의 내 수조만 바뀝니다.</p><p role="status"></p>'
 const feedback=section.querySelector('[role=status]')!
 for(const index of aquariumAccessories){
  const row=document.createElement('div'),owned=ownedAquariumAccessory(home,index),b=document.createElement('button')
  b.type='button';b.textContent=aquariumAccessoryLabel(index)+' · '+(owned?'보유':furnishings[index]!.price+'마일');b.disabled=owned||home.miles<furnishings[index]!.price
  b.onclick=()=>{if(buyAquariumAccessory(home,index,save))refresh();else feedback.textContent='구매하지 못했어요.'};row.append(b)
  if(owned){const select=document.createElement('select');select.setAttribute('aria-label',aquariumAccessoryLabel(index)+' 배치 위치');['왼쪽 터널','오른쪽 터널','메인 수조'].forEach((label,i)=>{const op=document.createElement('option');op.value=String(i);op.textContent=label;select.append(op)});const place=document.createElement('button');place.type='button';place.textContent='장식 배치';place.onclick=()=>{const next=aquariumPlace(home,placedAquariumAccessories(role,home),index,Number(select.value));if(!next)return;try{islandStorage.setItem(key(role),JSON.stringify(next));feedback.textContent='수조에 배치했어요.'}catch{feedback.textContent='저장하지 못했어요.'}};row.append(select,place)}
  row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;padding:5px';section.append(row)
 }
 return section
}