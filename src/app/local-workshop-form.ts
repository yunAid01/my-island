import { yardPrices } from './local-yard-inventory.ts'
import { projects,items,type ItemKind } from '../world/construction/catalog.ts'
import { species } from '../world/construction/garden.ts'
import { islandIds,tiers } from '../world/gear-dungeon/gear.ts'
import { craftKinds } from '../world/gear-dungeon/specialty-craft.ts'
const elem=<K extends keyof HTMLElementTagNameMap>(tag:K,text='')=>{const x=document.createElement(tag);x.textContent=text;return x}
const button=(label:string,f:()=>void)=>{const b=elem('button',label);b.type='button';b.onclick=f;return b}
const select=(rows:readonly [string,string][])=>{const s=elem('select');for(const [id,label] of rows){const o=elem('option',label);o.value=id;s.append(o)}return s}
export {elem,button,select}
export function workshopForm(c:import("./local-workshop-save.ts").Context,open:()=>void){
 const message=elem('output'),status=elem('p'),near=button('생활공방',()=>open());near.id='localContentButton';c.host.append(near)
 const dialog=elem('dialog');dialog.id='localContentDialog'
 const project=select(Object.entries(projects).map(([id,p])=>[id,p.name])),material=select([['wood','목재'],['iron','철광석'],['stone','돌'],['miles','마일리지']])
 const speciesList=select(Object.entries(species).map(([id,s])=>[id,s.name])),habitat=select(['woodland','tropical','alpine','desert','coastal','night'].map(x=>[x,x]))
 const plantZone=select([['personal','내 개인 섬 식재 (공동 식재는 기존 식물원)']])
 const item=select(Object.entries(yardPrices).map(([id,price])=>[id,items[id as ItemKind].name+' · '+price+'마일']))
 const ownedProp=select([]),placedProp=select([])
 ownedProp.setAttribute('aria-label','가방 소품');placedProp.setAttribute('aria-label','내 배치 소품');item.setAttribute('aria-label','구매할 정원 소품')
 const kind=select(craftKinds.map(k=>[k,k])),island=select(islandIds.map(k=>[k,k])),tier=select(tiers.map(t=>[String(t),t+'단계']))
 const style=select([['stone','돌길'],['brick','벽돌길'],['timber','나무길']])
 const amount=elem('input');amount.type='number';amount.min='1';amount.value='5'
 return {message,status,near,dialog,project,material,speciesList,habitat,plantZone,item,ownedProp,placedProp,kind,island,tier,style,amount}
}
