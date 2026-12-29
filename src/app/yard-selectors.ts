import { type State } from './local-workshop-save.ts'
import { yardBag } from './local-yard-inventory.ts'
import { items } from '../world/construction/catalog.ts'
export function yardSelectors(state:State,who:()=>string,ownedProp:HTMLSelectElement,placedProp:HTMLSelectElement){
  const prior=ownedProp.value,placed=placedProp.value
  ownedProp.replaceChildren(new Option('가방 소품 선택',''),...yardBag(state,who()).map(v=>new Option(items[v.kind].name,v.id)))
  placedProp.replaceChildren(new Option('내 배치 소품 선택',''),...state.decor.filter(d=>d.owner===who()).map(d=>new Option(items[d.kind].name+' · '+d.site.x.toFixed(1)+', '+d.site.z.toFixed(1),d.site.id)))
  if([...ownedProp.options].some(o=>o.value===prior))ownedProp.value=prior
  if([...placedProp.options].some(o=>o.value===placed))placedProp.value=placed
}
