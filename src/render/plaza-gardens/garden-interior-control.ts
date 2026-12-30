import {species,type Seed,type Species,type Stage,type Habitat} from '../../world/construction/garden.ts'
import {gardenCandidate,gardenInteriorCanPlace,gardenInteriorBlocks} from '../../world/construction/garden-interior.ts'
export type PlantedGarden={id:string,species:Species,x:number,z:number,stage:Stage,owner:string}
export type GardenLink={owner:()=>string,inventory:()=>readonly Seed[],stock:()=>readonly PlantedGarden[],donate:(id:string,x:number,z:number,habitat:Habitat)=>boolean,water:(id:string)=>boolean,withdraw?:(id:string)=>boolean}
export type FloorVisitor={x:number,z:number,yaw:number}
export function gardenInteriorControl(link:GardenLink,notice:(text:string)=>void){
 let chosen:Seed|undefined,dialog:HTMLDialogElement|undefined
 const close=()=>dialog?.close()
 function open(){
  dialog??=document.createElement('dialog');dialog.setAttribute('aria-label','식물원 가드닝')
  dialog.style.cssText='max-width:min(92vw,520px);max-height:80vh;padding:18px;border:0;border-radius:20px;background:#fff9df;color:#315b43'
  dialog.replaceChildren();const title=document.createElement('h2');title.textContent='내가 수집한 식물 심기';dialog.append(title)
  const desc=document.createElement('p');desc.textContent='씨앗을 선택한 뒤 걸어서 원하는 빈 장소에서 Space를 눌러요. 기존 전시장과 통로는 그대로예요.';dialog.append(desc)
  const seeds=link.inventory().filter(s=>s.owner===link.owner())
  for(const s of seeds){const b=document.createElement('button');b.type='button';b.style.cssText='display:block;margin:6px;width:100%;min-height:44px';b.textContent=species[s.species].name+' · '+(s.source==='seed'?'씨앗':'묘목');b.onclick=()=>{chosen=s;close();notice('빈 공간을 찾아 Space로 심어 보세요.')};dialog.append(b)}
  if(!seeds.length){const p=document.createElement('p');p.textContent='8개 섬에서 씨앗이나 묘목을 수집해 오세요.';dialog.append(p)}
  const cancel=document.createElement('button');cancel.textContent='닫기 / 식재 취소';cancel.onclick=()=>{chosen=undefined;close()};dialog.append(cancel);if(!dialog.isConnected)document.body.append(dialog);if(!dialog.open)dialog.showModal()
 }
 const nearest=(p:FloorVisitor)=>link.stock().filter(s=>s.owner===link.owner()).find(s=>Math.hypot(p.x-s.x,p.z-s.z)<1.6)
 function prompt(p:FloorVisitor){if(chosen){const c=gardenCandidate(p.x,p.z,p.yaw);return gardenInteriorCanPlace(c.x,c.z,link.stock())?species[chosen.species].name+' 심기':'다른 빈 위치 찾기'}return nearest(p)?'내 식물 돌보기':undefined}
 function action(p:FloorVisitor){
  if(chosen){const c=gardenCandidate(p.x,p.z,p.yaw);if(!gardenInteriorCanPlace(c.x,c.z,link.stock())){notice('통로나 다른 식물이 없는 빈 장소를 골라 주세요.');return true}
   if(link.donate(chosen.id,c.x,c.z,species[chosen.species].habitat)){notice(species[chosen.species].name+' 심었어요!');chosen=undefined}else notice('씨앗 또는 위치를 다시 확인해 주세요.');return true}
  const plant=nearest(p);if(!plant)return false
  dialog??=document.createElement('dialog');dialog.replaceChildren();dialog.setAttribute('aria-label','내 식물 돌보기');const label=document.createElement('h3');label.textContent=species[plant.species].name;dialog.append(label)
  const button=(text:string,f:()=>void)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.style.minHeight='44px';b.onclick=f;dialog!.append(b)}
  button('물 주기',()=>{notice(link.water(plant.id)?'물을 주었어요.':'지금은 물을 줄 수 없어요.');close()})
  if(link.withdraw)button('회수하기',()=>{notice(link.withdraw!(plant.id)?'가방으로 회수했어요.':'회수할 수 없어요.');close()});button('취소',close);if(!dialog.isConnected)document.body.append(dialog);dialog.showModal();return true
 }
 return {open,prompt,action,blocked:(x:number,z:number)=>gardenInteriorBlocks(x,z,link.stock()),clear:()=>{chosen=undefined;close()}}
}